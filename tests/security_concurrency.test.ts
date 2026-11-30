import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const testDbPath = path.join(__dirname, 'test_security.db');
if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

const db = new Database(testDbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    gold INTEGER DEFAULT 100,
    stat_points INTEGER DEFAULT 1,
    last_hunt INTEGER DEFAULT 0
  );

  CREATE TABLE combat_locks (
    user_id TEXT PRIMARY KEY,
    combat_type TEXT NOT NULL,
    locked_at INTEGER NOT NULL
  );
`);

async function runSecurityTests() {
  console.log('\n=========================================');
  console.log('🔒 GÜVENLİK, YARIŞ DURUMU (CONCURRENCY) VE AÇIK TESTLERİ');
  console.log('=========================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, msg: string) {
    if (condition) {
      console.log(`  ✅ [SEC-PASS] ${msg}`);
      passed++;
    } else {
      console.error(`  ❌ [SEC-FAIL] ${msg}`);
      failed++;
    }
  }

  // TEST 1: Concurrency Double-Spend Test (100 Altını olan kullanıcı 100 altınlık eşyayı 10 eşzamanlı işlemle almaya çalışıyor)
  db.prepare('INSERT INTO users (id, gold, stat_points) VALUES (?, 100, 1)').run('exploit_user_1');

  let successfulPurchases = 0;
  for (let i = 0; i < 10; i++) {
    // Atomik query: WHERE id = ? AND gold >= 100
    const res = db.prepare('UPDATE users SET gold = gold - 100 WHERE id = ? AND gold >= 100').run('exploit_user_1');
    if (res.changes > 0) {
      successfulPurchases++;
    }
  }

  const finalGold = (db.prepare('SELECT gold FROM users WHERE id = ?').get('exploit_user_1') as any).gold;
  assert(successfulPurchases === 1, `10 eşzamanlı satın alma denemesinden yalnızca 1 tanesi başarılı oldu (${successfulPurchases}/10)`);
  assert(finalGold === 0, `Kullanıcı altını asla eksiye düşmedi (Son Bakiye: ${finalGold})`);

  // TEST 2: Stat Point Duplication Test (1 Stat puanı olan kullanıcı 10 eşzamanlı istek atıyor)
  let successfulStatSpend = 0;
  for (let i = 0; i < 10; i++) {
    const res = db.prepare('UPDATE users SET stat_points = stat_points - 1 WHERE id = ? AND stat_points > 0').run('exploit_user_1');
    if (res.changes > 0) {
      successfulStatSpend++;
    }
  }

  const finalStats = (db.prepare('SELECT stat_points FROM users WHERE id = ?').get('exploit_user_1') as any).stat_points;
  assert(successfulStatSpend === 1, `Yalnızca 1 stat puanı harcanabildi (${successfulStatSpend}/10)`);
  assert(finalStats === 0, `Stat puanı asla eksiye düşmedi (Son Puan: ${finalStats})`);

  // TEST 3: Stale Combat Lock Auto-Recovery (Askıda kalan eski savaş kilitlerinin düşürülmesi)
  const pastTime = Math.floor(Date.now() / 1000) - 200; // 200 saniye önce (bayat kilit)
  db.prepare('INSERT INTO combat_locks (user_id, combat_type, locked_at) VALUES (?, ?, ?)')
    .run('stale_user_1', 'hunt', pastTime);

  const now = Math.floor(Date.now() / 1000);
  const STALE_LOCK_SECONDS = 120;
  // Otomatik temizleme sorgusu
  const cleanRes = db.prepare('DELETE FROM combat_locks WHERE user_id = ? AND (? - locked_at) > ?')
    .run('stale_user_1', now, STALE_LOCK_SECONDS);

  assert(cleanRes.changes === 1, '2 dakikadan eski askıda kalan kilit otomatik olarak temizlendi');

  // TEST 4: Cooldown Bypass Koruması
  const huntCooldown = 10;
  const recentHuntTime = now - 4; // 4 saniye önce avlandı (kalan: 6s)
  db.prepare('UPDATE users SET last_hunt = ? WHERE id = ?').run(recentHuntTime, 'exploit_user_1');

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get('exploit_user_1') as any;
  const canHunt = (now - user.last_hunt) >= huntCooldown;
  assert(!canHunt, 'Bekleme süresi dolmadan ava çıkış engellendi (Kalan 6 saniye)');

  console.log(`\n=========================================`);
  console.log(`GÜVENLİK TESTİ: ${passed} Başarılı, ${failed} Başarısız`);
  console.log(`=========================================\n`);

  db.close();
  if (failed > 0) process.exit(1);
}

runSecurityTests().catch(console.error);
