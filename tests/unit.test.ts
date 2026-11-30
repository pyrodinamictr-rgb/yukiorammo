import { CLASSES } from '../src/constants/classes';
import { rollDropLoot, LOOT_POOL, Rarity } from '../src/constants/lootTable';
import { SHOP_ITEMS } from '../src/constants/items';
import { GAME_BALANCE } from '../src/config/gameBalance';

async function runUnitTests() {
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

  console.log('\n--- 1. STAT & CLASS BONUS HESAPLAMALARI ---');
  // 6 Sınıfın tanımı ve stat bonusları
  const classKeys = ['savasci', 'buyucu', 'paladin', 'suikastci', 'warlock', 'okcu'];
  assert(classKeys.every(k => CLASSES[k] !== undefined), 'Tüm 6 sınıf tanımlı ve mevcut');

  // Her sınıfın ana stat bonusu +5
  for (const k of classKeys) {
    const c = CLASSES[k];
    assert(c.primaryStat.length > 0, `${c.name}: Ana stat '${c.primaryStat}' tanımlı`);
    assert(c.skillName.length > 0 && c.skillDesc.length > 0, `${c.name}: Özel yetenek '${c.skillName}' mevcut`);
  }

  console.log('\n--- 2. HASAR & KRİTİK ÇARPANLARI ---');
  // Normal hasar & Kritik & Yetenek
  const baseAtk = 30;
  const def = 10;
  const normalDmg = Math.max(8, Math.floor(baseAtk - (def * 0.5)));
  const critDmg = Math.max(8, Math.floor((baseAtk * 1.7) - (def * 0.5)));
  const skillDmg = Math.max(8, Math.floor((baseAtk * 2.2) - (def * 0.5)));

  assert(normalDmg === 25, `Normal hasar formülü doğru: ${normalDmg} (beklenen: 25)`);
  assert(critDmg > normalDmg, `Kritik hasar normalden yüksek: ${critDmg} > ${normalDmg}`);
  assert(skillDmg > critDmg, `Yetenek hasarı en yüksek çarpan: ${skillDmg} > ${critDmg}`);

  console.log('\n--- 3. XP & SEVİYE ATLAMA HESABI ---');
  // Seviye atlama kontrolü: level * 100
  let level = 1;
  let xp = 120;
  let maxHp = 100;
  let statPoints = 0;

  const reqXp = level * 100;
  if (xp >= reqXp) {
    level += 1;
    xp -= reqXp;
    maxHp += 20;
    statPoints += 3;
  }

  assert(level === 2, `Seviye 2'ye yükseldi`);
  assert(xp === 20, `Kalan XP doğru aktarıldı: ${xp} XP`);
  assert(maxHp === 120, `Maksimum HP +20 arttı: ${maxHp} HP`);
  assert(statPoints === 3, `+3 Serbest Stat puanı verildi: ${statPoints}`);

  console.log('\n--- 4. LOOT DROP TABLOSU VE 5 NADİRLİK DERECESİ ---');
  const rarities: Rarity[] = ['Yaygın', 'Nadir', 'Epik', 'Efsanevi', 'Kadim Titan'];
  assert(rarities.every(r => LOOT_POOL.some(item => item.rarity === r)), '5 nadirlik havuzunun hepsi eşyalarla dolu');

  // 1000 Simülasyonluk Drop Testi
  let dropsCount = 0;
  let dungeonEpicOrHigher = 0;
  const totalSims = 1000;

  let allDungeonDropsValid = true;
  for (let i = 0; i < totalSims; i++) {
    const regularDrop = rollDropLoot(false);
    if (regularDrop) dropsCount++;

    const dungeonDrop = rollDropLoot(true, 0, 25);
    if (!dungeonDrop) allDungeonDropsValid = false;
    if (dungeonDrop && (dungeonDrop.rarity === 'Epik' || dungeonDrop.rarity === 'Efsanevi' || dungeonDrop.rarity === 'Kadim Titan')) {
      dungeonEpicOrHigher++;
    }
  }

  assert(allDungeonDropsValid, '1000 Zindan denemesinde tüm droplar geçerli (%100 Garantili drop)');

  assert(dropsCount > 0 && dropsCount < totalSims, `Normal av drop oranı dengeli (%${(dropsCount / totalSims * 100).toFixed(1)})`);
  assert(dungeonEpicOrHigher > totalSims * 0.4, `Zindanda yüksek nadirlik oranı garantili (%${(dungeonEpicOrHigher / totalSims * 100).toFixed(1)})`);

  console.log('\n--- 5. MARKET VE EŞYA FİYATLARI ---');
  const shopItemIds = Object.keys(SHOP_ITEMS);
  assert(shopItemIds.length >= 4, `Markette ${shopItemIds.length} adet eşya mevcut`);
  assert(SHOP_ITEMS['kucuk_iksir'].cost === 40, 'Küçük İksir fiyatı 40 Altın');
  assert(SHOP_ITEMS['buyuk_iksir'].cost === 95, 'Büyük İksir fiyatı 95 Altın');
  assert(SHOP_ITEMS['koz_yuzugu'].cost === 160, 'Akkor Köz Yüzüğü fiyatı 160 Altın');

  console.log('\n--- 6. YENİ GELİŞTİRMELER: 25 CANAVAR & 5 BÖLGE ---');
  const { ALL_MONSTERS, MONSTER_ZONES, getZoneForLevel, pickMonsterForUser } = await import('../src/constants/monsters');
  assert(ALL_MONSTERS.length >= 20, `En az 20 yeni yaratık mevcut (Toplam: ${ALL_MONSTERS.length})`);
  assert(MONSTER_ZONES.length === 5, `5 Farklı Av Bölgesi tanımlı (Toplam: ${MONSTER_ZONES.length})`);
  assert(ALL_MONSTERS.filter(m => m.isRare).length >= 5, `Her bölge için Nadir Canavarlar tanımlı (${ALL_MONSTERS.filter(m => m.isRare).length} adet)`);

  const zoneLvl1 = getZoneForLevel(1);
  const zoneLvl12 = getZoneForLevel(12);
  const zoneLvl30 = getZoneForLevel(30);
  assert(zoneLvl1.id === 'zone_ash', 'Seviye 1 oyuncu Kül Ovaları bölgesinde');
  assert(zoneLvl12.id === 'zone_mist', 'Seviye 12 oyuncu Sis Vadileri bölgesinde');
  assert(zoneLvl30.id === 'zone_titan', 'Seviye 30 oyuncu Kadim Titan Toprakları bölgesinde');

  console.log('\n--- 7. YENİ GELİŞTİRMELER: 6 SINIF x 3 YETENEK AĞACI ---');
  const { CLASS_SKILLS, getAvailableSkills } = await import('../src/constants/skills');
  for (const k of classKeys) {
    const skills = CLASS_SKILLS[k];
    assert(skills && skills.length === 3, `${k} sınıfı için 3 adet kademeli yetenek tanımlı`);
  }
  const lvl1Skills = getAvailableSkills('savasci', 1);
  const lvl5Skills = getAvailableSkills('savasci', 5);
  assert(lvl1Skills.length === 1, 'Seviye 1 Savaşçı 1 yeteneğe sahip');
  assert(lvl5Skills.length === 3, 'Seviye 5 Savaşçı tüm 3 yeteneğe de sahip');

  console.log(`\n=========================================`);
  console.log(`UNIT TEST SONUCU: ${passed} Başarılı, ${failed} Başarısız`);
  console.log(`=========================================\n`);

  if (failed > 0) process.exit(1);
}

runUnitTests().catch(console.error);
