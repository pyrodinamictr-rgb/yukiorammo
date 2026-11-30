import { EMOJIS } from './emojis';

export interface PlayerLuckInfo {
  totalLuck: number; // e.g. 18.5 (%)
  dexBonus: number;
  levelBonus: number;
  titleBonus: number;
  gearBonus: number;
  breakdown: string;
}

export function getPlayerLuck(user: any, temporaryBonus: number = 0): PlayerLuckInfo {
  const base = 5.0; // Temel şans %5
  const dexBonus = user?.dex ? Math.floor(user.dex / 4) : 0;
  const levelBonus = user?.level ? Math.floor(user.level / 5) : 0;

  // Unvan bonusu
  let titleBonus = 0;
  const title = user?.title || 'Yolcu';
  if (title.includes('Titan')) titleBonus = 8;
  else if (title.includes('Fatih') || title.includes('Şampiyon')) titleBonus = 5;
  else if (title.includes('Avcı')) titleBonus = 3;
  else if (title.includes('Yüce')) titleBonus = 12;
  else titleBonus = 1;

  // Ekipman bonusu (Geçici veya kuşanılmış takılardan)
  const gearBonus = temporaryBonus;

  const total = Math.min(65, Math.max(1, base + dexBonus + levelBonus + titleBonus + gearBonus));

  const breakdown = `Temel: %${base} | DEX: +%${dexBonus} | Seviye: +%${levelBonus} | Unvan: +%${titleBonus}` +
    (gearBonus > 0 ? ` | Zar/Bonus: +%${gearBonus}` : '');

  return {
    totalLuck: total,
    dexBonus,
    levelBonus,
    titleBonus,
    gearBonus,
    breakdown
  };
}
