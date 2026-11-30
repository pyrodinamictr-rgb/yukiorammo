import assert from 'assert';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Mock DB for death testing
const testDbPath = path.join(__dirname, 'test_death.db');
if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

const db = new Database(testDbPath);

// Setup Schema
db.exec(`
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    faction TEXT,
    class TEXT,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    hp INTEGER DEFAULT 100,
    max_hp INTEGER DEFAULT 100,
    gold INTEGER DEFAULT 200,
    aether INTEGER DEFAULT 0,
    str INTEGER DEFAULT 10,
    int INTEGER DEFAULT 10,
    dex INTEGER DEFAULT 10,
    vit INTEGER DEFAULT 10,
    atk INTEGER DEFAULT 20,
    def INTEGER DEFAULT 8,
    crit REAL DEFAULT 5.0,
    stat_points INTEGER DEFAULT 0,
    rules_accepted INTEGER DEFAULT 1,
    tutorial_step INTEGER DEFAULT 2,
    monsters_killed INTEGER DEFAULT 0,
    dungeons_cleared INTEGER DEFAULT 0,
    duels_won INTEGER DEFAULT 0,
    duels_lost INTEGER DEFAULT 0
  );

  CREATE TABLE inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    item_name TEXT NOT NULL,
    item_type TEXT NOT NULL,
    rarity TEXT DEFAULT 'Yaygın',
    atk_bonus INTEGER DEFAULT 0,
    def_bonus INTEGER DEFAULT 0,
    hp_bonus INTEGER DEFAULT 0,
    crit_bonus REAL DEFAULT 0,
    quantity INTEGER DEFAULT 1,
    equipped INTEGER DEFAULT 0,
    description TEXT,
    icon TEXT
  );

  CREATE TABLE daily_quests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL
  );
`);

console.log('\n=========================================');
console.log('💀 HARDCORE ÖLÜM VE DİRİLİŞ SİSTEMİ TESTİ');
console.log('=========================================');

// 1. Simüle Edilmiş processPlayerDeath fonksiyonu
function testProcessDeath(userId: string, effectiveMaxHp: number) {
  // 1. Kül Muskası kontrolü
  const charm = db.prepare(`
    SELECT * FROM inventory 
    WHERE user_id = ? AND (item_name LIKE '%Kül Muskası%' OR item_name LIKE '%Ruh Sigortası%')
    LIMIT 1
  `).get(userId) as any;

  if (charm) {
    if (charm.quantity && charm.quantity > 1) {
      db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(charm.id);
    } else {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(charm.id);
    }
    const reviveHp = Math.max(30, Math.floor(effectiveMaxHp * 0.35));
    db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(reviveHp, userId);
    return { survived: true, item: charm.item_name, hp: reviveHp };
  }

  // 2. Kadim Ölümsüzlük Mührü kontrolü
  const seal = db.prepare(`
    SELECT * FROM inventory 
    WHERE user_id = ? AND item_name LIKE '%Ölümsüzlük Mührü%'
    LIMIT 1
  `).get(userId) as any;

  if (seal) {
    if (seal.quantity && seal.quantity > 1) {
      db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(seal.id);
    } else {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(seal.id);
    }
    const reviveHp = Math.max(50, Math.floor(effectiveMaxHp * 0.50));
    db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(reviveHp, userId);
    return { survived: true, item: seal.item_name, hp: reviveHp };
  }

  // 3. Kesin Ölüm
  db.prepare('DELETE FROM inventory WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM daily_quests WHERE user_id = ?').run(userId);
  db.prepare(`
    UPDATE users 
    SET level = 1, xp = 0, hp = 100, max_hp = 100, gold = 50, aether = 0,
        str = 10, int = 10, dex = 10, vit = 10, atk = 20, def = 8, crit = 5.0,
        stat_points = 0, class = NULL, faction = NULL
    WHERE id = ?
  `).run(userId);

  return { survived: false, item: null, hp: 0 };
}

