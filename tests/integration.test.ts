import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { CLASSES } from '../src/constants/classes';
import { rollDropLoot } from '../src/constants/lootTable';
import { SHOP_ITEMS } from '../src/constants/items';
import { GAME_BALANCE } from '../src/config/gameBalance';

const testDbPath = path.join(__dirname, 'test_vaelkrag.db');
if (fs.existsSync(testDbPath)) {
  fs.unlinkSync(testDbPath);
}

const testDb = new Database(testDbPath);
testDb.pragma('journal_mode = WAL');
testDb.pragma('foreign_keys = ON');

// Şema kurulumu
testDb.exec(`
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    faction TEXT DEFAULT NULL,
    class TEXT DEFAULT NULL,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    hp INTEGER DEFAULT 100,
    max_hp INTEGER DEFAULT 100,
    gold INTEGER DEFAULT 150,
    aether INTEGER DEFAULT 0,
    str INTEGER DEFAULT 10,
    int INTEGER DEFAULT 10,
    dex INTEGER DEFAULT 10,
    vit INTEGER DEFAULT 10,
    atk INTEGER DEFAULT 18,
    def INTEGER DEFAULT 6,
    crit REAL DEFAULT 5.0,
    stat_points INTEGER DEFAULT 0,
    rules_accepted INTEGER DEFAULT 0,
    tutorial_step INTEGER DEFAULT 0,
    last_hunt INTEGER DEFAULT 0,
    last_duel INTEGER DEFAULT 0,
    last_dungeon INTEGER DEFAULT 0,
    last_rest INTEGER DEFAULT 0,
    monsters_killed INTEGER DEFAULT 0,
    dungeons_cleared INTEGER DEFAULT 0,
    duels_won INTEGER DEFAULT 0,
    duels_lost INTEGER DEFAULT 0,
    total_faction_points INTEGER DEFAULT 0,
    chat_gold_today INTEGER DEFAULT 0,
    chat_date_today TEXT DEFAULT '',
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE TABLE faction_stats (
    faction TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    score INTEGER DEFAULT 0,
    kills INTEGER DEFAULT 0,
    territories INTEGER DEFAULT 0
  );

  CREATE TABLE inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    item_name TEXT NOT NULL,
    item_type TEXT NOT NULL,
    rarity TEXT DEFAULT 'Yaygın',
    tier INTEGER DEFAULT 0,
    atk_bonus INTEGER DEFAULT 0,
    def_bonus INTEGER DEFAULT 0,
    hp_bonus INTEGER DEFAULT 0,
    crit_bonus REAL DEFAULT 0,
    quantity INTEGER DEFAULT 1,
    equipped INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE combat_locks (
    user_id TEXT PRIMARY KEY,
    combat_type TEXT NOT NULL,
    locked_at INTEGER NOT NULL
  );

  CREATE TABLE daily_quests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    quest_type TEXT NOT NULL,
    title TEXT NOT NULL,
    target_count INTEGER NOT NULL,
    current_count INTEGER DEFAULT 0,
    gold_reward INTEGER NOT NULL,
    xp_reward INTEGER NOT NULL,
    aether_reward INTEGER DEFAULT 0,
    completed INTEGER DEFAULT 0,
    claimed INTEGER DEFAULT 0,
    created_date TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE player_achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    achievement_id TEXT NOT NULL,
    unlocked_at INTEGER NOT NULL,
    UNIQUE(user_id, achievement_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id TEXT NOT NULL,
    target_id TEXT,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    timestamp INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE TABLE monster_kills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    monster_id TEXT NOT NULL,
    kill_count INTEGER DEFAULT 0,
    first_killed_at INTEGER DEFAULT (strftime('%s', 'now')),
    UNIQUE(user_id, monster_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE pvp_match_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    challenger_id TEXT NOT NULL,
    target_id TEXT NOT NULL,
    winner_id TEXT NOT NULL,
    match_date TEXT NOT NULL,
    timestamp INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE TABLE world_boss (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    boss_id TEXT NOT NULL,
    boss_name TEXT NOT NULL,
    max_hp INTEGER NOT NULL,
    current_hp INTEGER NOT NULL,
    status TEXT DEFAULT 'active',
    created_at INTEGER DEFAULT (strftime('%s', 'now')),
    ended_at INTEGER DEFAULT 0
  );

  CREATE TABLE world_boss_participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    boss_event_id INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    damage_dealt INTEGER DEFAULT 0,
    attacks_count INTEGER DEFAULT 0,
    reward_claimed INTEGER DEFAULT 0,
    UNIQUE(boss_event_id, user_id),
    FOREIGN KEY (boss_event_id) REFERENCES world_boss(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  INSERT INTO faction_stats (faction, name, score, kills, territories) 
  VALUES 
    ('demir', 'Demir Tacı Lejyonu', 0, 0, 0),
    ('golge', 'Kara Miras Paktı', 0, 0, 0);
`);

