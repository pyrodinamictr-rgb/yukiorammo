import { generateProfileCard } from '../src/services/canvasService';
import fs from 'fs';
import path from 'path';

async function testProfileCanvas() {
  console.log('🎨 Profil Kartı Canvas Render Testi Başlatılıyor...');

  const mockUsers = [
    {
      id: 'demir_usr_1',
      username: 'Akkor_Savascisi',
      faction: 'demir',
      class: 'savasci',
      level: 4,
      xp: 260,
      hp: 135,
      max_hp: 160,
      gold: 580,
      aether: 4,
      atk: 42,
      def: 24,
      crit: 9.5
    },
    {
      id: 'golge_usr_2',
      username: 'Kuzgun_Suikastcisi',
      faction: 'golge',
      class: 'suikastci',
      level: 5,
      xp: 410,
      hp: 120,
      max_hp: 140,
      gold: 1200,
      aether: 8,
      atk: 48,
      def: 16,
      crit: 22.4
    }
  ];

  const brainDir = 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\5fe2aa3b-7d04-4e5c-8072-0be2be98cfef';
  const avatarPath = path.join(__dirname, '..', 'assets', 'images', 'banner_vaelkrag.png');

  for (const user of mockUsers) {
    const start = performance.now();
    const cardBuffer = await generateProfileCard(user, avatarPath);
    const duration = (performance.now() - start).toFixed(2);

    console.log(`✨ [${user.faction.toUpperCase()}] Kart Üretildi: ${cardBuffer.length} bytes, Süre: ${duration} ms`);

    if (cardBuffer.length < 50000) {
      throw new Error(`Kart boyutu beklenenden küçük: ${cardBuffer.length}`);
    }

    const outPath = path.join(brainDir, `test_profile_${user.faction}.png`);
    fs.writeFileSync(outPath, cardBuffer);
    console.log(`📁 Kaydedildi: ${outPath}`);
  }

  console.log('🎉 Profil Kartı Testi Başarılı!');
}

testProfileCanvas().catch(err => {
  console.error('Test hatası:', err);
  process.exit(1);
});
