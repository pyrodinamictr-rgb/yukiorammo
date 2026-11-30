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
  if (!fs.existsSync(sourcePath)) {
    console.error(`❌ Source not found: ${sourcePath}`);
    return;
  }
  const img = await loadImage(sourcePath);
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');

  // Draw 1:1 square crop from high-res master art
  ctx.drawImage(img, cropX, cropY, cropSize, cropSize, 0, 0, 128, 128);

  // Dark Fantasy Vignette matching existing emojis
  const vignette = ctx.createRadialGradient(64, 64, 38, 64, 64, 64);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.75, 'rgba(0,0,0,0.3)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.82)');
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
  console.log(`✨ [${outputName}.png] üretildi (${buf.length} bytes) - %100 UYUMLU DETAYLI ÇİZİM`);
}

async function buildNewSystemIcons() {
  console.log('🚀 Yeni Sistemler İçin Özel AAA RPG Emojileri Üretiliyor...');

  // 1. vael_zindan -> Kadim Zindan Girişi ve Mührü
  await cropAndFrame(
    path.join(imagesDir, 'banner_vaelkrag.png'),
    'vael_zindan',
    350, 480, 450,
    '#b71c1c'
  );

  // 2. vael_boss -> Titan Lahiti Muhafızı Boss Kaskı ve Alevi
  await cropAndFrame(
    path.join(imagesDir, 'faction_demir.png'),
    'vael_boss',
    220, 160, 520,
    '#d50000'
  );

  // 3. vael_gorev -> Rünik Kadim Görev Parşömeni
  await cropAndFrame(
    path.join(brainDir, 'icon_talisman_1794191788520.jpg'),
    'vael_gorev',
    180, 140, 550,
    '#fbc02d'
  );

  // 4. vael_basarim -> Altın Zafer Kupası / Nişanı
  await cropAndFrame(
    path.join(brainDir, 'icon_ring_1794191751049.jpg'),
    'vael_basarim',
    260, 260, 480,
    '#ffd700'
  );

  // 5. vael_demirci -> Akkor Demirci Ocağı & Örs
  await cropAndFrame(
    path.join(imagesDir, 'faction_demir.png'),
    'vael_demirci',
    420, 400, 450,
    '#ff6f00'
  );

  // 6. vael_dinlen -> Kamp Ateşi Közleri
  await cropAndFrame(
    path.join(imagesDir, 'banner_vaelkrag.png'),
    'vael_dinlen',
    50, 320, 350,
    '#ff9100'
  );

  // 7. vael_kurt -> Kül Sırtlı Yaban Kurdu
  await cropAndFrame(
    path.join(imagesDir, 'monster_ash_wolf.png'),
    'vael_kurt',
    240, 180, 520,
    '#d32f2f'
  );

  // 8. vael_hortlak -> Sis Hortlağı
  await cropAndFrame(
    path.join(imagesDir, 'monster_mist_wraith.png'),
    'vael_hortlak',
    260, 150, 500,
    '#9c27b0'
  );

  // 9. vael_market -> Kara Borsa Hazinesi
  await cropAndFrame(
    path.join(brainDir, 'icon_ring_1794191751049.jpg'),
    'vael_market',
    150, 150, 700,
    '#ffa000'
  );

  // 10. vael_envanter -> Büyülü Savaşçı Teçhizatı / Çanta
  await cropAndFrame(
    path.join(brainDir, 'icon_shield_1794191849740.jpg'),
    'vael_envanter',
    180, 180, 620,
    '#78909c'
  );

  // 11. vael_duello -> Kan Arenası Çapraz Bıçaklar
  await cropAndFrame(
    path.join(imagesDir, 'arena_duel.png'),
    'vael_duello',
    280, 240, 480,
    '#c2185b'
  );

  // 12. vael_zafer -> Zafer Tacı / Şampiyonluk
  await cropAndFrame(
    path.join(brainDir, 'icon_talisman_1794191788520.jpg'),
    'vael_zafer',
    250, 250, 500,
    '#ffd700'
  );

  // 13. vael_seviye -> İlahi Seviye Yıldızı / Rün
  await cropAndFrame(
    path.join(brainDir, 'icon_magic_orb_1794191871093.jpg'),
    'vael_seviye',
    250, 250, 500,
    '#00e5ff'
  );

  console.log('🎉 TÜM 13 YENİ SİSTEM EMOJİSİ HAZIRLANDI!');
}

buildNewSystemIcons().catch(console.error);
