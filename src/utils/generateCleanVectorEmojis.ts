import { createCanvas, CanvasRenderingContext2D } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const outDir = path.join(__dirname, '..', '..', 'assets', 'emojis');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function createTransparentCanvas(): { canvas: any; ctx: CanvasRenderingContext2D } {
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  // Zemin %100 transparan bırakılır!
  return { canvas, ctx };
}

export const CLEAN_ICONS: Record<string, () => Buffer> = {
  // 1. SALDIRI / DARBE (vael_darbe / vael_kilic)
  vael_darbe: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ff3b30';
    ctx.shadowBlur = 18;

    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(-Math.PI / 4);

    const bGrad = ctx.createLinearGradient(0, -55, 0, 15);
    bGrad.addColorStop(0, '#ffffff');
    bGrad.addColorStop(0.5, '#ff8a80');
    bGrad.addColorStop(1, '#d50000');
    ctx.fillStyle = bGrad;

    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(9, -44);
    ctx.lineTo(6, 16);
    ctx.lineTo(-6, 16);
    ctx.lineTo(-9, -44);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffb300';
    ctx.fillRect(-20, 16, 40, 6);
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(-4, 22, 8, 18);
    ctx.fillStyle = '#ffb300';
    ctx.beginPath();
    ctx.arc(0, 44, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.shadowColor = '#ffd600';
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 64, 6, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 2. SAVUNMA / SİPER (vael_blok / vael_kalkan)
  vael_blok: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#3b82f6';
    ctx.shadowBlur = 18;

    ctx.beginPath();
    ctx.moveTo(64, 14);
    ctx.lineTo(108, 26);
    ctx.quadraticCurveTo(108, 75, 64, 114);
    ctx.quadraticCurveTo(20, 75, 20, 26);
    ctx.closePath();

    const sGrad = ctx.createLinearGradient(20, 20, 108, 114);
    sGrad.addColorStop(0, '#1e3a8a');
    sGrad.addColorStop(0.6, '#1d4ed8');
    sGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = sGrad;
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(60, 28, 8, 55);
    ctx.fillRect(38, 44, 52, 8);

    return canvas.toBuffer('image/png');
  },

  // 3. İKSİR İÇ (vael_iksir_ic / vael_iksir)
  vael_iksir_ic: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ff2d55';
    ctx.shadowBlur = 18;

    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(56, 16, 16, 10);
    ctx.fillStyle = '#cfd8dc';
    ctx.fillRect(52, 26, 24, 6);

    ctx.beginPath();
    ctx.arc(64, 76, 38, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(64, 76, 34, 0, Math.PI * 2);
    ctx.clip();

    const pGrad = ctx.createLinearGradient(64, 50, 64, 114);
    pGrad.addColorStop(0, '#ff1744');
    pGrad.addColorStop(0.7, '#d50000');
    pGrad.addColorStop(1, '#880e4f');
    ctx.fillStyle = pGrad;
    ctx.fillRect(26, 50, 76, 68);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(54, 85, 3.5, 0, Math.PI * 2);
    ctx.arc(72, 74, 4, 0, Math.PI * 2);
    ctx.arc(63, 64, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(48, 64, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(64, 76, 36, 0, Math.PI * 2);
    ctx.stroke();

    return canvas.toBuffer('image/png');
  },

  // 4. CANAVAR (vael_canavar)
  vael_canavar: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 18;

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(64, 25);
    ctx.lineTo(92, 45);
    ctx.lineTo(82, 85);
    ctx.lineTo(64, 108);
    ctx.lineTo(46, 85);
    ctx.lineTo(36, 45);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(42, 48);
    ctx.quadraticCurveTo(15, 20, 18, 5);
    ctx.quadraticCurveTo(32, 22, 50, 40);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(86, 48);
    ctx.quadraticCurveTo(113, 20, 110, 5);
    ctx.quadraticCurveTo(96, 22, 78, 40);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ffea00';
    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.arc(52, 60, 4.5, 0, Math.PI * 2);
    ctx.arc(76, 60, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(56, 88); ctx.lineTo(60, 98); ctx.lineTo(64, 88);
    ctx.moveTo(64, 88); ctx.lineTo(68, 98); ctx.lineTo(72, 88);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 5. MİNİ BOSS (vael_miniboss)
  vael_miniboss: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ff0055';
    ctx.shadowBlur = 22;

    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(64, 65, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(34, 45);
    ctx.lineTo(38, 18);
    ctx.lineTo(52, 32);
    ctx.lineTo(64, 12);
    ctx.lineTo(76, 32);
    ctx.lineTo(90, 18);
    ctx.lineTo(94, 45);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(64, 28, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff0055';
    ctx.beginPath();
    ctx.arc(52, 65, 6, 0, Math.PI * 2);
    ctx.arc(76, 65, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(52, 65, 2.5, 0, Math.PI * 2);
    ctx.arc(76, 65, 2.5, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 6. ALTIN (vael_altin)
  vael_altin: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 18;

    const coinGrad = ctx.createLinearGradient(20, 20, 108, 108);
    coinGrad.addColorStop(0, '#fff59d');
    coinGrad.addColorStop(0.5, '#fbc02d');
    coinGrad.addColorStop(1, '#f57f17');

    ctx.fillStyle = coinGrad;
    ctx.beginPath();
    ctx.arc(64, 64, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(64, 64, 38, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(64, 36); ctx.lineTo(76, 56); ctx.lineTo(68, 56);
    ctx.lineTo(74, 76); ctx.lineTo(54, 58); ctx.lineTo(62, 58);
    ctx.closePath();
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 7. AETHER (vael_aether)
  vael_aether: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 22;

    const crystalGrad = ctx.createLinearGradient(20, 15, 108, 115);
    crystalGrad.addColorStop(0, '#e0f7fa');
    crystalGrad.addColorStop(0.4, '#00e5ff');
    crystalGrad.addColorStop(1, '#006064');

    ctx.fillStyle = crystalGrad;
    ctx.beginPath();
    ctx.moveTo(64, 12);
    ctx.lineTo(104, 46);
    ctx.lineTo(64, 116);
    ctx.lineTo(24, 46);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 12); ctx.lineTo(64, 116);
    ctx.moveTo(24, 46); ctx.lineTo(104, 46);
    ctx.moveTo(24, 46); ctx.lineTo(64, 60); ctx.lineTo(104, 46);
    ctx.stroke();

    return canvas.toBuffer('image/png');
  },

  // 8. CAN / HP (vael_hp)
  vael_hp: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ff1744';
    ctx.shadowBlur = 20;

    const hGrad = ctx.createRadialGradient(64, 55, 10, 64, 55, 45);
    hGrad.addColorStop(0, '#ff5252');
    hGrad.addColorStop(0.6, '#d50000');
    hGrad.addColorStop(1, '#880e4f');

    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.moveTo(64, 40);
    ctx.bezierCurveTo(64, 25, 42, 20, 30, 34);
    ctx.bezierCurveTo(14, 52, 22, 78, 64, 108);
    ctx.bezierCurveTo(106, 78, 114, 52, 98, 34);
    ctx.bezierCurveTo(86, 20, 64, 25, 64, 40);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(44, 42, 5.5, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 9. HARİTA (vael_harita)
  vael_harita: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 15;

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.roundRect(22, 24, 84, 80, 8);
    ctx.fill();

    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(34, 84);
    ctx.quadraticCurveTo(60, 45, 90, 40);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(82, 32); ctx.lineTo(98, 48);
    ctx.moveTo(98, 32); ctx.lineTo(82, 48);
    ctx.stroke();

    return canvas.toBuffer('image/png');
  },

  // 10. ÖFKE (vael_ofke)
  vael_ofke: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 20;

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(64, 10);
    ctx.lineTo(82, 45); ctx.lineTo(118, 50); ctx.lineTo(90, 75);
    ctx.lineTo(105, 115); ctx.lineTo(64, 92); ctx.lineTo(23, 115);
    ctx.lineTo(38, 75); ctx.lineTo(10, 50); ctx.lineTo(46, 45);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.arc(64, 64, 16, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 11. KAÇIŞ (vael_kacis)
  vael_kacis: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 18;

    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(25, 40);
    ctx.quadraticCurveTo(64, 20, 105, 40);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(18, 64);
    ctx.quadraticCurveTo(64, 48, 112, 64);
    ctx.stroke();

    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(30, 88);
    ctx.quadraticCurveTo(64, 76, 100, 88);
    ctx.stroke();

    return canvas.toBuffer('image/png');
  },

  // 12. ZAFER (vael_zafer)
  vael_zafer: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 18;

    // Altın Kupa / Kadeh
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(34, 25);
    ctx.lineTo(94, 25);
    ctx.quadraticCurveTo(94, 75, 64, 80);
    ctx.quadraticCurveTo(34, 75, 34, 25);
    ctx.closePath();
    ctx.fill();

    // Ayak
    ctx.fillStyle = '#d97706';
    ctx.fillRect(58, 80, 12, 22);
    ctx.fillRect(40, 100, 48, 10);

    // Kulp Sol
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(32, 45, 14, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();

    // Kulp Sağ
    ctx.beginPath();
    ctx.arc(96, 45, 14, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    return canvas.toBuffer('image/png');
  },

  // 13. SANDIK (vael_sandik)
  vael_sandik: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 18;

    ctx.fillStyle = '#78350f';
    ctx.fillRect(24, 52, 80, 52);

    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(20, 32, 88, 22, 6);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(36, 32, 8, 72);
    ctx.fillRect(84, 32, 8, 72);

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(64, 60, 7, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 14. TAÇ (vael_tac)
  vael_tac: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 18;

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(22, 92);
    ctx.lineTo(26, 42);
    ctx.lineTo(44, 62);
    ctx.lineTo(64, 30);
    ctx.lineTo(84, 62);
    ctx.lineTo(102, 42);
    ctx.lineTo(106, 92);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d97706';
    ctx.fillRect(20, 90, 88, 12);

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(64, 96, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(38, 96, 3.5, 0, Math.PI * 2);
    ctx.arc(90, 96, 3.5, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 15. ŞİMŞEK (vael_simsek)
  vael_simsek: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 20;

    ctx.fillStyle = '#ffea00';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(75, 10);
    ctx.lineTo(35, 62);
    ctx.lineTo(60, 62);
    ctx.lineTo(45, 118);
    ctx.lineTo(95, 52);
    ctx.lineTo(68, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    return canvas.toBuffer('image/png');
  },

  // 16. BALYOZ (vael_balyoz)
  vael_balyoz: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 16;

    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(Math.PI / 4);

    // Sap
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-5, -55, 10, 110);

    // Balyoz Başı
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(-26, -55, 52, 32, 4);
    ctx.fill();

    // Altın Şeritler
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-26, -42, 52, 6);

    ctx.restore();
    return canvas.toBuffer('image/png');
  },

  // 17. İNFAZ (vael_infaz)
  vael_infaz: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#dc2626';
    ctx.shadowBlur = 20;

    // Hilal Şeklinde Kanlı Bıçak
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(64, 64, 46, Math.PI * 0.2, Math.PI * 1.4);
    ctx.lineTo(64, 64);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Kan Damlası
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(75, 95, 6, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 18. GİRDAP (vael_girdap)
  vael_girdap: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#8b5cf6';
    ctx.shadowBlur = 20;

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.arc(64, 64, 42, 0, Math.PI * 1.5);
    ctx.stroke();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 64, 26, Math.PI * 0.5, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 64, 8, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  },

  // 19. BUZ (vael_buz)
  vael_buz: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 18;

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(64, 15);
    ctx.lineTo(92, 45);
    ctx.lineTo(82, 110);
    ctx.lineTo(64, 85);
    ctx.lineTo(46, 110);
    ctx.lineTo(36, 45);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 15); ctx.lineTo(64, 85);
    ctx.stroke();

    return canvas.toBuffer('image/png');
  },

  // 20. MATERYAL (vael_materyal)
  vael_materyal: () => {
    const { canvas, ctx } = createTransparentCanvas();
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 16;

    // Altın Külçe
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(25, 80);
    ctx.lineTo(40, 48);
    ctx.lineTo(88, 48);
    ctx.lineTo(103, 80);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(40, 48);
    ctx.lineTo(50, 36);
    ctx.lineTo(98, 36);
    ctx.lineTo(88, 48);
    ctx.closePath();
    ctx.fill();

    return canvas.toBuffer('image/png');
  }
};

console.log('Rendering 20 transparent vector icons directly into assets/emojis...');
for (const [name, fn] of Object.entries(CLEAN_ICONS)) {
  const buf = fn();
  fs.writeFileSync(path.join(outDir, `${name}.png`), buf);
  console.log(`✨ [Kaydedildi]: ${name}.png`);
}
console.log('Tüm 20 temiz şeffaf vektör ikonu assets/emojis klasörüne yazıldı!');
