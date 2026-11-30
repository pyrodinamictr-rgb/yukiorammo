import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');
if (!fs.existsSync(emojisDir)) {
  fs.mkdirSync(emojisDir, { recursive: true });
}

function createBadgeEmoji(name: string, symbol: string, colorStart: string, colorMid: string, colorEnd: string, borderColor: string) {
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');

  // Arka Dairesel Çerçeve & Radyal Işık
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
  grad.addColorStop(0, colorStart);
  grad.addColorStop(0.65, colorMid);
  grad.addColorStop(1, colorEnd);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();

  // Dış Çerçeve
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 6;
  ctx.stroke();

  // İç İnce Halka
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(64, 64, 50, 0, Math.PI * 2);
  ctx.stroke();

  // Sembol / İkon
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 64, 64);

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(emojisDir, `${name}.png`), buf);
  console.log(`✅ Özel Emoji üretildi: ${name}.png`);
}

export function generateAllEmojis() {
  console.log('🎨 Vaelkrag Özel Emojileri üretiliyor...');

  // 1. Temel Fraksiyon & Ekonomi
  createBadgeEmoji('vael_demir', '🔥', '#ff4500', '#8b0000', '#1a0000', '#ff9800');
  createBadgeEmoji('vael_golge', '🌑', '#af52de', '#4a148c', '#0d001a', '#ce93d8');
  createBadgeEmoji('vael_altin', '🪙', '#fff176', '#fbc02d', '#f57f17', '#fff9c4');
  createBadgeEmoji('vael_aether', '⚡', '#00e5ff', '#0091ea', '#011627', '#80d8ff');

  // 2. Stat Nitelik Emojileri (STR, INT, DEX, VIT)
  createBadgeEmoji('vael_str', '⚔️', '#ff5722', '#d84315', '#3e1100', '#ff8a65'); // Güç
  createBadgeEmoji('vael_int', '🧠', '#3d5afe', '#1565c0', '#001970', '#82b1ff'); // Zeka
  createBadgeEmoji('vael_dex', '🎯', '#00e676', '#00897b', '#00251a', '#69f0ae'); // Çeviklik
  createBadgeEmoji('vael_vit', '❤️', '#ff1744', '#b71c1c', '#3e0000', '#ff8a80'); // Can / Dayanıklılık

  // 3. Sınıf Emojileri
  createBadgeEmoji('vael_savasci', '🪓', '#f44336', '#b71c1c', '#2c0000', '#ff7961'); // Kül Savaşçısı
  createBadgeEmoji('vael_buyucu', '🌋', '#ff9100', '#e65100', '#3e1700', '#ffb74d'); // Lav Büyücüsü
  createBadgeEmoji('vael_paladin', '🛡️', '#ffd600', '#ffab00', '#4a3800', '#ffff52'); // Ocak Muhafızı
  createBadgeEmoji('vael_suikastci', '🗡️', '#ba68c8', '#7b1fa2', '#1b002c', '#e1bee7'); // Sis Suikastçısı
  createBadgeEmoji('vael_warlock', '🔮', '#7c4dff', '#4a148c', '#12002b', '#b388ff'); // Ruh Biçici
  createBadgeEmoji('vael_okcu', '🏹', '#26a69a', '#004d40', '#001a14', '#80cbc4'); // Kuzgun Okçusu

  // 4. Teçhizat & İksir Emojileri
  createBadgeEmoji('vael_iksir', '🧪', '#ff4081', '#c2185b', '#310019', '#ff80ab'); // İksir
  createBadgeEmoji('vael_yuzuk', '💍', '#ffd700', '#f57f17', '#422500', '#fff59d'); // Yüzük
  createBadgeEmoji('vael_tilsim', '📿', '#00bcd4', '#006064', '#001f24', '#80deea'); // Tılsım
}

if (require.main === module) {
  generateAllEmojis();
}
