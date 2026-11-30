import { createCanvas, loadImage } from '@napi-rs/canvas';
import path from 'path';
import fs from 'fs';
import { getPlayerLuck } from '../utils/luck';

interface UserData {
  id: string;
  username: string;
  faction: string | null;
  class: string | null;
  level: number;
  xp: number;
  hp: number;
  max_hp: number;
  gold: number;
  aether: number;
  atk: number;
  def: number;
  crit: number;
}

export async function generateProfileCard(user: UserData, avatarUrl: string): Promise<Buffer> {
  const width = 800;
  const height = 450;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  const isDemir = user.faction === 'demir';
  const primaryColor = isDemir ? '#ff3b30' : '#af52de';
  const secondaryColor = isDemir ? '#d32f2f' : '#7b1fa2';
  const darkBg = isDemir ? '#120a0a' : '#0d0a14';

  // 1. Zemin
  ctx.fillStyle = darkBg;
  ctx.fillRect(0, 0, width, height);

  // 2. Fraksiyon Arka Plan Çizimi (Yapay Zeka Konsept Sanatı)
  if (user.faction) {
    const factionImgFile = isDemir ? 'faction_demir.png' : 'faction_golge.png';
    const factionBgPath = path.join(__dirname, '..', '..', 'assets', 'images', factionImgFile);
    if (fs.existsSync(factionBgPath)) {
      try {
        const bgImg = await loadImage(factionBgPath);
        ctx.globalAlpha = 0.32;
        ctx.drawImage(bgImg, 0, 0, width, height);
        ctx.globalAlpha = 1.0;
      } catch (_) {}
    }
  }

  // 3. Karartma ve Radyal Işık Efekti
  const radial = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, 450);
  radial.addColorStop(0, isDemir ? 'rgba(255, 60, 0, 0.22)' : 'rgba(160, 32, 240, 0.22)');
  radial.addColorStop(1, 'rgba(5, 5, 5, 0.88)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // 4. Çerçeve ve Dış Parlama
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(15, 15, width - 30, height - 30);

  // İç ince çerçeve
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1;
  ctx.strokeRect(22, 22, width - 44, height - 44);

  // 5. Fraksiyon Başlığı (Üst Banner)
  ctx.fillStyle = primaryColor;
  ctx.font = 'bold 22px Arial, sans-serif';
  const factionTitle = isDemir 
    ? '[ DEMİR TACI LEJYONU ]' 
    : user.faction === 'golge' 
      ? '[ KARA MİRAS PAKTI ]' 
      : '[ BİSİLSİLE - TARAFSIZ ]';
  ctx.fillText(factionTitle, 50, 60);

  // 6. Kullanıcı Avatarı (Dairesel ve çerçeveli)
  try {
    const avatar = await loadImage(avatarUrl);
    ctx.save();
    ctx.beginPath();
    ctx.arc(115, 175, 65, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 50, 110, 130, 130);
    ctx.restore();

    // Avatar Çerçevesi
    ctx.beginPath();
    ctx.arc(115, 175, 67, 0, Math.PI * 2);
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 4;
    ctx.stroke();
  } catch (err) {
    ctx.fillStyle = '#222';
    ctx.fillRect(50, 110, 130, 130);
  }

  // 7. Kullanıcı Adı ve Sınıfı
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText(user.username.length > 15 ? user.username.substring(0, 15) + '...' : user.username, 210, 135);

  ctx.fillStyle = '#a0a0a0';
  ctx.font = '18px Arial, sans-serif';
  const sinifStr = user.class ? user.class.toUpperCase() : 'ÇIRAK';
  ctx.fillText(`Seviye ${user.level} • Sınıf: ${sinifStr}`, 210, 168);

  // 8. Can (HP) Barı
  const maxBarWidth = 520;
  const hpPercent = Math.max(0, Math.min(1, user.hp / user.max_hp));
  
  ctx.fillStyle = '#2a1a1a';
  ctx.fillRect(210, 190, maxBarWidth, 24);
  
  const hpGradient = ctx.createLinearGradient(210, 0, 210 + maxBarWidth, 0);
  hpGradient.addColorStop(0, '#e53935');
  hpGradient.addColorStop(1, '#ff6f00');
  ctx.fillStyle = hpGradient;
  ctx.fillRect(210, 190, maxBarWidth * hpPercent, 24);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText(`CAN: ${user.hp} / ${user.max_hp}`, 220, 207);

  // 9. XP Barı
  const requiredXp = user.level * 100;
  const xpPercent = Math.max(0, Math.min(1, user.xp / requiredXp));
  
  ctx.fillStyle = '#1a1f2a';
  ctx.fillRect(210, 222, maxBarWidth, 16);
  
  const xpGradient = ctx.createLinearGradient(210, 0, 210 + maxBarWidth, 0);
  xpGradient.addColorStop(0, '#1e88e5');
  xpGradient.addColorStop(1, '#00e5ff');
  ctx.fillStyle = xpGradient;
  ctx.fillRect(210, 222, maxBarWidth * xpPercent, 16);

  ctx.fillStyle = '#cfd8dc';
  ctx.font = '11px Arial, sans-serif';
  ctx.fillText(`XP: ${user.xp} / ${requiredXp}`, 220, 234);

  // 10. İstatistik Kutuları (Stat Cards)
  const drawStatBox = (x: number, y: number, w: number, h: number, title: string, value: string, badgeColor: string) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    // Başlık
    ctx.fillStyle = '#b0bec5';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText(title, x + 15, y + 25);

    // Değer
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText(value, x + 15, y + 55);
  };

  const startY = 270;
  const boxW = 160;
  const boxH = 75;
  const gap = 20;

  drawStatBox(50, startY, boxW, boxH, 'SALDIRI GÜCÜ', `${user.atk}`, '#ff5722');
  drawStatBox(50 + (boxW + gap), startY, boxW, boxH, 'SAVUNMA (ZIRH)', `${user.def}`, '#90a4ae');
  drawStatBox(50 + (boxW + gap) * 2, startY, boxW, boxH, 'KRİTİK ŞANSI', `%${user.crit}`, '#e91e63');
  drawStatBox(50 + (boxW + gap) * 3, startY, boxW, boxH, 'KÜL ALTINI', `${user.gold}`, '#ffd700');

  // 11. Alt Bilgi / Aether & Şans
  const luck = getPlayerLuck(user);
  ctx.fillStyle = isDemir ? '#ff9800' : '#ce93d8';
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.fillText(`AETHER: ${user.aether} Damla   •   🍀 ŞANS FAKTÖRÜ: %${luck.totalLuck.toFixed(1)}`, 50, 400);

  ctx.fillStyle = '#9e9e9e';
  ctx.font = '12px Arial, sans-serif';
  ctx.fillText('Vaelkrag • !stat ile nitelikleri yönet', 530, 400);

  return canvas.toBuffer('image/png');
}