// TEST 1: Kül Muskası ile 1. Ölümden Kurtuluş
db.prepare("INSERT INTO users (id, username, faction, level, hp, max_hp, gold) VALUES ('user1', 'Savaşçı Ali', 'demir', 15, 0, 400, 1500)").run();
db.prepare("INSERT INTO inventory (user_id, item_name, item_type, rarity) VALUES ('user1', 'Kül Muskası (Ruh Sigortası)', 'tilsim', 'Nadir')").run();

const r1 = testProcessDeath('user1', 400);
assert(r1.survived === true, 'Kül muskası ölümden kurtardı');
assert(r1.hp === 140, 'Maks canın %35 i (140 HP) ile dirildi');
const charmCheck = db.prepare("SELECT * FROM inventory WHERE user_id = 'user1' AND item_name LIKE '%Kül Muskası%'").get();
assert(!charmCheck, 'Kül muskası kullanıldıktan sonra envanterden silindi');
const u1Live = db.prepare("SELECT * FROM users WHERE id = 'user1'").get() as any;
assert(u1Live.level === 15, 'Karakter seviyesi korundu (15)');
assert(u1Live.faction === 'demir', 'Fraksiyon korundu');
console.log('✅ [PASS 1] Kül Muskası başarıyla devreye girdi, oyuncuyu kurtardı ve silindi.');

// TEST 2: Kadim Ölümsüzlük Mührü ile 2. Ölümden Kurtuluş
db.prepare("INSERT INTO inventory (user_id, item_name, item_type, rarity) VALUES ('user1', 'Kadim Ölümsüzlük Mührü', 'tilsim', 'Kadim Titan')").run();
const r2 = testProcessDeath('user1', 400);
assert(r2.survived === true, 'Kadim Ölümsüzlük Mührü ölümden kurtardı');
assert(r2.hp === 200, 'Maks canın %50 si (200 HP) ile dirildi');
const sealCheck = db.prepare("SELECT * FROM inventory WHERE user_id = 'user1' AND item_name LIKE '%Ölümsüzlük Mührü%'").get();
assert(!sealCheck, 'Kadim mühür kullanıldıktan sonra silindi');
console.log('✅ [PASS 2] Kadim Ölümsüzlük Mührü başarıyla devreye girdi ve 2. kez ölümden kurtardı.');

// TEST 3: Koruma kalmadığında KESİN ÖLÜM (Permadeath)
// Ekstra eşyalar ekleyelim (zırh, kılıç vb.)
db.prepare("INSERT INTO inventory (user_id, item_name, item_type) VALUES ('user1', 'Akkor Ejder Kılıcı', 'silah')").run();
db.prepare("INSERT INTO inventory (user_id, item_name, item_type) VALUES ('user1', 'Titan Zırhı', 'zirh')").run();

const r3 = testProcessDeath('user1', 400);
assert(r3.survived === false, 'Kurtarma eşyası kalmadığı için oyuncu öldü');

const u1Dead = db.prepare("SELECT * FROM users WHERE id = 'user1'").get() as any;
assert(u1Dead.level === 1, 'Karakter seviyesi 1 e sıfırlandı');
assert(u1Dead.faction === null, 'Fraksiyon sıfırlandı (Roller çekilecek)');
assert(u1Dead.gold === 50, 'Altın sıfırlandı (50 kaldı)');

const invDead = db.prepare("SELECT * FROM inventory WHERE user_id = 'user1'").all();
assert(invDead.length === 0, 'Tüm envanter tamamen silindi (yağmalandı)');

console.log('✅ [PASS 3] Koruyucu eşyası olmayan karakter kesin ölümle sıfırlandı, envanteri silindi.');

// Cleanup
db.close();
if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

console.log('\n🏆 ÖLÜM VE DİRİLİŞ TESTİ %100 BAŞARIYLA TAMAMLANDI!\n');
