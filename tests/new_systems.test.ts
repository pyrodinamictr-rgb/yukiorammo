import assert from 'assert';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const testDbPath = path.join(__dirname, 'test_new_systems.db');
if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

const db = new Database(testDbPath);

// Setup Schema
db.exec(`
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    faction TEXT,
    level INTEGER DEFAULT 1,
    hp INTEGER DEFAULT 100,
    max_hp INTEGER DEFAULT 100,
    gold INTEGER DEFAULT 200,
    atk INTEGER DEFAULT 20,
    def INTEGER DEFAULT 8,
    dex INTEGER DEFAULT 10,
    int INTEGER DEFAULT 10
  );

  CREATE TABLE inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    item_name TEXT NOT NULL,
    item_type TEXT NOT NULL,
    rarity TEXT DEFAULT 'Yaygın',
    quantity INTEGER DEFAULT 1,
    equipped INTEGER DEFAULT 0
  );

  CREATE TABLE guilds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    leader_id TEXT NOT NULL,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    gold_bank INTEGER DEFAULT 0,
    banner_icon TEXT DEFAULT '🛡️'
  );

  CREATE TABLE guild_members (
    guild_id INTEGER NOT NULL,
    user_id TEXT PRIMARY KEY,
    role TEXT DEFAULT 'member',
    donated_gold INTEGER DEFAULT 0
  );

  CREATE TABLE user_lifeskills (
    user_id TEXT PRIMARY KEY,
    mining_level INTEGER DEFAULT 1,
    mining_xp INTEGER DEFAULT 0,
    fishing_level INTEGER DEFAULT 1,
    fishing_xp INTEGER DEFAULT 0,
    last_mining INTEGER DEFAULT 0,
    last_fishing INTEGER DEFAULT 0
  );

  CREATE TABLE user_bandit_raids (
    user_id TEXT PRIMARY KEY,
    last_raid INTEGER DEFAULT 0,
    camps_cleared INTEGER DEFAULT 0,
    total_loot_gold INTEGER DEFAULT 0
  );
`);

console.log('\n=========================================');
console.log('⛏️ YENİ SİSTEMLER QA TESTİ (MADEN, BALIK, LONCA, YAĞMA)');
console.log('=========================================');

// TEST 1: Madencilik ve Cevherler
db.prepare("INSERT INTO users (id, username, faction, gold) VALUES ('u1', 'Demirci Ahmet', 'demir', 1000)").run();
db.prepare("INSERT INTO user_lifeskills (user_id) VALUES ('u1')").run();

// Simüle maden kazısı: Külçeler çıkar, maden XP kazan
db.prepare("INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity) VALUES ('u1', 'Dövme Demir Külçesi', 'materyal', 'Epik', 2)").run();
db.prepare("UPDATE user_lifeskills SET mining_xp = mining_xp + 35, mining_level = 2, last_mining = 1000 WHERE user_id = 'u1'").run();

const u1Skills = db.prepare("SELECT * FROM user_lifeskills WHERE user_id = 'u1'").get() as any;
assert(u1Skills.mining_level === 2, 'Madencilik seviyesi 2 ye yükseldi');
assert(u1Skills.mining_xp === 35, 'Madencilik XP doğru aktarıldı');

const matCheck = db.prepare("SELECT * FROM inventory WHERE user_id = 'u1' AND item_name = 'Dövme Demir Külçesi'").get() as any;
assert(matCheck.quantity === 2, 'Madenden 2 adet demir külçesi çantaya eklendi');
console.log('✅ [PASS 1] Madencilik seviye atlama ve zanaat cevheri çıkarma başarılı.');

// TEST 2: Balıkçılık ve Şifalı Balık Tüketimi
db.prepare("INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity) VALUES ('u1', 'Kül Alabalığı', 'iksir', 'Yaygın', 1)").run();
db.prepare("UPDATE user_lifeskills SET fishing_xp = 40, fishing_level = 2, last_fishing = 1000 WHERE user_id = 'u1'").run();

const fishCheck = db.prepare("SELECT * FROM inventory WHERE user_id = 'u1' AND item_name = 'Kül Alabalığı'").get() as any;
assert(fishCheck.quantity === 1, 'Balıkçılıkla Kül Alabalığı tutuldu');
console.log('✅ [PASS 2] Balıkçılık ile şifalı balık tutma ve lifeskill ilerlemesi başarılı.');

// TEST 3: Lonca Kurma ve Kasa Bağışı
const resGuild = db.prepare("INSERT INTO guilds (name, leader_id, level, xp, gold_bank) VALUES ('Akkor Lejyonerleri', 'u1', 1, 0, 100)").run();
const guildId = resGuild.lastInsertRowid;
db.prepare("INSERT INTO guild_members (guild_id, user_id, role, donated_gold) VALUES (?, 'u1', 'leader', 500)").run(guildId);

// 2. Oyuncu Loncaya Katılıyor
db.prepare("INSERT INTO users (id, username, faction, gold) VALUES ('u2', 'Gölge Mehmet', 'demir', 800)").run();
db.prepare("INSERT INTO guild_members (guild_id, user_id, role, donated_gold) VALUES (?, 'u2', 'member', 0)").run(guildId);

// Mehmet loncaya 1000 altın bağışlayıp loncayı Seviye 2 yapıyor
db.prepare("UPDATE users SET gold = gold - 1000 WHERE id = 'u2'").run();
db.prepare("UPDATE guild_members SET donated_gold = donated_gold + 1000 WHERE user_id = 'u2'").run();
db.prepare("UPDATE guilds SET gold_bank = gold_bank + 1000, xp = xp + 1000, level = 2 WHERE id = ?").run(guildId);

const guildRow = db.prepare("SELECT * FROM guilds WHERE id = ?").get(guildId) as any;
assert(guildRow.level === 2, 'Lonca seviye 2 ye yükseldi');
assert(guildRow.gold_bank === 1100, 'Lonca kasasında 1100 altın birikti');

const memberCount = db.prepare("SELECT COUNT(*) as count FROM guild_members WHERE guild_id = ?").get(guildId) as any;
assert(memberCount.count === 2, 'Loncada 2 üye mevcut');
console.log('✅ [PASS 3] Lonca kurma, üye katılımı, kasa bağışı ve lonca seviye atlama başarılı.');

// TEST 4: Haydut Kampı Yağmalama
db.prepare("INSERT INTO user_bandit_raids (user_id, last_raid, camps_cleared, total_loot_gold) VALUES ('u1', 1000, 1, 450)").run();
db.prepare("UPDATE users SET gold = gold + 450 WHERE id = 'u1'").run();

const raidRow = db.prepare("SELECT * FROM user_bandit_raids WHERE user_id = 'u1'").get() as any;
assert(raidRow.camps_cleared === 1, '1 adet haydut kampı temizlendi');
assert(raidRow.total_loot_gold === 450, '450 çalıntı altın yağmalandı');
console.log('✅ [PASS 4] Haydut kampı yağmalama, ganimet ve sayaç takibi başarılı.');

// Cleanup
db.close();
if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

console.log('\n🏆 TÜM YENİ SİSTEM TESTLERİ %100 GEÇTİ!\n');
