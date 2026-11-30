import { createCanvas, CanvasRenderingContext2D } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');
if (!fs.existsSync(emojisDir)) {
  fs.mkdirSync(emojisDir, { recursive: true });
}

function createBaseIconCanvas(borderColor: string = '#d4af37', bgDark: string = '#0d0d0f') {
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');

  // 1. Zemin
  ctx.fillStyle = bgDark;
  ctx.fillRect(0, 0, 128, 128);

  // 2. Radyal Vignette
  const vignette = ctx.createRadialGradient(64, 64, 30, 64, 64, 64);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.7, 'rgba(0,0,0,0.4)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.95)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 128, 128);

  // 3. Dış Çerçeve
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);

  // 4. İç Çerçeve
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(5, 5, 118, 118);

  // 5. Köşe Perçinleri
  ctx.fillStyle = borderColor;
  ctx.fillRect(1, 1, 6, 6);
  ctx.fillRect(121, 1, 6, 6);
  ctx.fillRect(1, 121, 6, 6);
  ctx.fillRect(121, 121, 6, 6);

  return { canvas, ctx };
}

// 1. vael_yenile -> Rünik Yenileme Döngüsü (Cyan/Gold Vortex)
function drawYenile() {
  const { canvas, ctx } = createBaseIconCanvas('#00e5ff', '#041218');
  ctx.shadowColor = '#00e5ff';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.arc(64, 64, 36, Math.PI * 0.2, Math.PI * 1.7);
  ctx.stroke();

  // Ok ucu
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(88, 30);
  ctx.lineTo(104, 46);
  ctx.lineTo(76, 50);
  ctx.closePath();
  ctx.fill();

  // Merkez parıltı
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 10, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 2. vael_zaaf -> Çatlak Zırh & Yıldırım Darbesi (Kritik Zaaf)
function drawZaaf() {
  const { canvas, ctx } = createBaseIconCanvas('#ff1744', '#1a0408');
  ctx.shadowColor = '#ff5252';
  ctx.shadowBlur = 12;

  // Kalkan silüeti
  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.moveTo(64, 20);
  ctx.lineTo(96, 36);
  ctx.lineTo(84, 88);
  ctx.lineTo(64, 108);
  ctx.lineTo(44, 88);
  ctx.lineTo(32, 36);
  ctx.closePath();
  ctx.fill();

  // Çatlak & Yıldırım
  ctx.strokeStyle = '#ffeb3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(58, 50);
  ctx.lineTo(72, 60);
  ctx.lineTo(54, 96);
  ctx.stroke();

  // Kırmızı kırık parçaları
  ctx.strokeStyle = '#ff1744';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 55);
  ctx.lineTo(85, 75);
  ctx.moveTo(58, 50);
  ctx.lineTo(38, 65);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 3. vael_materyal -> Zanaat Cevheri & Demirci Örsü
function drawMateryal() {
  const { canvas, ctx } = createBaseIconCanvas('#ff9800', '#1a0e03');
  ctx.shadowColor = '#ffa726';
  ctx.shadowBlur = 10;

  // Örs gövdesi
  ctx.fillStyle = '#455a64';
  ctx.beginPath();
  ctx.moveTo(34, 48);
  ctx.lineTo(94, 48);
  ctx.lineTo(84, 70);
  ctx.lineTo(88, 92);
  ctx.lineTo(40, 92);
  ctx.lineTo(44, 70);
  ctx.closePath();
  ctx.fill();

  // Parlayan Akkor Kül Külçesi
  ctx.fillStyle = '#ff5722';
  ctx.beginPath();
  ctx.moveTo(50, 36);
  ctx.lineTo(78, 36);
  ctx.lineTo(72, 48);
  ctx.lineTo(56, 48);
  ctx.closePath();
  ctx.fill();

  // Çekiç
  ctx.strokeStyle = '#cfd8dc';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(75, 25);
  ctx.lineTo(95, 45);
  ctx.stroke();

  ctx.fillStyle = '#eceff1';
  ctx.fillRect(85, 20, 24, 14);

  return canvas.toBuffer('image/png');
}

// 4. vael_harita -> Antik Pusula ve Bölge Haritası
function drawHarita() {
  const { canvas, ctx } = createBaseIconCanvas('#8d6e63', '#160d08');
  ctx.shadowColor = '#ffb74d';
  ctx.shadowBlur = 8;

  // Parşömen arkalığı
  ctx.fillStyle = '#d7ccc8';
  ctx.fillRect(28, 28, 72, 72);
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 72, 72);

  // Pusula yıldızı
  ctx.fillStyle = '#d84315';
  ctx.beginPath();
  ctx.moveTo(64, 36);
  ctx.lineTo(72, 64);
  ctx.lineTo(64, 60);
  ctx.lineTo(56, 64);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.moveTo(64, 92);
  ctx.lineTo(72, 64);
  ctx.lineTo(64, 68);
  ctx.lineTo(56, 64);
  ctx.closePath();
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 5. vael_onay -> Yeşil Rünik Onay Mührü
function drawOnay() {
  const { canvas, ctx } = createBaseIconCanvas('#4caf50', '#051808');
  ctx.shadowColor = '#66bb6a';
  ctx.shadowBlur = 14;

  ctx.fillStyle = '#1b5e20';
  ctx.beginPath();
  ctx.arc(64, 64, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#a5d6a7';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(42, 64);
  ctx.lineTo(58, 80);
  ctx.lineTo(88, 48);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 6. vael_reddet -> Kan Kırmızısı Çarpı & İptal Mührü
function drawReddet() {
  const { canvas, ctx } = createBaseIconCanvas('#d50000', '#1c0303');
  ctx.shadowColor = '#ff1744';
  ctx.shadowBlur = 14;

  ctx.fillStyle = '#5f0909';
  ctx.beginPath();
  ctx.arc(64, 64, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ff8a80';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(44, 44);
  ctx.lineTo(84, 84);
  ctx.moveTo(84, 44);
  ctx.lineTo(44, 84);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 7. vael_miniboss -> Boynuzlu İblis Kafatası & Mini Boss
function drawMiniBoss() {
  const { canvas, ctx } = createBaseIconCanvas('#ab47bc', '#18041c');
  ctx.shadowColor = '#ce93d8';
  ctx.shadowBlur = 12;

  // Boynuzlar
  ctx.fillStyle = '#8e24aa';
  ctx.beginPath();
  ctx.moveTo(40, 50);
  ctx.quadraticCurveTo(20, 20, 30, 15);
  ctx.quadraticCurveTo(45, 25, 48, 45);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(88, 50);
  ctx.quadraticCurveTo(108, 20, 98, 15);
  ctx.quadraticCurveTo(83, 25, 80, 45);
  ctx.fill();

  // Kafatası
  ctx.fillStyle = '#f3e5f5';
  ctx.beginPath();
  ctx.arc(64, 58, 28, 0, Math.PI * 2);
  ctx.fill();

  // Çene
  ctx.fillRect(52, 76, 24, 20);

  // Gözler (Parlayan Kırmızı Köz)
  ctx.fillStyle = '#ff1744';
  ctx.beginPath();
  ctx.arc(54, 56, 6, 0, Math.PI * 2);
  ctx.arc(74, 56, 6, 0, Math.PI * 2);
  ctx.fill();

  // Dişler
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 82, 20, 10);

  return canvas.toBuffer('image/png');
}

// 8. vael_raid -> Çapraz Çift Savaş Baltası (Co-Op Raid)
function drawRaid() {
  const { canvas, ctx } = createBaseIconCanvas('#00bcd4', '#04161a');
  ctx.shadowColor = '#26c6da';
  ctx.shadowBlur = 10;

  // Balta sapları
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(25, 25);
  ctx.lineTo(103, 103);
  ctx.moveTo(103, 25);
  ctx.lineTo(25, 103);
  ctx.stroke();

  // Balta bıçakları
  ctx.fillStyle = '#80deea';
  ctx.beginPath();
  ctx.arc(36, 36, 16, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(92, 36, 16, Math.PI * 1.5, Math.PI * 0.5);
  ctx.fill();

  // Merkez amblem
  ctx.fillStyle = '#006064';
  ctx.beginPath();
  ctx.arc(64, 64, 12, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 9. vael_sepet -> Altın Kesesi & Ticaret
function drawSepet() {
  const { canvas, ctx } = createBaseIconCanvas('#ffb300', '#181203');
  ctx.shadowColor = '#ffd54f';
  ctx.shadowBlur = 10;

  // Kese gövdesi
  ctx.fillStyle = '#6d4c41';
  ctx.beginPath();
  ctx.arc(64, 75, 30, 0, Math.PI * 2);
  ctx.fill();

  // Kese ağzı
  ctx.fillRect(52, 40, 24, 14);

  // İp
  ctx.fillStyle = '#ffd54f';
  ctx.fillRect(48, 48, 32, 5);

  // Altın sikke sembolü
  ctx.fillStyle = '#ffc107';
  ctx.beginPath();
  ctx.arc(64, 76, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff6f00';
  ctx.font = 'bold 16px Arial';
  ctx.fillText('$', 60, 82);

  return canvas.toBuffer('image/png');
}

// 10. vael_kusan -> Ekipman Kuşanma (Zırhlı Eldiven)
function drawKusan() {
  const { canvas, ctx } = createBaseIconCanvas('#78909c', '#091014');
  ctx.shadowColor = '#b0bec5';
  ctx.shadowBlur = 10;

  // Eldiven plakaları
  ctx.fillStyle = '#546e7a';
  ctx.fillRect(44, 30, 40, 22);
  ctx.fillRect(42, 55, 44, 24);
  ctx.fillRect(46, 82, 36, 22);

  // Parlama rünleri
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(60, 62, 8, 10);

  return canvas.toBuffer('image/png');
}

// 11. vael_hurda -> Hurda Eritme Potası & Sikke
function drawHurda() {
  const { canvas, ctx } = createBaseIconCanvas('#ff7043', '#160905');
  ctx.shadowColor = '#ff8a65';
  ctx.shadowBlur = 10;

  // Pota
  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.arc(64, 70, 32, 0, Math.PI);
  ctx.fill();

  // Erimiş altın
  ctx.fillStyle = '#ffab00';
  ctx.fillRect(36, 60, 56, 12);

  // Kıvılcımlar
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  ctx.arc(50, 45, 4, 0, Math.PI * 2);
  ctx.arc(68, 38, 5, 0, Math.PI * 2);
  ctx.arc(80, 48, 4, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 12. vael_pasif -> Hiçlik Gözü & Pasif Yetenek
function drawPasif() {
  const { canvas, ctx } = createBaseIconCanvas('#7c4dff', '#0d051a');
  ctx.shadowColor = '#b388ff';
  ctx.shadowBlur = 12;

  // Göz hatları
  ctx.fillStyle = '#311b92';
  ctx.beginPath();
  ctx.moveTo(25, 64);
  ctx.quadraticCurveTo(64, 25, 103, 64);
  ctx.quadraticCurveTo(64, 103, 25, 64);
  ctx.fill();

  // İris
  ctx.fillStyle = '#7c4dff';
  ctx.beginPath();
  ctx.arc(64, 64, 18, 0, Math.PI * 2);
  ctx.fill();

  // Bebek & Parlama
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 8, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 13. vael_set -> 4 Parçalı Ekipman Seti Bağı
function drawSet() {
  const { canvas, ctx } = createBaseIconCanvas('#ffd700', '#1a1403');
  ctx.shadowColor = '#ffe082';
  ctx.shadowBlur = 12;

  // 4 Bağlantılı Mücevher
  const positions = [
    { x: 42, y: 42 },
    { x: 86, y: 42 },
    { x: 86, y: 86 },
    { x: 42, y: 86 }
  ];

  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(42, 42);
  ctx.lineTo(86, 42);
  ctx.lineTo(86, 86);
  ctx.lineTo(42, 86);
  ctx.closePath();
  ctx.stroke();

  positions.forEach(p => {
    ctx.fillStyle = '#ff9800';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x - 3, p.y - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  return canvas.toBuffer('image/png');
}

// 14. vael_madalya -> PvP Şeref Madalyası
function drawMadalya() {
  const { canvas, ctx } = createBaseIconCanvas('#e040fb', '#18041a');
  ctx.shadowColor = '#ea80fc';
  ctx.shadowBlur = 12;

  // Şerit
  ctx.fillStyle = '#c51162';
  ctx.beginPath();
  ctx.moveTo(46, 20);
  ctx.lineTo(64, 50);
  ctx.lineTo(82, 20);
  ctx.fill();

  // Madalya gövdesi
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(64, 76, 26, 0, Math.PI * 2);
  ctx.fill();

  // İç kabartma yıldız
  ctx.fillStyle = '#ff6f00';
  ctx.beginPath();
  ctx.arc(64, 76, 16, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 15. vael_parşomen -> Mühürlü Görev Fermanı
function drawParsomen() {
  const { canvas, ctx } = createBaseIconCanvas('#d7ccc8', '#140c06');
  ctx.shadowColor = '#ffb74d';
  ctx.shadowBlur = 10;

  // Rulo
  ctx.fillStyle = '#efebe9';
  ctx.fillRect(32, 25, 64, 78);
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 25, 64, 78);

  // Kırmızı balmumu mühür
  ctx.fillStyle = '#d50000';
  ctx.beginPath();
  ctx.arc(64, 64, 14, 0, Math.PI * 2);
  ctx.fill();

  // Mühür kurdeleleri
  ctx.fillStyle = '#b71c1c';
  ctx.fillRect(60, 78, 8, 20);

  return canvas.toBuffer('image/png');
}

export const NEW_ICONS_GENERATORS: Record<string, () => Buffer> = {
  vael_yenile: drawYenile,
  vael_zaaf: drawZaaf,
  vael_materyal: drawMateryal,
  vael_harita: drawHarita,
  vael_onay: drawOnay,
  vael_reddet: drawReddet,
  vael_miniboss: drawMiniBoss,
  vael_raid: drawRaid,
  vael_sepet: drawSepet,
  vael_kusan: drawKusan,
  vael_hurda: drawHurda,
  vael_pasif: drawPasif,
  vael_set: drawSet,
  vael_madalya: drawMadalya,
  vael_parsomen: drawParsomen
};

export function generateAllBatch4Icons(): void {
  for (const [name, fn] of Object.entries(NEW_ICONS_GENERATORS)) {
    const buf = fn();
    const filePath = path.join(emojisDir, `${name}.png`);
    fs.writeFileSync(filePath, buf);
    console.log(`✅ Üretildi: ${name}.png (${buf.length} bytes)`);
  }
}
