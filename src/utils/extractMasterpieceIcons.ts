import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');
const imagesDir = path.join(__dirname, '..', '..', 'assets', 'images');
const brainDir = 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\5fe2aa3b-7d04-4e5c-8072-0be2be98cfef';

async function cropAndFrame(
  sourcePath: string, 
  outputName: string, 
  cropX: number, 
  cropY: number, 
  cropSize: number,
  borderColor: string = '#d4af37'
) {
  const img = await loadImage(sourcePath);
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');

  // Kaynaktan 1:1 kare kırpıp 128x128'e basıyoruz
  ctx.drawImage(img, cropX, cropY, cropSize, cropSize, 0, 0, 128, 128);

  // AAA Diablo/WoW tarzı koyu metal çerçeve ve vinyet
  const vignette = ctx.createRadialGradient(64, 64, 40, 64, 64, 64);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.85, 'rgba(0,0,0,0.4)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.85)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 128, 128);

  // Dış Çerçeve
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);

  // İç ince çerçeve
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(5, 5, 118, 118);

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(emojisDir, `${outputName}.png`), buf);
  console.log(`🖼️ AAA İkon Üretildi: ${outputName}.png`);
}

async function buildAllMasterpieces() {
  console.log('🎨 Var olan AAA çizimlerden gerçek, detaylı ikonlar kırpılıyor...');

  // 1. vael_demir: Demir Tacı şövalyesinin lav kalpli kaskı ve alevi
  await cropAndFrame(
    path.join(imagesDir, 'faction_demir.png'),
    'vael_demir',
    250, 200, 500,
    '#ff5722'
  );

  // 2. vael_golge: Kara Miras suikastçısının parlayan mor gözleri ve kuzgun sisleri
  await cropAndFrame(
    path.join(imagesDir, 'faction_golge.png'),
    'vael_golge',
    260, 220, 500,
    '#9c27b0'
  );

  // 3. vael_savasci: Berserker Şövalyesi
  await cropAndFrame(
    path.join(imagesDir, 'faction_demir.png'),
    'vael_savasci',
    150, 180, 450,
    '#d32f2f'
  );

  // 4. vael_suikastci: Sis Suikastçısı Obsidyen Bıçaklar
  await cropAndFrame(
    path.join(imagesDir, 'faction_golge.png'),
    'vael_suikastci',
    380, 280, 450,
    '#ba68c8'
  );

  // 5. vael_buyucu: Akkor Lav Kalbi / Kıyamet Alevi
  await cropAndFrame(
    path.join(imagesDir, 'banner_vaelkrag.png'),
    'vael_buyucu',
    60, 200, 400,
    '#ff9800'
  );

  // 6. vael_warlock: Ruh Biçici Mor Sis ve Göz
  await cropAndFrame(
    path.join(imagesDir, 'monster_mist_wraith.png'),
    'vael_warlock',
    280, 180, 450,
    '#7c4dff'
  );

  // 7. vael_okcu: Sis Kanyonu Avcısı
  await cropAndFrame(
    path.join(imagesDir, 'faction_golge.png'),
    'vael_okcu',
    550, 250, 400,
    '#26a69a'
  );

  // 8. vael_paladin: Titan Zırhı ve Rünik Kalkan Detayı
  await cropAndFrame(
    path.join(brainDir, 'icon_shield_1794191849740.jpg'),
    'vael_paladin',
    200, 200, 600,
    '#ffd54f'
  );

  // 9. vael_hp: Parlayan Yakut Can Taşı
  await cropAndFrame(
    path.join(brainDir, 'icon_ring_1794191751049.jpg'),
    'vael_hp',
    320, 320, 380,
    '#ff1744'
  );

  // 10. vael_altin: Altın Sikke ve İşleme
  await cropAndFrame(
    path.join(brainDir, 'icon_ring_1794191751049.jpg'),
    'vael_altin',
    220, 220, 580,
    '#ffd700'
  );

  // 11. vael_aether: Parlayan İlahi Mavi Aether Cevheri
  await cropAndFrame(
    path.join(brainDir, 'icon_talisman_1794191788520.jpg'),
    'vael_aether',
    300, 340, 420,
    '#00e5ff'
  );

  // 12. vael_dex: Keskin Zehirli Kılıç / Çeviklik
  await cropAndFrame(
    path.join(brainDir, 'icon_sword_v2_1794191826236.jpg'),
    'vael_dex',
    250, 250, 500,
    '#00e676'
  );

  // 13. vael_crit: Alevli Kritik Kılıç Ucu
  await cropAndFrame(
    path.join(brainDir, 'icon_sword_v2_1794191826236.jpg'),
    'vael_crit',
    100, 50, 500,
    '#ff1744'
  );

  console.log('🎉 TÜM 13 İKON MASTERPIECE OLARAK ÜRETİLDİ!');
}

buildAllMasterpieces().catch(console.error);
