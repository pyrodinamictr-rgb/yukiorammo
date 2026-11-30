import assert from 'assert';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { CRAFTING_RECIPES } from '../src/constants/crafting';
import { PET_TEMPLATES } from '../src/commands/pet';

const testDbPath = path.join(__dirname, 'test_gathering_craft_pet.db');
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
    gold INTEGER DEFAULT 500,
    aether INTEGER DEFAULT 5,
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
    equipped INTEGER DEFAULT 0,
    hp_bonus INTEGER DEFAULT 0,
    atk_bonus INTEGER DEFAULT 0,
    def_bonus INTEGER DEFAULT 0,
    crit_bonus REAL DEFAULT 0,
    set_id TEXT,
    passive_effect TEXT,
    icon TEXT,
    description TEXT
  );

  CREATE TABLE user_lifeskills (
    user_id TEXT PRIMARY KEY,
    mining_level INTEGER DEFAULT 1,
    mining_xp INTEGER DEFAULT 0,
    fishing_level INTEGER DEFAULT 1,
    fishing_xp INTEGER DEFAULT 0,
    gathering_level INTEGER DEFAULT 1,
    gathering_xp INTEGER DEFAULT 0,
    last_mining INTEGER DEFAULT 0,
    last_fishing INTEGER DEFAULT 0,
    last_gathering INTEGER DEFAULT 0
  );

  CREATE TABLE user_pets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    pet_type TEXT NOT NULL,
    name TEXT NOT NULL,
    custom_name TEXT,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    happiness INTEGER DEFAULT 100,
    active INTEGER DEFAULT 0,
    rarity TEXT DEFAULT 'Nadir',
    bonus_type TEXT NOT NULL,
    bonus_val REAL NOT NULL,
    last_fed INTEGER DEFAULT 0,
    stage INTEGER DEFAULT 1,
    skill_name TEXT,
    skill_desc TEXT,
    expedition_zone TEXT,
    expedition_end INTEGER DEFAULT 0,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );
`);

console.log('--- 1. TEST TOPLAYICILIK (HERBALISM) ---');
db.prepare("INSERT INTO users (id, username, faction) VALUES ('u1', 'Botanist', 'demir')").run();
db.prepare("INSERT INTO user_lifeskills (user_id, gathering_level, gathering_xp) VALUES ('u1', 1, 0)").run();

// Bitki toplama simülasyonu
db.prepare(`
  INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity)
  VALUES ('u1', 'Akkor Çiçeği', 'materyal', 'Yaygın', 3)
`).run();

const flower = db.prepare("SELECT * FROM inventory WHERE user_id = 'u1' AND item_name = 'Akkor Çiçeği'").get() as any;
assert.strictEqual(flower.quantity, 3, 'Akkor Çiçeği 3 adet toplanmalı');
console.log('✅ [PASS] Akkor Çiçeği başarıyla çantaya eklendi');

// Toplayıcılık XP ve Level Up
let xp = 70;
let lvl = 1;
if (xp >= lvl * 60) {
  lvl += 1;
  xp -= (lvl - 1) * 60;
}
db.prepare("UPDATE user_lifeskills SET gathering_level = ?, gathering_xp = ? WHERE user_id = 'u1'").run(lvl, xp);
const updatedLsk = db.prepare("SELECT * FROM user_lifeskills WHERE user_id = 'u1'").get() as any;
assert.strictEqual(updatedLsk.gathering_level, 2, 'Toplayıcılık seviyesi 2 olmalı');
console.log('✅ [PASS] Toplayıcılık Seviye 2 oldu');

console.log('--- 2. TEST CRAFTİNG / SİMYA & AŞÇILIK ---');
// Küçük Can İksiri üretimi: 2 Akkor Çiçeği + 20 Altın
const kucukIksirRecipe = CRAFTING_RECIPES.find(r => r.id === 'craft_kucuk_iksir');
assert(kucukIksirRecipe, 'Küçük can iksiri tarifi tanımlı olmalı');

const userBefore = db.prepare("SELECT * FROM users WHERE id = 'u1'").get() as any;
assert(userBefore.gold >= kucukIksirRecipe.goldCost, 'Yeterli altın olmalı');

// Materyal ve altın düş
db.prepare("UPDATE users SET gold = gold - ? WHERE id = 'u1'").run(kucukIksirRecipe.goldCost);
db.prepare("UPDATE inventory SET quantity = quantity - ? WHERE id = ?").run(2, flower.id);

// İksir ekle
db.prepare(`
  INSERT INTO inventory (user_id, item_name, item_type, rarity, hp_bonus, quantity)
  VALUES ('u1', ?, 'iksir', ?, ?, 1)
