// ============================================================================
// YUKIORA MMO — CENTRAL GAME BALANCE & CONFIGURATION
// Vaelkrag: Kül ve Gölge Çağı
// ============================================================================

export const GAME_BALANCE = {
  // 1. XP ve Seviye İlerleme Eğrisi (Zorlaştırılmış & Dengeli)
  LEVELING: {
    baseXp: 180,
    growthMultiplier: 1.65, // Her seviyede gereken XP katlanarak artar
    statPointsPerLevel: 3,
    hpPerLevel: 20,
    getXpRequirement: (level: number): number => {
      // Seviye 1: 180, Seviye 2: 560, Seviye 3: 1100, Seviye 4: 1780, Seviye 5: 2600...
      return Math.floor(180 * Math.pow(level, 1.65));
    }
  },

  // 2. Stat Nitelik Katsayıları
  STATS: {
    strToAtk: 2.5,       // Her 1 STR = +2.5 Fiziksel Saldırı
    intToAtk: 2.5,       // Her 1 INT = +2.5 Büyü Saldırısı
    intToCrit: 0.2,      // Her 1 INT = +%0.2 Büyü Kritiği
    dexToCrit: 0.5,      // Her 1 DEX = +%0.5 Kritik Şansı
    dexToDef: 0.8,       // Her 1 DEX = +0.8 Sıyrılma/Savunma
    vitToHp: 18,         // Her 1 VIT = +18 Maksimum Can
    vitToDef: 1.5        // Her 1 VIT = +1.5 Zırh/Savunma
  },

  // 3. Savaş Katsayıları
  COMBAT: {
    normalCritMultiplier: 1.75, // Normal kritik x1.75 hasar
    skillDamageMultiplier: 2.2, // Sınıf yeteneği x2.2 hasar
    huntCooldownSeconds: 10,
    dungeonCooldownSeconds: 180,
    duelCooldownSeconds: 30,
    restCooldownSeconds: 60,
    fleeSuccessChance: 0.45 // %45 kaçış şansı
  },

  // 4. Eşya Geliştirme (+1..+5) Oranları ve Maliyetleri
  UPGRADE: {
    maxTier: 5,
    tiers: [
      { tier: 1, costGold: 100, costAether: 0, successChance: 100, statBonusMultiplier: 1.2 }, // +1 kesin geçer
      { tier: 2, costGold: 250, costAether: 0, successChance: 85,  statBonusMultiplier: 1.4 }, // +2 %85
      { tier: 3, costGold: 500, costAether: 1, successChance: 65,  statBonusMultiplier: 1.7 }, // +3 %65
      { tier: 4, costGold: 1000, costAether: 2, successChance: 45, statBonusMultiplier: 2.1 }, // +4 %45
      { tier: 5, costGold: 2500, costAether: 5, successChance: 25, statBonusMultiplier: 2.8 }  // +5 %25 (Nadir!)
    ]
  },

  // 5. Sohbet Pasif Aktivite Ödülleri
  CHAT_ACTIVITY: {
    cooldownMs: 45000, // 45 saniyede maksimum 1 ödül
    minMessageLength: 5, // Çok kısa spam mesajları engelle
    goldReward: 3,
    xpReward: 3,
    dailyMaxGold: 300, // Günlük pasif farm limiti
    dailyMaxXp: 300
  },

  // 6. Fraksiyon Savaş Puanları
  FACTION_SCORES: {
    duelWin: 15,
    dungeonClear: 35,
    monsterKill: 2
  }
};
