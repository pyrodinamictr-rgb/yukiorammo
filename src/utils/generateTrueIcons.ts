import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');

function createBaseCanvas() {
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');

  // Koyu RPG çerçeve zemin
  const bgGrad = ctx.createRadialGradient(64, 64, 20, 64, 64, 60);
  bgGrad.addColorStop(0, '#1c1b22');
  bgGrad.addColorStop(0.8, '#100e14');
  bgGrad.addColorStop(1, '#050406');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();

  return { canvas, ctx };
}

// 1. Kül Altını Sikkesi (Gerçek Vektörel Altın Para)
export function drawAltin() {
  const { canvas, ctx } = createBaseCanvas();

  // Dış Halka (Altın Çerçeve)
  const goldGrad = ctx.createLinearGradient(20, 20, 108, 108);
  goldGrad.addColorStop(0, '#fff59d');
  goldGrad.addColorStop(0.3, '#fbc02d');
  goldGrad.addColorStop(0.7, '#f57f17');
  goldGrad.addColorStop(1, '#ff6f00');

  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.arc(64, 64, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fff9c4';
  ctx.lineWidth = 4;
  ctx.stroke();

  // İç Halka
  ctx.strokeStyle = '#b78103';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(64, 64, 36, 0, Math.PI * 2);
  ctx.stroke();

  // Ortadaki Rünik Yıldız / Kare
  ctx.fillStyle = '#ffecb3';
  ctx.beginPath();
  ctx.moveTo(64, 40);
  ctx.lineTo(76, 64);
  ctx.lineTo(64, 88);
  ctx.lineTo(52, 64);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#e65100';
  ctx.lineWidth = 2;
  ctx.stroke();

  fs.writeFileSync(path.join(emojisDir, 'vael_altin.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_altin.png');
}

// 2. İlahi Aether Kristali
export function drawAether() {
  const { canvas, ctx } = createBaseCanvas();

  // Kristal Parıltısı
  const glow = ctx.createRadialGradient(64, 64, 10, 64, 64, 50);
  glow.addColorStop(0, 'rgba(0, 229, 255, 0.5)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(64, 64, 50, 0, Math.PI * 2);
  ctx.fill();

  // Kristal Gövdesi
  ctx.fillStyle = '#00e5ff';
  ctx.beginPath();
  ctx.moveTo(64, 22);
  ctx.lineTo(84, 50);
  ctx.lineTo(64, 106);
  ctx.lineTo(44, 50);
  ctx.closePath();
  ctx.fill();

  // Faset / Işık Kırılması
  ctx.fillStyle = '#80d8ff';
  ctx.beginPath();
  ctx.moveTo(64, 22);
  ctx.lineTo(64, 106);
  ctx.lineTo(44, 50);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  fs.writeFileSync(path.join(emojisDir, 'vael_aether.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_aether.png');
}

// 3. Demir Tacı (Lav Alevli Taç)
export function drawDemir() {
  const { canvas, ctx } = createBaseCanvas();

  // Alev Pırıltısı
  const glow = ctx.createRadialGradient(64, 64, 15, 64, 64, 55);
  glow.addColorStop(0, 'rgba(255, 69, 0, 0.6)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);

  // Taç Gövdesi
  ctx.fillStyle = '#ff3d00';
  ctx.beginPath();
  ctx.moveTo(34, 84);
  ctx.lineTo(34, 46); // Sol uç
  ctx.lineTo(48, 62);
  ctx.lineTo(64, 32); // Orta tepe
  ctx.lineTo(80, 62);
  ctx.lineTo(94, 46); // Sağ uç
  ctx.lineTo(94, 84);
  ctx.closePath();
  ctx.fill();

  // Taç Altın Tabanı
  ctx.fillStyle = '#ffab00';
  ctx.fillRect(34, 80, 60, 10);

  ctx.strokeStyle = '#ffe57f';
  ctx.lineWidth = 3;
  ctx.stroke();

  fs.writeFileSync(path.join(emojisDir, 'vael_demir.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_demir.png');
}

// 4. Kara Miras (Mor Sis Hilali)
export function drawGolge() {
  const { canvas, ctx } = createBaseCanvas();

  // Mor Sis
  const glow = ctx.createRadialGradient(64, 64, 15, 64, 64, 55);
  glow.addColorStop(0, 'rgba(175, 82, 222, 0.6)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);

  // Hilal Ay
  ctx.fillStyle = '#d500f9';
  ctx.beginPath();
  ctx.arc(64, 64, 40, 0.3 * Math.PI, 1.7 * Math.PI, false);
  ctx.arc(76, 64, 34, 1.6 * Math.PI, 0.4 * Math.PI, true);
  ctx.closePath();
  ctx.fill();

  // Göz Bebeği
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(52, 64, 6, 0, Math.PI * 2);
  ctx.fill();

  fs.writeFileSync(path.join(emojisDir, 'vael_golge.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_golge.png');
}

// 5. Zehirli Hançer (DEX)
export function drawDex() {
  const { canvas, ctx } = createBaseCanvas();

  // Zümrüt Yeşili Zehir Parıltısı
  const glow = ctx.createRadialGradient(64, 64, 15, 64, 64, 55);
  glow.addColorStop(0, 'rgba(0, 230, 118, 0.5)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);

  // Hançer Bıçağı
  ctx.fillStyle = '#69f0ae';
  ctx.beginPath();
  ctx.moveTo(36, 92);
  ctx.lineTo(82, 46);
  ctx.lineTo(96, 32); // Uç
  ctx.lineTo(82, 38);
  ctx.lineTo(54, 66);
  ctx.closePath();
  ctx.fill();

  // Kabza
  ctx.strokeStyle = '#b9f6ca';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, 94);
  ctx.lineTo(24, 104);
  ctx.stroke();

  fs.writeFileSync(path.join(emojisDir, 'vael_dex.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_dex.png');
}

// 6. Kritik Darbe (CRIT - Pençe İzi)
export function drawCrit() {
  const { canvas, ctx } = createBaseCanvas();

  ctx.strokeStyle = '#ff1744';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';

  // 3 Kanlı Pençe İzi
  ctx.beginPath();
  ctx.moveTo(32, 36);
  ctx.lineTo(60, 96);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(52, 30);
  ctx.lineTo(76, 100);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(72, 34);
  ctx.lineTo(94, 92);
  ctx.stroke();

  fs.writeFileSync(path.join(emojisDir, 'vael_crit.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_crit.png');
}

// 7. Yakut Can Taşı (HP)
export function drawHp() {
  const { canvas, ctx } = createBaseCanvas();

  const glow = ctx.createRadialGradient(64, 64, 15, 64, 64, 55);
  glow.addColorStop(0, 'rgba(255, 23, 68, 0.6)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);

  // Yakut Kalp / Elmas
  ctx.fillStyle = '#ff1744';
  ctx.beginPath();
  ctx.moveTo(64, 30);
  ctx.lineTo(92, 54);
  ctx.lineTo(64, 98);
  ctx.lineTo(36, 54);
  ctx.closePath();
  ctx.fill();

  // Işık Faseti
  ctx.fillStyle = '#ff8a80';
  ctx.beginPath();
  ctx.moveTo(64, 30);
  ctx.lineTo(64, 98);
  ctx.lineTo(36, 54);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ffebee';
  ctx.lineWidth = 3;
  ctx.stroke();

  fs.writeFileSync(path.join(emojisDir, 'vael_hp.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_hp.png');
}

// 8. Sınıf Simgeleri: Savaşçı Baltası
export function drawSavasci() {
  const { canvas, ctx } = createBaseCanvas();

  // Sap
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(34, 94);
  ctx.lineTo(94, 34);
  ctx.stroke();

  // Balta Ucu
  ctx.fillStyle = '#d32f2f';
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.arc(80, 48, 24, 0.5 * Math.PI, 1.8 * Math.PI, false);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ff8a80';
  ctx.lineWidth = 3;
  ctx.stroke();

  fs.writeFileSync(path.join(emojisDir, 'vael_savasci.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_savasci.png');
}

// 9. Büyücü Alev Dalgası
export function drawBuyucu() {
  const { canvas, ctx } = createBaseCanvas();

  // Alev sarmalı
  const flame = ctx.createRadialGradient(64, 70, 10, 64, 70, 45);
  flame.addColorStop(0, '#ffff00');
  flame.addColorStop(0.5, '#ff6d00');
  flame.addColorStop(1, '#d50000');
  ctx.fillStyle = flame;

  ctx.beginPath();
  ctx.moveTo(64, 25);
  ctx.bezierCurveTo(85, 45, 95, 75, 75, 95);
  ctx.bezierCurveTo(55, 105, 35, 85, 45, 65);
  ctx.bezierCurveTo(35, 65, 45, 45, 64, 25);
  ctx.fill();

  fs.writeFileSync(path.join(emojisDir, 'vael_buyucu.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_buyucu.png');
}

// 10. Paladin Haçlı Kalkanı
export function drawPaladin() {
  const { canvas, ctx } = createBaseCanvas();

  // Kalkan
  ctx.fillStyle = '#ffd600';
  ctx.beginPath();
  ctx.moveTo(36, 36);
  ctx.lineTo(92, 36);
  ctx.lineTo(92, 70);
  ctx.bezierCurveTo(92, 95, 64, 105, 64, 105);
  ctx.bezierCurveTo(64, 105, 36, 95, 36, 70);
  ctx.closePath();
  ctx.fill();

  // Kırmızı Haç
  ctx.fillStyle = '#d50000';
  ctx.fillRect(58, 42, 12, 50);
  ctx.fillRect(44, 54, 40, 12);

  fs.writeFileSync(path.join(emojisDir, 'vael_paladin.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_paladin.png');
}

// 11. Suikastçı Çift Bıçak
export function drawSuikastci() {
  const { canvas, ctx } = createBaseCanvas();

  ctx.strokeStyle = '#ce93d8';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';

  // Çapraz Bıçaklar
  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(96, 96);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(96, 32);
  ctx.lineTo(32, 96);
  ctx.stroke();

  // Parlama
  ctx.fillStyle = '#ea80fc';
  ctx.beginPath();
  ctx.arc(64, 64, 12, 0, Math.PI * 2);
  ctx.fill();

  fs.writeFileSync(path.join(emojisDir, 'vael_suikastci.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_suikastci.png');
}

// 12. Ruh Biçici (Warlock Kuru Kafa)
export function drawWarlock() {
  const { canvas, ctx } = createBaseCanvas();

  // Kuru kafa kubbesi
  ctx.fillStyle = '#ede7f6';
  ctx.beginPath();
  ctx.arc(64, 52, 30, 0, Math.PI * 2);
  ctx.fill();

  // Çene
  ctx.fillRect(52, 70, 24, 18);

  // Mor Göz Çukurları
  ctx.fillStyle = '#4a148c';
  ctx.beginPath();
  ctx.arc(52, 54, 8, 0, Math.PI * 2);
  ctx.arc(76, 54, 8, 0, Math.PI * 2);
  ctx.fill();

  // Burun
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(60, 72);
  ctx.lineTo(68, 72);
  ctx.closePath();
  ctx.fill();

  fs.writeFileSync(path.join(emojisDir, 'vael_warlock.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_warlock.png');
}

// 13. Okçu Yayı
export function drawOkcu() {
  const { canvas, ctx } = createBaseCanvas();

  // Yay Eğrisi
  ctx.strokeStyle = '#00bfa5';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(48, 64, 40, 1.5 * Math.PI, 0.5 * Math.PI, false);
  ctx.stroke();

  // Kiriş
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 24);
  ctx.lineTo(48, 104);
  ctx.stroke();

  // Ok
  ctx.strokeStyle = '#ffeb3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, 64);
  ctx.lineTo(96, 64);
  ctx.stroke();

  // Ok Ucu
  ctx.fillStyle = '#ff5722';
  ctx.beginPath();
  ctx.moveTo(96, 58);
  ctx.lineTo(106, 64);
  ctx.lineTo(96, 70);
  ctx.closePath();
  ctx.fill();

  fs.writeFileSync(path.join(emojisDir, 'vael_okcu.png'), canvas.toBuffer('image/png'));
  console.log('✅ Çizildi: vael_okcu.png');
}

export function drawAll() {
  drawAltin();
  drawAether();
  drawDemir();
  drawGolge();
  drawDex();
  drawCrit();
  drawHp();
  drawSavasci();
  drawBuyucu();
  drawPaladin();
  drawSuikastci();
  drawWarlock();
  drawOkcu();
}

if (require.main === module) {
  drawAll();
}
