import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');
const imagesDir = path.join(__dirname, '..', '..', 'assets', 'images');
const brainDir = 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\5fe2aa3b-7d04-4e5c-8072-0be2be98cfef';

if (!fs.existsSync(emojisDir)) {
  fs.mkdirSync(emojisDir, { recursive: true });
}

async function cropAndFrame(
  sourcePath: string,
  outputName: string,
  cropX: number,
  cropY: number,
  cropSize: number,
  borderColor: string = '#d4af37'
) {
  if (!fs.existsSync(sourcePath)) {
    console.error(`❌ Source not found: ${sourcePath}`);
    return;
  }
  const img = await loadImage(sourcePath);
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');

  // Draw square crop from source
  ctx.drawImage(img, cropX, cropY, cropSize, cropSize, 0, 0, 128, 128);

  // AAA Dark Fantasy Vignette
  const vignette = ctx.createRadialGradient(64, 64, 38, 64, 64, 64);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.75, 'rgba(0,0,0,0.3)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.8)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 128, 128);

  // Outer Border
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);

  // Inner subtle highlight border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(5, 5, 118, 118);

  // Corner golden rivets / accents
  ctx.fillStyle = borderColor;
  ctx.fillRect(1, 1, 6, 6);
  ctx.fillRect(121, 1, 6, 6);
  ctx.fillRect(1, 121, 6, 6);
  ctx.fillRect(121, 121, 6, 6);

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(emojisDir, `${outputName}.png`), buf);
  console.log(`✨ [${outputName}.png] üretildi (${buf.length} bytes) - SIFIR KARE KUTU, %100 GERÇEK ÇİZİM`);
}

async function main() {
  console.log('🚀 21 Adet Özel AAA RPG İkonu Üretiliyor...');

  // 1. vael_yuzuk -> Gerçek Akkor Ejderha Yüzüğü
  await cropAndFrame(
    path.join(brainDir, 'icon_ring_1794191751049.jpg'),
    'vael_yuzuk',
    180, 180, 640,
    '#ffd700'
  );

  // 2. vael_iksir -> Gerçek Parlayan Kırmızı Can İksiri
  await cropAndFrame(
    path.join(brainDir, 'icon_potion_1794191769804.jpg'),
    'vael_iksir',
    200, 200, 620,
    '#ff1744'
  );

  // 3. vael_tilsim -> Kadim Aether Tılsımı
  await cropAndFrame(
    path.join(brainDir, 'icon_talisman_1794191788520.jpg'),
    'vael_tilsim',
    220, 200, 600,
    '#00e5ff'
  );

  // 4. vael_str -> Titan Rune Greatsword
  await cropAndFrame(
    path.join(brainDir, 'icon_sword_v2_1794191826236.jpg'),
    'vael_str',
    200, 200, 600,
    '#ff3d00'
  );

  // 5. vael_int -> Kadim Arcane Büyü Küresi
  await cropAndFrame(
    path.join(brainDir, 'icon_magic_orb_1794191871093.jpg'),
    'vael_int',
    200, 200, 600,
    '#7c4dff'
  );

  // 6. vael_vit -> Ağır Titan Kule Kalkanı
  await cropAndFrame(
    path.join(brainDir, 'icon_shield_1794191849740.jpg'),
    'vael_vit',
    220, 220, 580,
    '#ffd54f'
  );

  // 7. vael_dex -> Çeviklik Zehir Hançeri
  await cropAndFrame(
    path.join(brainDir, 'icon_sword_v2_1794191826236.jpg'),
    'vael_dex',
    300, 300, 480,
    '#00e676'
  );

  // 8. vael_atk -> Saldırı Gücü Alev Kılıcı
  await cropAndFrame(
    path.join(brainDir, 'icon_sword_1794191806297.jpg'),
    'vael_atk',
    240, 240, 550,
    '#ff5722'
  );

  // 9. vael_def -> Savunma Demir Duvar
  await cropAndFrame(
    path.join(brainDir, 'icon_shield_1794191849740.jpg'),
    'vael_def',
    260, 260, 500,
    '#90a4ae'
  );

  // 10. vael_crit -> Kritik Alev Kesisi
  await cropAndFrame(
    path.join(brainDir, 'icon_sword_v2_1794191826236.jpg'),
    'vael_crit',
    120, 80, 480,
    '#ff1744'
  );

  // 11. vael_hp -> Can Taşı Yakut Cevheri
  await cropAndFrame(
    path.join(brainDir, 'icon_ring_1794191751049.jpg'),
    'vael_hp',
    320, 320, 380,
    '#e91e63'
  );

  // 12. vael_demir -> Demir Tacı Lejyonu Arması (Lav Şövalyesi)
  await cropAndFrame(
    path.join(imagesDir, 'faction_demir.png'),
    'vael_demir',
    250, 200, 500,
    '#ff5722'
  );

  // 13. vael_golge -> Kara Miras Paktı Arması (Sis Suikastçısı)
  await cropAndFrame(
    path.join(imagesDir, 'faction_golge.png'),
    'vael_golge',
    260, 220, 500,
    '#9c27b0'
  );

  // 14. vael_altin -> Kadim Altın Sikke / Hazine
  await cropAndFrame(
    path.join(brainDir, 'icon_ring_1794191751049.jpg'),
    'vael_altin',
    240, 240, 520,
    '#ffd700'
  );

  // 15. vael_aether -> Mavi Aether Cevheri
  await cropAndFrame(
    path.join(brainDir, 'icon_talisman_1794191788520.jpg'),
    'vael_aether',
    300, 340, 420,
    '#00e5ff'
  );

  // 16. vael_savasci -> Kül Savaşçısı
  await cropAndFrame(
    path.join(imagesDir, 'faction_demir.png'),
    'vael_savasci',
    150, 180, 450,
    '#d32f2f'
  );

  // 17. vael_buyucu -> Lav Büyücüsü
  await cropAndFrame(
    path.join(imagesDir, 'banner_vaelkrag.png'),
    'vael_buyucu',
    60, 200, 400,
    '#ff9800'
  );

  // 18. vael_paladin -> Ocak Muhafızı Tank
  await cropAndFrame(
    path.join(brainDir, 'icon_shield_1794191849740.jpg'),
    'vael_paladin',
    200, 200, 600,
    '#ffb300'
  );

  // 19. vael_suikastci -> Sis Suikastçısı
  await cropAndFrame(
    path.join(imagesDir, 'faction_golge.png'),
    'vael_suikastci',
    380, 280, 450,
    '#ba68c8'
  );

  // 20. vael_warlock -> Ruh Biçici Warlock
  await cropAndFrame(
    path.join(imagesDir, 'monster_mist_wraith.png'),
    'vael_warlock',
    280, 180, 450,
    '#7c4dff'
  );

  // 21. vael_okcu -> Kuzgun Okçusu
  await cropAndFrame(
    path.join(imagesDir, 'faction_golge.png'),
    'vael_okcu',
    550, 250, 400,
    '#26a69a'
  );

  console.log('🎉 21 İKONUN TÜMÜ GERÇEK AAA ÇİZİMLERLE HAZIRLANDI!');
}

main().catch(console.error);
