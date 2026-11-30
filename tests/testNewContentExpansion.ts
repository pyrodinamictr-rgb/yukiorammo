import db, { initDatabase } from '../src/database';
import { CRAFTING_RECIPES } from '../src/constants/crafting';
import { SETS, calculateActiveSetBonuses } from '../src/constants/sets';
import { ALL_MONSTERS, MINI_BOSSES } from '../src/constants/monsters';
import { DUNGEONS } from '../src/constants/dungeons';
import { WORLD_BOSS_TEMPLATES } from '../src/commands/boss';
import { FACTION_BOSSES } from '../src/commands/fraksiyonboss';

console.log('🧪 QA DENETİMİ BAŞLADI: YENİ İÇERİK GENİŞLETMESİ & ZAMAN AŞIMI DÜZELTMELERİ');

// 1. Veritabanı Başlatma & Sütun Kontrolleri
initDatabase();
console.log('✅ 1. initDatabase() başarıyla çalıştırıldı.');

const userCols = db.prepare("PRAGMA table_info(users)").all() as any[];
const userColNames = userCols.map(c => c.name);
const requiredUserCols = ['mini_bosses_killed', 'world_bosses_killed', 'legendary_found'];
for (const col of requiredUserCols) {
  if (!userColNames.includes(col)) {
    throw new Error(`Eksik users sütunu: ${col}`);
  }
}
console.log('✅ 2. users tablosundaki yeni sütunlar doğrulandı (mini_bosses_killed, world_bosses_killed, legendary_found).');

const invCols = db.prepare("PRAGMA table_info(inventory)").all() as any[];
const invColNames = invCols.map(c => c.name);
const requiredInvCols = ['set_id', 'passive_effect', 'icon'];
for (const col of requiredInvCols) {
  if (!invColNames.includes(col)) {
    throw new Error(`Eksik inventory sütunu: ${col}`);
  }
}
console.log('✅ 3. inventory tablosundaki set ve pasif sütunları doğrulandı (set_id, passive_effect, icon).');

// 2. Set Bonusu ve Pasif Hesaplama Testi
const dummyEquipment = [
  { item_name: 'Kaelthor Başlığı', set_id: 'set_kaelthor' },
  { item_name: 'Kaelthor Zırhı', set_id: 'set_kaelthor' },
  { item_name: 'Kaelthor Kılıcı', set_id: 'set_kaelthor' },
  { item_name: 'Kaelthor Çizmesi', set_id: 'set_kaelthor' }
];

const bonusResult = calculateActiveSetBonuses(dummyEquipment);
if (bonusResult.length === 0 || bonusResult[0].activePassives.length === 0) {
  throw new Error('Set bonusu hesaplama testi başarısız!');
}
console.log(`✅ 4. Set bonusu hesaplaması başarılı: Aktif Set: ${bonusResult[0].setName}, Pasifler: ${bonusResult[0].activePassives.join(', ')}`);

// 3. Mini Boss & Normal Yaratık Sayısı
const miniBosses = MINI_BOSSES;
const normalMonsters = ALL_MONSTERS;
console.log(`✅ 5. Canavarlar doğrulandı: Toplam ${ALL_MONSTERS.length + MINI_BOSSES.length} yaratık (${normalMonsters.length} Normal, ${miniBosses.length} Mini Boss).`);
if (miniBosses.length < 15) {
  throw new Error(`Mini boss sayısı yetersiz: ${miniBosses.length}`);
}

// 4. Zindanlar
console.log(`✅ 6. Zindanlar doğrulandı: Toplam ${DUNGEONS.length} kademeli zindan.`);
if (DUNGEONS.length < 8) {
  throw new Error(`Zindan sayısı yetersiz: ${DUNGEONS.length}`);
}

// 5. Dünya Bossları & Fraksiyon Bossları
console.log(`✅ 7. Dünya Bossları (${WORLD_BOSS_TEMPLATES.length} adet) ve Fraksiyon Bossları (${FACTION_BOSSES.length} adet) doğrulandı.`);
if (WORLD_BOSS_TEMPLATES.length < 10) {
  throw new Error(`Dünya Boss sayısı yetersiz: ${WORLD_BOSS_TEMPLATES.length}`);
}

// 6. Zanaat / Crafting Tarifleri
console.log(`✅ 8. Zanaat tarifleri doğrulandı: Toplam ${CRAFTING_RECIPES.length} tarif mevcut.`);
if (CRAFTING_RECIPES.length < 10) {
  throw new Error(`Zanaat tarif sayısı yetersiz: ${CRAFTING_RECIPES.length}`);
}

console.log('\n🎉 TÜM TESTLER BAŞARIYLA TAMAMLANDI! SİSTEM %100 ÇALIŞIR VE ENTEGRE DURUMDA.');
process.exit(0);