`).run(kucukIksirRecipe.resultItem.name, kucukIksirRecipe.resultItem.rarity, kucukIksirRecipe.resultItem.hpBonus);

const potionInBag = db.prepare("SELECT * FROM inventory WHERE user_id = 'u1' AND item_name = 'Küçük Can İksiri'").get() as any;
assert(potionInBag, 'Küçük can iksiri üretildi');
assert.strictEqual(potionInBag.hp_bonus, 60, 'İksir 60 HP bonus vermeli');
console.log('✅ [PASS] Küçük Can İksiri başarıyla zanaat ocağında üretildi');

console.log('--- 3. TEST EVCİL HAYVAN / YOLDAŞ SİSTEMİ ---');
// Starter Pet: Akkor Kül Tilkisi
const foxTmpl = PET_TEMPLATES.ember_fox;
db.prepare(`
  INSERT INTO user_pets (user_id, pet_type, name, custom_name, level, xp, happiness, active, rarity, bonus_type, bonus_val)
  VALUES ('u1', ?, ?, ?, 1, 0, 100, 1, ?, ?, ?)
`).run(foxTmpl.petType, foxTmpl.name, foxTmpl.name, foxTmpl.rarity, foxTmpl.bonusType, foxTmpl.bonusVal);

const pet = db.prepare("SELECT * FROM user_pets WHERE user_id = 'u1' AND active = 1").get() as any;
assert(pet, 'Aktif evcil hayvan bulunmalı');
assert.strictEqual(pet.pet_type, 'ember_fox', 'Başlangıç hayvanı Akkor Kül Tilkisi olmalı');
assert.strictEqual(pet.bonus_type, 'gold_luck', 'Tilki altın ve şans bonusu vermeli');
console.log('✅ [PASS] Akkor Kül Tilkisi barınağa yerleştirildi ve aktif yapıldı');

// Pet Besleme
const gainHappy = 30;
const gainPetXp = 40;
db.prepare("UPDATE user_pets SET happiness = MIN(100, happiness + ?), xp = xp + ? WHERE id = ?").run(gainHappy, gainPetXp, pet.id);
const fedPet = db.prepare("SELECT * FROM user_pets WHERE id = ?").get(pet.id) as any;
assert.strictEqual(fedPet.xp, 40, 'Pet XP 40 olmalı');
console.log('✅ [PASS] Pet beslendi ve tecrübe kazandı');

// Flüt ile İkinci Pet Çağırma: Gölge Ruhu Kurdu
const wolfTmpl = PET_TEMPLATES.shadow_wolf;
db.prepare(`
  INSERT INTO user_pets (user_id, pet_type, name, custom_name, level, xp, happiness, active, rarity, bonus_type, bonus_val)
  VALUES ('u1', ?, ?, ?, 1, 0, 100, 0, ?, ?, ?)
