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

// 1. vael_darbe -> Saldırı / Hasar Vuruşu (Kızıl-Turuncu Enerji Patlaması)
function drawDarbe() {
  const { canvas, ctx } = createBaseIconCanvas('#ff3b30', '#1a0505');
  ctx.shadowColor = '#ff3b30';
  ctx.shadowBlur = 12;

  // Çapraz enerji kesiği
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(25, 103);
  ctx.lineTo(103, 25);
  ctx.stroke();

  ctx.strokeStyle = '#ff3b30';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(35, 93);
  ctx.lineTo(93, 35);
  ctx.stroke();

  // Darbe kıvılcımları
  ctx.fillStyle = '#ffd60a';
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const x = 64 + Math.cos(angle) * 32;
    const y = 64 + Math.sin(angle) * 32;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toBuffer('image/png');
}

// 2. vael_kacis -> Çevik Kaçınma / Rüzgar Gölgesi (Cyan-Gümüş Çift Rüzgar)
function drawKacis() {
  const { canvas, ctx } = createBaseIconCanvas('#64d2ff', '#05141c');
  ctx.shadowColor = '#64d2ff';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#64d2ff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';

  // Rüzgar akıntıları
  ctx.beginPath();
  ctx.moveTo(24, 45);
  ctx.quadraticCurveTo(64, 25, 104, 45);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(20, 64);
  ctx.quadraticCurveTo(64, 48, 108, 64);
  ctx.stroke();

  ctx.strokeStyle = '#64d2ff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(28, 83);
  ctx.quadraticCurveTo(64, 68, 100, 83);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 3. vael_blok -> Siper / Kalkan Duvarı (Ağır Zırhlı Çelik Blok)
function drawBlok() {
  const { canvas, ctx } = createBaseIconCanvas('#30d158', '#05180c');
  ctx.shadowColor = '#30d158';
  ctx.shadowBlur = 12;

  // Siper kalkanı
  ctx.fillStyle = '#1c3822';
  ctx.beginPath();
  ctx.moveTo(64, 22);
  ctx.lineTo(98, 36);
  ctx.lineTo(88, 92);
  ctx.lineTo(64, 108);
  ctx.lineTo(40, 92);
  ctx.lineTo(30, 36);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#30d158';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Merkez haç / zırh rünü
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 40);
  ctx.lineTo(64, 90);
  ctx.moveTo(48, 56);
  ctx.lineTo(80, 56);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 4. vael_iksir_ic -> Can İksiri İçme (Zümrüt Şifa Damlası & Şişe)
function drawIksirIc() {
  const { canvas, ctx } = createBaseIconCanvas('#32d74b', '#07190e');
  ctx.shadowColor = '#32d74b';
  ctx.shadowBlur = 12;

  // İksir Şişesi
  ctx.fillStyle = '#0a3618';
  ctx.beginPath();
  ctx.moveTo(52, 25);
  ctx.lineTo(76, 25);
  ctx.lineTo(76, 42);
  ctx.lineTo(96, 68);
  ctx.lineTo(96, 98);
  ctx.lineTo(32, 98);
  ctx.lineTo(32, 68);
  ctx.lineTo(52, 42);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#32d74b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // İksir sıvısı
  ctx.fillStyle = '#32d74b';
  ctx.beginPath();
  ctx.moveTo(36, 75);
  ctx.lineTo(92, 75);
  ctx.lineTo(92, 94);
  ctx.lineTo(36, 94);
  ctx.closePath();
  ctx.fill();

  // Şifa ışıltısı
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 60, 6, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 5. vael_yaralama -> Derin Yara & Kanama Kesisi
function drawYaralama() {
  const { canvas, ctx } = createBaseIconCanvas('#ff453a', '#1e0507');
  ctx.shadowColor = '#ff453a';
  ctx.shadowBlur = 12;

  // Üçlü pençe / kesik yarası
  ctx.strokeStyle = '#ff453a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(40, 24);
  ctx.lineTo(30, 104);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(64, 20);
  ctx.lineTo(64, 108);
  ctx.stroke();

  ctx.strokeStyle = '#ff453a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(88, 24);
  ctx.lineTo(98, 104);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 6. vael_alev_patlama -> Lav Krateri & Yanardağ Püskürmesi
function drawAlevPatlama() {
  const { canvas, ctx } = createBaseIconCanvas('#ff9f0a', '#1e0c03');
  ctx.shadowColor = '#ff9f0a';
  ctx.shadowBlur = 14;

  // Yanardağ silüeti
  ctx.fillStyle = '#3a1b0c';
  ctx.beginPath();
  ctx.moveTo(20, 104);
  ctx.lineTo(50, 52);
  ctx.lineTo(78, 52);
  ctx.lineTo(108, 104);
  ctx.closePath();
  ctx.fill();

  // Lav fışkırması
  ctx.fillStyle = '#ff453a';
  ctx.beginPath();
  ctx.moveTo(54, 50);
  ctx.lineTo(64, 18);
  ctx.lineTo(74, 50);
  ctx.closePath();
  ctx.fill();

  // Akkor magma lavı
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(64, 48, 12, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 7. vael_simsek -> Elektrik Şimşeği / Yıldırım
function drawSimsek() {
  const { canvas, ctx } = createBaseIconCanvas('#ffd60a', '#1a1805');
  ctx.shadowColor = '#ffd60a';
  ctx.shadowBlur = 14;

  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.moveTo(70, 18);
  ctx.lineTo(36, 64);
  ctx.lineTo(62, 64);
  ctx.lineTo(54, 110);
  ctx.lineTo(92, 54);
  ctx.lineTo(66, 54);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 8. vael_akrep -> Lav Akrebi İğnesi
function drawAkrep() {
  const { canvas, ctx } = createBaseIconCanvas('#ff69b4', '#1a0812');
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 10;

  // Kıvrılan zehirli kuyruk
  ctx.strokeStyle = '#ff69b4';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(64, 68, 34, Math.PI * 0.7, Math.PI * 1.9);
  ctx.stroke();

  // Akrep İğnesi
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(88, 38);
  ctx.lineTo(108, 36);
  ctx.lineTo(94, 54);
  ctx.closePath();
  ctx.fill();

  // Kıskaçlar
  ctx.strokeStyle = '#ff375f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(38, 88, 16, Math.PI * 0.5, Math.PI * 1.8);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 9. vael_kemik -> Kadim Kemik Mızrak & İskelet
function drawKemik() {
  const { canvas, ctx } = createBaseIconCanvas('#e5e5ea', '#141416');
  ctx.shadowColor = '#e5e5ea';
  ctx.shadowBlur = 10;

  // Çapraz kemikler
  ctx.strokeStyle = '#d1d1d6';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(30, 30);
  ctx.lineTo(98, 98);
  ctx.moveTo(98, 30);
  ctx.lineTo(30, 98);
  ctx.stroke();

  // Kafatası merkezi
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 60, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#141416';
  ctx.beginPath();
  ctx.arc(56, 58, 4, 0, Math.PI * 2);
  ctx.arc(72, 58, 4, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 10. vael_karanlik_lanet -> Mor Hiçlik Laneti & Büyü Gözü
function drawKaranlikLanet() {
  const { canvas, ctx } = createBaseIconCanvas('#bf5af2', '#14061a');
  ctx.shadowColor = '#bf5af2';
  ctx.shadowBlur = 12;

  // Lanet küresi
  ctx.fillStyle = '#3a124e';
  ctx.beginPath();
  ctx.arc(64, 64, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#bf5af2';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Büyülü gözbebeği
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(64, 64, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5e1b8a';
  ctx.beginPath();
  ctx.arc(64, 64, 8, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 11. vael_gulyabani -> Derinlik Gulyabanisi / Gözcü Canavar
function drawGulyabani() {
  const { canvas, ctx } = createBaseIconCanvas('#5e5ce6', '#090918');
  ctx.shadowColor = '#5e5ce6';
  ctx.shadowBlur = 12;

  // Sivri iblis yüzü
  ctx.fillStyle = '#1e1c3c';
  ctx.beginPath();
  ctx.moveTo(64, 22);
  ctx.lineTo(98, 54);
  ctx.lineTo(84, 104);
  ctx.lineTo(64, 94);
  ctx.lineTo(44, 104);
  ctx.lineTo(30, 54);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#5e5ce6';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Parlayan 3 göz
  ctx.fillStyle = '#64d2ff';
  ctx.beginPath();
  ctx.arc(50, 60, 5, 0, Math.PI * 2);
  ctx.arc(78, 60, 5, 0, Math.PI * 2);
  ctx.arc(64, 46, 5, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 12. vael_balyoz -> Akkor Demirci Balyozu
function drawBalyoz() {
  const { canvas, ctx } = createBaseIconCanvas('#ff9500', '#180e04');
  ctx.shadowColor = '#ff9500';
  ctx.shadowBlur = 12;

  // Sap
  ctx.strokeStyle = '#8a531e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(34, 94);
  ctx.lineTo(76, 52);
  ctx.stroke();

  // Çekiç başı
  ctx.fillStyle = '#ff9500';
  ctx.beginPath();
  ctx.rect(60, 26, 44, 30);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 26, 44, 30);

  return canvas.toBuffer('image/png');
}

// 13. vael_titanyurek -> Kadim Titan Çekirdeği
function drawTitanyurek() {
  const { canvas, ctx } = createBaseIconCanvas('#ffd60a', '#181403');
  ctx.shadowColor = '#ffd60a';
  ctx.shadowBlur = 14;

  // Sekizgen titan rünü
  ctx.fillStyle = '#42330a';
  ctx.beginPath();
  const r = 40;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const x = 64 + Math.cos(angle) * r;
    const y = 64 + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ffd60a';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Parlayan çekirdek
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 16, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 14. vael_gunluk -> Savaş Günlüğü Tomarı
function drawGunluk() {
  const { canvas, ctx } = createBaseIconCanvas('#e5c07b', '#161208');
  ctx.shadowColor = '#e5c07b';
  ctx.shadowBlur = 10;

  // Tomar gövdesi
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(36, 28, 56, 72);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 28, 56, 72);

  // Satır çizgileri
  ctx.strokeStyle = '#5a461b';
  ctx.lineWidth = 3;
  for (let y = 44; y <= 84; y += 12) {
    ctx.beginPath();
    ctx.moveTo(44, y);
    ctx.lineTo(84, y);
    ctx.stroke();
  }

  return canvas.toBuffer('image/png');
}

// 15. vael_odul -> Zafer Ganimet Sandığı & Altın
function drawOdul() {
  const { canvas, ctx } = createBaseIconCanvas('#ffd700', '#1c1505');
  ctx.shadowColor = '#ffd700';
  ctx.shadowBlur = 12;

  // Sandık altı
  ctx.fillStyle = '#7a5214';
  ctx.fillRect(34, 56, 60, 42);

  // Sandık kapağı
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(30, 42, 68, 16);

  // Kilit rünü
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 4;
  ctx.strokeRect(34, 56, 60, 42);

  return canvas.toBuffer('image/png');
}

// 16. vael_nadir -> Parlayan Nadir Yıldız
function drawNadir() {
  const { canvas, ctx } = createBaseIconCanvas('#ffd60a', '#181403');
  ctx.shadowColor = '#ffd60a';
  ctx.shadowBlur = 16;

  // 8 Köşeli Yıldız
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  const spikes = 8;
  const outerR = 46;
  const innerR = 20;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes;
    const x = 64 + Math.cos(angle) * r;
    const y = 64 + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 10, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 17. vael_canavar -> Vahşi Kurt / Canavar Kafası
function drawCanavar() {
  const { canvas, ctx } = createBaseIconCanvas('#ff453a', '#1a0608');
  ctx.shadowColor = '#ff453a';
  ctx.shadowBlur = 12;

  // Canavar kafası
  ctx.fillStyle = '#2d0a0d';
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.lineTo(34, 56);
  ctx.lineTo(30, 24);
  ctx.lineTo(50, 42);
  ctx.lineTo(64, 30);
  ctx.lineTo(78, 42);
  ctx.lineTo(98, 24);
  ctx.lineTo(94, 56);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ff453a';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Kırmızı gözler
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(48, 54, 5, 0, Math.PI * 2);
  ctx.arc(80, 54, 5, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 18. vael_ofke -> Berserker Alev Öfkesi
function drawOfke() {
  const { canvas, ctx } = createBaseIconCanvas('#ff375f', '#1c050a');
  ctx.shadowColor = '#ff375f';
  ctx.shadowBlur = 14;

  // Alev rünü
  ctx.fillStyle = '#ff375f';
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.quadraticCurveTo(88, 50, 84, 82);
  ctx.quadraticCurveTo(74, 108, 64, 108);
  ctx.quadraticCurveTo(54, 108, 44, 82);
  ctx.quadraticCurveTo(40, 50, 64, 18);
  ctx.closePath();
  ctx.fill();

  // İç alev
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.moveTo(64, 46);
  ctx.quadraticCurveTo(78, 66, 74, 88);
  ctx.quadraticCurveTo(68, 102, 64, 102);
  ctx.quadraticCurveTo(60, 102, 54, 88);
  ctx.quadraticCurveTo(50, 66, 64, 46);
  ctx.closePath();
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 19. vael_girdap -> Girdap Baltaları / Dönen Bıçaklar
function drawGirdap() {
  const { canvas, ctx } = createBaseIconCanvas('#30d158', '#07180c');
  ctx.shadowColor = '#30d158';
  ctx.shadowBlur = 12;

  // 4 Kanatlı döner girdap bıçağı
  ctx.fillStyle = '#30d158';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(24, -14, 38, -38);
    ctx.lineTo(14, -28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Merkez mil
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 8, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 20. vael_infaz -> İnfaz Giyotin Kılıcı
function drawInfaz() {
  const { canvas, ctx } = createBaseIconCanvas('#bf5af2', '#16061c');
  ctx.shadowColor = '#bf5af2';
  ctx.shadowBlur = 12;

  // Ağır infaz palası
  ctx.fillStyle = '#2d143c';
  ctx.beginPath();
  ctx.moveTo(34, 22);
  ctx.lineTo(84, 22);
  ctx.lineTo(96, 78);
  ctx.lineTo(64, 106);
  ctx.lineTo(44, 78);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#bf5af2';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Keskin kenar parıltısı
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(96, 78);
  ctx.lineTo(64, 106);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

// 21. vael_buz -> Buzul Kristali / Donma Dikenleri
function drawBuz() {
  const { canvas, ctx } = createBaseIconCanvas('#64d2ff', '#05131a');
  ctx.shadowColor = '#64d2ff';
  ctx.shadowBlur = 14;

  // 6 Uçlu kar kristali
  ctx.strokeStyle = '#64d2ff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(64 - Math.cos(angle) * 44, 64 - Math.sin(angle) * 44);
    ctx.lineTo(64 + Math.cos(angle) * 44, 64 + Math.sin(angle) * 44);
    ctx.stroke();
  }

  // Merkez elmas
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 8, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

// 22. vael_ag -> Zehirli Örümcek Ağı / Magma Kapanı
function drawAg() {
  const { canvas, ctx } = createBaseIconCanvas('#ff453a', '#180708');
  ctx.shadowColor = '#ff453a';
  ctx.shadowBlur = 10;

  ctx.strokeStyle = '#ff453a';
  ctx.lineWidth = 3;

  // Işınlar
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64 + Math.cos(angle) * 46, 64 + Math.sin(angle) * 46);
    ctx.stroke();
  }

  // Konsantrik halkalar
  for (let r = 16; r <= 42; r += 13) {
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const angle = (i * Math.PI) / 4;
      const x = 64 + Math.cos(angle) * r;
      const y = 64 + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return canvas.toBuffer('image/png');
}

export function generateAllBatch5Icons() {
  const icons: Record<string, () => Buffer> = {
    vael_darbe: drawDarbe,
    vael_kacis: drawKacis,
    vael_blok: drawBlok,
    vael_iksir_ic: drawIksirIc,
    vael_yaralama: drawYaralama,
    vael_alev_patlama: drawAlevPatlama,
    vael_simsek: drawSimsek,
    vael_akrep: drawAkrep,
    vael_kemik: drawKemik,
    vael_karanlik_lanet: drawKaranlikLanet,
    vael_gulyabani: drawGulyabani,
    vael_balyoz: drawBalyoz,
    vael_titanyurek: drawTitanyurek,
    vael_gunluk: drawGunluk,
    vael_odul: drawOdul,
    vael_nadir: drawNadir,
    vael_canavar: drawCanavar,
    vael_ofke: drawOfke,
    vael_girdap: drawGirdap,
    vael_infaz: drawInfaz,
    vael_buz: drawBuz,
    vael_ag: drawAg
  };

  for (const [name, drawFn] of Object.entries(icons)) {
    const buf = drawFn();
    const filePath = path.join(emojisDir, `${name}.png`);
    fs.writeFileSync(filePath, buf);
    console.log(`✅ [Batch 5 Icon Generated]: ${name} -> ${filePath}`);
  }
}

if (require.main === module) {
  generateAllBatch5Icons();
}