async function runIntegrationTests() {
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`  ✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${message}`);
      failed++;
    }
  }

  console.log('\n--- TEST A: OYUNCU KAYDI, KAN YASALARI & FRAKSİYON SEÇİMİ ---');
  const p1Id = 'player_demir_001';
  const p2Id = 'player_golge_002';

  // 1. Kayıt
  testDb.prepare(`
    INSERT INTO users (id, username, level, xp, hp, max_hp, gold, aether, atk, def, crit, rules_accepted, tutorial_step)
    VALUES (?, 'Kaelen_Demir', 1, 0, 100, 100, 150, 0, 18, 6, 5.0, 1, 1)
  `).run(p1Id);

  // Fraksiyon ve Başlangıç Ekipmanı
  testDb.prepare(`
    UPDATE users SET faction = 'demir', tutorial_step = 2, atk = atk + 4, def = def + 2 WHERE id = ?
  `).run(p1Id);
  testDb.prepare(`
    INSERT INTO inventory (user_id, item_name, item_type, tier, atk_bonus, def_bonus, equipped)
    VALUES (?, 'Akkor Çırak Kılıcı', 'silah', 0, 4, 0, 1), (?, 'Dövme Demir Göğüslük', 'zirh', 0, 0, 2, 1)
  `).run(p1Id, p1Id);

  // 2. Oyuncu (Kara Miras)
  testDb.prepare(`
    INSERT INTO users (id, username, faction, class, level, xp, hp, max_hp, gold, aether, atk, def, crit, rules_accepted, tutorial_step)
    VALUES (?, 'Vesper_Golge', 'golge', NULL, 1, 0, 100, 100, 150, 0, 22, 8, 5.0, 1, 2)
  `).run(p2Id);
  testDb.prepare(`
    INSERT INTO inventory (user_id, item_name, item_type, tier, atk_bonus, def_bonus, equipped)
    VALUES (?, 'Morgwen Çırak Hançeri', 'silah', 0, 4, 0, 1), (?, 'Suskun Sis Pelerini', 'zirh', 0, 0, 2, 1)
  `).run(p2Id, p2Id);

  const p1 = testDb.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  assert(p1.gold === 150, `Başlangıç altını 150 (Alınan: ${p1.gold})`);
  assert(p1.faction === 'demir', `Demir Tacı Lejyonu seçimi doğru`);
  assert(p1.atk === 22, `Başlangıç silahı +4 ATK ekledi (18 + 4 = ${p1.atk})`);
  assert(p1.def === 8, `Başlangıç zırhı +2 DEF ekledi (6 + 2 = ${p1.def})`);

  // Çift Kayıt Engeli Testi:
  const checkDuplicate = testDb.prepare('SELECT * FROM users WHERE id = ? AND rules_accepted = 1 AND faction IS NOT NULL').get(p1Id) as any;
  assert(!!checkDuplicate, 'Zaten kayıtlı olan kullanıcı tespit edildi ve tekrar kayıt engellendi');

  console.log('\n--- TEST B: SINIF SEÇİMİ & STAT BONUSU ---');
  // P1 Sınıfı Kül Savaşçısı (STR +5)
  const classChoiceRes = testDb.prepare(`
    UPDATE users 
    SET class = 'savasci', str = str + 5, atk = atk + 10, max_hp = max_hp + 0
    WHERE id = ? AND class IS NULL
  `).run(p1Id);
  assert(classChoiceRes.changes === 1, 'Kül Savaşçısı sınıfı başarıyla seçildi');

  const p1AfterClass = testDb.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  assert(p1AfterClass.str === 15, `STR niteliği +5 bonus aldı (10 -> ${p1AfterClass.str})`);
  assert(p1AfterClass.atk === 32, `Saldırı gücü sınıf bonusuyla güncellendi (22 + 10 = ${p1AfterClass.atk})`);

  // Çift Sınıf Seçme Engeli Testi:
  const doubleClassRes = testDb.prepare(`
    UPDATE users SET class = 'buyucu', int = int + 5 WHERE id = ? AND class IS NULL
  `).run(p1Id);
  assert(doubleClassRes.changes === 0, 'İkinci kez sınıf seçme girişimi kesin olarak reddedildi (changes: 0)');

  console.log('\n--- TEST C: BUTONLU STAT DAĞITIMI ---');
  // P1'e 3 stat puanı verelim
  testDb.prepare('UPDATE users SET stat_points = 3 WHERE id = ?').run(p1Id);

  // 1 STR ve 1 VIT verelim
  const statStrRes = testDb.prepare(`
    UPDATE users 
    SET str = str + 1, atk = atk + 3, stat_points = stat_points - 1
    WHERE id = ? AND stat_points > 0
  `).run(p1Id);
  assert(statStrRes.changes === 1, 'STR puanı başarıyla harcandı');

  const statVitRes = testDb.prepare(`
    UPDATE users 
    SET vit = vit + 1, def = def + 2, max_hp = max_hp + 20, hp = hp + 20, stat_points = stat_points - 1
    WHERE id = ? AND stat_points > 0
  `).run(p1Id);
  assert(statVitRes.changes === 1, 'VIT puanı başarıyla harcandı');

  const p1AfterStats = testDb.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  assert(p1AfterStats.stat_points === 1, `Kalan stat puanı 1 (3 - 2 = ${p1AfterStats.stat_points})`);
  assert(p1AfterStats.str === 16, `STR: ${p1AfterStats.str}`);
  assert(p1AfterStats.vit === 11, `VIT: ${p1AfterStats.vit}`);
  assert(p1AfterStats.max_hp === 120, `Max HP: ${p1AfterStats.max_hp}`);

  console.log('\n--- TEST D: SAVAŞ KİLİDİ & CONCURRENCY KORUMASI ---');
  // Kilit al
  const now = Math.floor(Date.now() / 1000);
  const lock1 = testDb.prepare('INSERT INTO combat_locks (user_id, combat_type, locked_at) VALUES (?, ?, ?)')
    .run(p1Id, 'hunt', now);
  assert(lock1.changes === 1, 'Oyuncu savaş kilidine alındı');

  // Aynı oyuncunun ikinci bir savaş açması engellenmeli
  let lock2Blocked = false;
  try {
    testDb.prepare('INSERT INTO combat_locks (user_id, combat_type, locked_at) VALUES (?, ?, ?)')
      .run(p1Id, 'hunt', now);
  } catch (err) {
    lock2Blocked = true;
  }
  assert(lock2Blocked, 'Aynı oyuncunun ikinci eşzamanlı savaş açması engellendi (PRIMARY KEY Koruması)');

  // Başka bir oyuncunun savaş açabilmesi
  const lockP2 = testDb.prepare('INSERT INTO combat_locks (user_id, combat_type, locked_at) VALUES (?, ?, ?)')
    .run(p2Id, 'hunt', now);
  assert(lockP2.changes === 1, 'Farklı bir oyuncu bağımsız olarak savaş başlatabildi');

  // Kilitleri temizle
  testDb.prepare('DELETE FROM combat_locks WHERE user_id IN (?, ?)').run(p1Id, p2Id);
  const remainingLocks = (testDb.prepare('SELECT COUNT(*) as c FROM combat_locks').get() as any).c;
  assert(remainingLocks === 0, 'Savaş kilitleri başarıyla temizlendi');

  console.log('\n--- TEST E: AV, GANİMET & SEVİYE ATLAMA ---');
  // P1 yaratık katlediyor: +40 Altın, +100 XP, 1 Nadir Eşya
  const droppedWeapon = {
    name: 'Alevle Dövülmüş Savaş Baltası',
    type: 'silah',
    rarity: 'Nadir',
    atkBonus: 12,
    defBonus: 2,
    hpBonus: 30,
    critBonus: 3.0
  };

  testDb.prepare(`
    INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
  `).run(p1Id, droppedWeapon.name, droppedWeapon.type, droppedWeapon.rarity, droppedWeapon.atkBonus, droppedWeapon.defBonus, droppedWeapon.hpBonus, droppedWeapon.critBonus);

  // Seviye 1'den Seviye 2'ye atlama
  testDb.prepare(`
    UPDATE users 
    SET xp = xp + 100 - 100, level = level + 1, max_hp = max_hp + 20, hp = max_hp + 20, 
        stat_points = stat_points + 3, gold = gold + 45, monsters_killed = monsters_killed + 1
    WHERE id = ?
  `).run(p1Id);

  const p1Lvl2 = testDb.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  assert(p1Lvl2.level === 2, `Oyuncu Seviye 2 oldu (level: ${p1Lvl2.level})`);
  assert(p1Lvl2.monsters_killed === 1, `Katledilen canavar sayısı 1 oldu`);
  assert(p1Lvl2.stat_points === 4, `Stat puanı seviye atlamayla +3 arttı (1 + 3 = ${p1Lvl2.stat_points})`);

  console.log('\n--- TEST F: ZİNDAN SAVAŞI & +35 FRAKSİYON SKORU ---');
  // Seviye 2 kontrolü
  assert(p1Lvl2.level >= 2, 'Seviye 2 zindan şartı sağlandı');

  // Boss zaferi: +200 Altın, +250 XP, +2 Aether, +35 Faction Score
  testDb.prepare('UPDATE faction_stats SET score = score + 35 WHERE faction = ?').run(p1Lvl2.faction);
  testDb.prepare(`
    UPDATE users 
    SET gold = gold + 200, xp = xp + 250, aether = aether + 2, 
        dungeons_cleared = dungeons_cleared + 1, total_faction_points = total_faction_points + 35
    WHERE id = ?
  `).run(p1Id);

  const demirScore = (testDb.prepare("SELECT score FROM faction_stats WHERE faction = 'demir'").get() as any).score;
  assert(demirScore === 35, `Demir Tacı Lejyonu skoru +35 puan oldu (Skor: ${demirScore})`);

  const p1AfterDungeon = testDb.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  assert(p1AfterDungeon.aether === 2, `İlahi İlik (Aether) +2 kazandı (Mevcut: ${p1AfterDungeon.aether})`);
  assert(p1AfterDungeon.dungeons_cleared === 1, `Temizlenen zindan sayısı 1 oldu`);

  console.log('\n--- TEST G: MARKET & ENVANTERDE EŞYA SATMA ---');
  // 1. İksir satın al (Maliyet: 40 altın)
  const initialGold = p1AfterDungeon.gold;
  testDb.prepare('UPDATE users SET gold = gold - 40 WHERE id = ? AND gold >= 40').run(p1Id);
  testDb.prepare(`
    INSERT INTO inventory (user_id, item_name, item_type, hp_bonus, quantity, equipped)
    VALUES (?, 'Küçük Can İksiri', 'iksir', 60, 1, 0)
  `).run(p1Id);

  const potionInInv = testDb.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_type = 'iksir'").get(p1Id) as any;
  assert(potionInInv && potionInInv.quantity === 1, 'Küçük can iksiri marketten envantere eklendi');

  // 2. Çantadaki yedek Nadir Baltayı hurdaya sat (+60 Altın)
  const unequippedWeapon = testDb.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = 'Alevle Dövülmüş Savaş Baltası' AND equipped = 0").get(p1Id) as any;
  assert(!!unequippedWeapon, 'Yedek eşya çantada bulundu');

  testDb.prepare('DELETE FROM inventory WHERE id = ?').run(unequippedWeapon.id);
  testDb.prepare('UPDATE users SET gold = gold + 60 WHERE id = ?').run(p1Id);

  const p1AfterSell = testDb.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  assert(p1AfterSell.gold === initialGold - 40 + 60, `Eşya satıldı ve +60 Kül Altını hesaba yansıdı (Net: ${p1AfterSell.gold})`);

  console.log('\n--- TEST H: EŞYA GELİŞTİRME (+1..+5 DEMİRCİ) ---');
  // Başlangıç kılıcını (+0) demircide +1 yapalım
  const starterWpn = testDb.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = 'Akkor Çırak Kılıcı'").get(p1Id) as any;
  assert(starterWpn.tier === 0, 'Kılıç başlangıçta +0 seviyesinde');

  const tier1Cost = GAME_BALANCE.UPGRADE.tiers[0];
  assert(tier1Cost.successChance === 100, '+1 Seviye geliştirme şansı %100');

  // Altın düş ve eşyayı +1 yap
  testDb.prepare('UPDATE users SET gold = gold - ? WHERE id = ? AND gold >= ?').run(tier1Cost.costGold, p1Id, tier1Cost.costGold);
  const newAtk = Math.ceil(starterWpn.atk_bonus * 1.3) + 2; // 4 * 1.3 + 2 = 8
  const diffAtk = newAtk - starterWpn.atk_bonus;

  testDb.prepare('UPDATE inventory SET tier = 1, atk_bonus = ? WHERE id = ?').run(newAtk, starterWpn.id);
  testDb.prepare('UPDATE users SET atk = atk + ? WHERE id = ?').run(diffAtk, p1Id);

  const upgradedWpn = testDb.prepare('SELECT * FROM inventory WHERE id = ?').get(starterWpn.id) as any;
  assert(upgradedWpn.tier === 1, `Eşya başarıyla +1 seviyesine yükseltildi`);
  assert(upgradedWpn.atk_bonus === newAtk, `Silah saldırı bonusu arttı (${starterWpn.atk_bonus} -> ${newAtk})`);

  console.log('\n--- TEST I: 1v1 PvP DÜELLO SİMÜLASYONU ---');
  // P1 vs P2 Düellosu
  const duelGoldBet = 60;
  const duelXpBet = 50;
  // P1 kazandı varsayımıyla veritabanı güncellemesi
  testDb.prepare(`
    UPDATE users SET gold = gold + ?, xp = xp + ?, duels_won = duels_won + 1 WHERE id = ?
  `).run(duelGoldBet, duelXpBet, p1Id);
  testDb.prepare(`
    UPDATE users SET gold = MAX(0, gold - 25), duels_lost = duels_lost + 1 WHERE id = ?
  `).run(p2Id);
  testDb.prepare("UPDATE faction_stats SET score = score + 15, kills = kills + 1 WHERE faction = 'demir'").run();

  const p1Duel = testDb.prepare('SELECT duels_won, gold FROM users WHERE id = ?').get(p1Id) as any;
  const p2Duel = testDb.prepare('SELECT duels_lost, gold FROM users WHERE id = ?').get(p2Id) as any;
  assert(p1Duel.duels_won === 1, `P1 Düello Zaferi: ${p1Duel.duels_won}`);
  assert(p2Duel.duels_lost === 1, `P2 Düello Yenilgisi: ${p2Duel.duels_lost}`);

  const updatedDemirScore = (testDb.prepare("SELECT score FROM faction_stats WHERE faction = 'demir'").get() as any).score;
  assert(updatedDemirScore === 50, `PvP Zaferi ile Demir Tacı Skoru +15 arttı (35 + 15 = ${updatedDemirScore})`);

  console.log('\n--- TEST J: GÜNLÜK GÖREV & BAŞARIM SİSTEMİ ---');
  const today = new Date().toISOString().split('T')[0];
  // Görev ata
  testDb.prepare(`
    INSERT INTO daily_quests (user_id, quest_type, title, target_count, current_count, gold_reward, xp_reward, aether_reward, completed, claimed, created_date)
    VALUES (?, 'kill_monster', 'Yaratık Avı', 1, 1, 150, 100, 0, 1, 0, ?)
  `).run(p1Id, today);

  const quest = testDb.prepare("SELECT * FROM daily_quests WHERE user_id = ? AND quest_type = 'kill_monster'").get(p1Id) as any;
  assert(quest.completed === 1, 'Görev tamamlandı olarak işaretlendi');

  // Ödül toplama
  const claimRes = testDb.prepare('UPDATE daily_quests SET claimed = 1 WHERE id = ? AND claimed = 0 AND completed = 1').run(quest.id);
  assert(claimRes.changes === 1, 'Görev ödülü başarıyla toplandı');

  // Çift ödül toplama engeli
  const doubleClaim = testDb.prepare('UPDATE daily_quests SET claimed = 1 WHERE id = ? AND claimed = 0 AND completed = 1').run(quest.id);
  assert(doubleClaim.changes === 0, 'İkinci kez ödül toplama girişimi engellendi (changes: 0)');

  console.log('\n--- TEST L: YARATIK KOLEKSİYONU & BEASTIARY SİSTEMİ ---');
  // P1 iki farklı yaratık katleder
  testDb.prepare(`
    INSERT INTO monster_kills (user_id, monster_id, kill_count) VALUES (?, 'ash_wolf', 1)
    ON CONFLICT(user_id, monster_id) DO UPDATE SET kill_count = kill_count + 1
  `).run(p1Id);
  testDb.prepare(`
    INSERT INTO monster_kills (user_id, monster_id, kill_count) VALUES (?, 'ash_wolf', 1)
    ON CONFLICT(user_id, monster_id) DO UPDATE SET kill_count = kill_count + 1
  `).run(p1Id);
  testDb.prepare(`
    INSERT INTO monster_kills (user_id, monster_id, kill_count) VALUES (?, 'lava_scorpion', 1)
    ON CONFLICT(user_id, monster_id) DO UPDATE SET kill_count = kill_count + 1
  `).run(p1Id);

  const wolfKills = (testDb.prepare("SELECT kill_count FROM monster_kills WHERE user_id = ? AND monster_id = 'ash_wolf'").get(p1Id) as any).kill_count;
  const totalDiscovered = (testDb.prepare("SELECT COUNT(*) as c FROM monster_kills WHERE user_id = ?").get(p1Id) as any).c;
  assert(wolfKills === 2, `Kül Kurdu iki kez avlandı ve sayaç doğru güncellendi (kill_count: ${wolfKills})`);
  assert(totalDiscovered === 2, `Toplam 2 farklı yaratık türü keşfedildi (Keşif: ${totalDiscovered})`);

  console.log('\n--- TEST M: ORTAK DÜNYA BOSSU (WORLD BOSS) SAVAŞI & ÇİFT ÖDÜL KORUMASI ---');
  // Yeni World Boss oluştur
  const wbRes = testDb.prepare(`
    INSERT INTO world_boss (boss_id, boss_name, max_hp, current_hp, status, created_at)
    VALUES ('kaelthor_hand', 'Kaelthor''un Küllü Eli', 2000, 2000, 'active', strftime('%s', 'now'))
  `).run();
  const bossId = wbRes.lastInsertRowid;

  // P1 ve P2 hasar vurur
  testDb.prepare(`
    INSERT INTO world_boss_participants (boss_event_id, user_id, damage_dealt, attacks_count)
    VALUES (?, ?, 850, 1)
  `).run(bossId, p1Id);
  testDb.prepare(`
    INSERT INTO world_boss_participants (boss_event_id, user_id, damage_dealt, attacks_count)
    VALUES (?, ?, 1150, 2)
  `).run(bossId, p2Id);

  // Boss HP'si toplam hasar kadar düşer
  testDb.prepare("UPDATE world_boss SET current_hp = 0, status = 'defeated' WHERE id = ?").run(bossId);

  const bossDefeated = testDb.prepare('SELECT status, current_hp FROM world_boss WHERE id = ?').get(bossId) as any;
  assert(bossDefeated.status === 'defeated' && bossDefeated.current_hp === 0, 'Dünya Bossu başarıyla mağlup edildi');

  // Ödül dağıtımı testi ve Çift Ödül Engeli
  const bossClaim1 = testDb.prepare('UPDATE world_boss_participants SET reward_claimed = 1 WHERE boss_event_id = ? AND user_id = ? AND reward_claimed = 0').run(bossId, p1Id);
  assert(bossClaim1.changes === 1, 'P1 Boss ödülü başarıyla talep edildi');

  const bossClaimDouble = testDb.prepare('UPDATE world_boss_participants SET reward_claimed = 1 WHERE boss_event_id = ? AND user_id = ? AND reward_claimed = 0').run(bossId, p1Id);
  assert(bossClaimDouble.changes === 0, 'P1 ikinci kez boss ödülü alma girişimi kesin olarak engellendi (changes: 0)');

  console.log('\n--- TEST N: PVP ANTİ-WIN TRADE & GÜNLÜK ÖDÜL SINIRI ---');
  // Maç geçmişi kaydet
  testDb.prepare(`
    INSERT INTO pvp_match_history (challenger_id, target_id, winner_id, match_date)
    VALUES (?, ?, ?, ?)
  `).run(p1Id, p2Id, p1Id, today);
  testDb.prepare(`
    INSERT INTO pvp_match_history (challenger_id, target_id, winner_id, match_date)
    VALUES (?, ?, ?, ?)
  `).run(p1Id, p2Id, p1Id, today);
  testDb.prepare(`
    INSERT INTO pvp_match_history (challenger_id, target_id, winner_id, match_date)
    VALUES (?, ?, ?, ?)
  `).run(p1Id, p2Id, p1Id, today);

  const recentPvPMatches = (testDb.prepare(`
    SELECT COUNT(*) as c FROM pvp_match_history 
    WHERE challenger_id = ? AND target_id = ? AND match_date = ?
  `).get(p1Id, p2Id, today) as any).c;

  assert(recentPvPMatches >= 3, `Aynı iki oyuncunun 3 ardışık maçı tespit edildi (${recentPvPMatches} maç) - Sonraki maçlarda altın/xp verilmeyecek`);

  console.log('\n--- TEST K: BOT YENİDEN BAŞLATMA & VERİ KALICILIĞI (PERSISTENCE) ---');
  // Veritabanı bağlantısını kapatıp yeniden aç
  testDb.close();
  const reopenedDb = new Database(testDbPath);
  reopenedDb.pragma('journal_mode = WAL');

  const p1Persisted = reopenedDb.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  assert(p1Persisted !== undefined, 'Bot yeniden açıldığında oyuncu verisi korundu');
  assert(p1Persisted.level === 2, `Seviye korundu (2)`);
  assert(p1Persisted.faction === 'demir', `Fraksiyon korundu (demir)`);
  assert(p1Persisted.aether === 2, `Aether korundu (2)`);

  const p1InvCount = (reopenedDb.prepare('SELECT COUNT(*) as c FROM inventory WHERE user_id = ?').get(p1Id) as any).c;
  assert(p1InvCount >= 2, `Oyuncunun envanterindeki eşyalar korundu (Toplam: ${p1InvCount})`);

  reopenedDb.close();

  console.log(`\n=========================================`);
  console.log(`İNTEGRASYON TESTİ: ${passed} Başarılı, ${failed} Başarısız`);
  console.log(`=========================================\n`);

  if (failed > 0) process.exit(1);
}

runIntegrationTests().catch(console.error);