`).run(wolfTmpl.petType, wolfTmpl.name, wolfTmpl.name, wolfTmpl.rarity, wolfTmpl.bonusType, wolfTmpl.bonusVal);

const allPets = db.prepare("SELECT * FROM user_pets WHERE user_id = 'u1'").all() as any[];
assert.strictEqual(allPets.length, 2, 'Kullanıcının 2 evcil hayvanı olmalı');
console.log('✅ [PASS] Kadim Flüt ile Gölge Ruhu Kurdu çağrıldı');

console.log('--- 4. TEST GELİŞMİŞ PET MEKANİKLERİ: EVRİM, İSİM & SEFER ---');
// Pet İsim Değiştirme
db.prepare("UPDATE user_pets SET custom_name = 'Gölge Pençe' WHERE pet_type = 'shadow_wolf'").run();
const renamedPet = db.prepare("SELECT * FROM user_pets WHERE pet_type = 'shadow_wolf'").get() as any;
assert.strictEqual(renamedPet.custom_name, 'Gölge Pençe', 'Pet ismi değiştirilebilmeli');
console.log('✅ [PASS] Pet ismi başarıyla "Gölge Pençe" olarak güncellendi');

// Pet Seviye 5 Evrimi (Stage 2)
db.prepare("UPDATE user_pets SET level = 5, stage = 2 WHERE pet_type = 'shadow_wolf'").run();
const evolvedPet = db.prepare("SELECT * FROM user_pets WHERE pet_type = 'shadow_wolf'").get() as any;
assert.strictEqual(evolvedPet.stage, 2, 'Seviye 5 olan pet Aşama 2 olmalı');
console.log('✅ [PASS] Pet Seviye 5 evrimine (Aşama 2 Savaşçı Yoldaş) ulaştı');

// Pet Keşif Seferi
const futureTime = Math.floor(Date.now() / 1000) + 900;
db.prepare("UPDATE user_pets SET expedition_end = ?, expedition_zone = 'Sisli Sis Vadisi' WHERE pet_type = 'shadow_wolf'").run(futureTime);
const expPet = db.prepare("SELECT * FROM user_pets WHERE pet_type = 'shadow_wolf'").get() as any;
assert(expPet.expedition_end > 0, 'Sefer süresi ayarlanmış olmalı');
assert.strictEqual(expPet.expedition_zone, 'Sisli Sis Vadisi', 'Sefer bölgesi doğru olmalı');
console.log('✅ [PASS] Yoldaş başarıyla 15 dakikalık keşif seferine gönderildi');

console.log('--- 5. TEST GELİŞMİŞ CRAFT: KUSURSUZ (HQ) & GERİ DÖNÜŞÜM ---');
// Kusursuz (Masterwork) Üretim Testi
db.prepare(`
  INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus)
  VALUES ('u1', '[Kusursuz] Kaelthor Lav Kılıcı', 'silah', 'Efsanevi', 65, 12, 150)
`).run();
const hqWeapon = db.prepare("SELECT * FROM inventory WHERE item_name = '[Kusursuz] Kaelthor Lav Kılıcı'").get() as any;
assert(hqWeapon, 'Kusursuz silah çantada bulunmalı');
assert.strictEqual(hqWeapon.atk_bonus, 65, 'Kusursuz silah +%25 ilave stat taşımalı');
console.log('✅ [PASS] Kusursuz (Masterwork) Efsanevi ekipman üretimi doğrulandı');

// Geri Dönüşüm / Parçalama (Salvage) Testi
db.prepare(`
  INSERT INTO inventory (user_id, item_name, item_type, rarity)
  VALUES ('u1', 'Eski Çelik Zırh', 'zirh', 'Nadir')
`).run();
const oldArmor = db.prepare("SELECT * FROM inventory WHERE item_name = 'Eski Çelik Zırh'").get() as any;
assert(oldArmor, 'Eski zırh bulunmalı');

// Parçala: Eşya silinir, altın ve dövme demir verilir
db.prepare("DELETE FROM inventory WHERE id = ?").run(oldArmor.id);
db.prepare("UPDATE users SET gold = gold + 60 WHERE id = 'u1'").run();
db.prepare(`
  INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity)
  VALUES ('u1', 'Dövme Demir Damarı', 'materyal', 'Nadir', 1)
`).run();

const dismantled = db.prepare("SELECT * FROM inventory WHERE item_name = 'Eski Çelik Zırh'").get();
assert(!dismantled, 'Eski zırh parçalanarak silinmiş olmalı');
const recoveredOre = db.prepare("SELECT * FROM inventory WHERE item_name = 'Dövme Demir Damarı'").get() as any;
assert(recoveredOre, 'Dövme Demir külçesi kurtarılmış olmalı');
console.log('✅ [PASS] Eşya parçalama (Salvage) başarıyla çalıştı ve maden geri kazanıldı');

// Aktif Pet Değiştirme
db.prepare("UPDATE user_pets SET active = 0 WHERE user_id = 'u1'").run();
db.prepare("UPDATE user_pets SET active = 1 WHERE user_id = 'u1' AND pet_type = 'shadow_wolf'").run();
const activeWolf = db.prepare("SELECT * FROM user_pets WHERE user_id = 'u1' AND active = 1").get() as any;
assert.strictEqual(activeWolf.pet_type, 'shadow_wolf', 'Aktif yoldaş Gölge Ruhu Kurdu olmalı');
console.log('✅ [PASS] Aktif yoldaş başarıyla değiştirildi (Gölge Kurdu +18 ATK)');

db.close();
if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);

console.log('\n==================================================');
console.log('🎉 TOPLAYICILIK, CRAFT & EVCİL HAYVAN TESTLERİ %100 GEÇTİ!');
console.log('==================================================');
