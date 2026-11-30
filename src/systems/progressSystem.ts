import { EMOJIS } from '../utils/emojis';
import db from '../database';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  goldReward: number;
  xpReward: number;
  aetherReward: number;
  condition: (user: any) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ilk_kan',
    title: 'İlk Kan',
    description: 'Vaelkrag çoraklıklarında ilk canavarını katlet.',
    icon: EMOJIS.yaralama,
    goldReward: 50,
    xpReward: 50,
    aetherReward: 0,
    condition: (u) => (u.monsters_killed || 0) >= 1
  },
  {
    id: 'avci_50',
    title: 'Vaelkrag Avcısı',
    description: 'Toplam 50 yaratık avla.',
    icon: EMOJIS.kurt,
    goldReward: 200,
    xpReward: 150,
    aetherReward: 1,
    condition: (u) => (u.monsters_killed || 0) >= 50
  },
  {
    id: 'usta_avci',
    title: 'Usta Avcı',
    description: 'Toplam 200 yaratık avla.',
    icon: EMOJIS.yay,
    goldReward: 500,
    xpReward: 400,
    aetherReward: 2,
    condition: (u) => (u.monsters_killed || 0) >= 200
  },
  {
    id: 'canavar_lordu',
    title: 'Efsanevi Canavar Lordu',
    description: 'Toplam 500 yaratık katlet ve toprakların efendisi ol.',
    icon: EMOJIS.tac,
    goldReward: 1200,
    xpReward: 1000,
    aetherReward: 5,
    condition: (u) => (u.monsters_killed || 0) >= 500
  },
  {
    id: 'titan_katili',
    title: 'Titan Katili',
    description: 'İlk Kadim Titan Zindanı Boss\'unu yerle bir et.',
    icon: EMOJIS.demir,
    goldReward: 300,
    xpReward: 250,
    aetherReward: 2,
    condition: (u) => (u.dungeons_cleared || 0) >= 1
  },
  {
    id: 'world_boss_hero',
    title: 'Dünya Bossu Fatihi',
    description: 'Ortak Dünya Bossu savaşına katılıp devasa hasar bırak.',
    icon: EMOJIS.ates,
    goldReward: 400,
    xpReward: 350,
    aetherReward: 2,
    condition: (u) => (u.boss_battles_joined || 0) >= 1
  },
  {
    id: 'gladyator',
    title: 'Gladyatör',
    description: 'Arenada 5 PvP düellosu kazan.',
    icon: EMOJIS.darbe,
    goldReward: 250,
    xpReward: 200,
    aetherReward: 1,
    condition: (u) => (u.duels_won || 0) >= 5
  },
  {
    id: 'arena_sampiyonu',
    title: 'Arena Şampiyonu',
    description: 'Arenada 20 PvP düellosu kazan ve şanını duyur.',
    icon: EMOJIS.zafer,
    goldReward: 750,
    xpReward: 600,
    aetherReward: 3,
    condition: (u) => (u.duels_won || 0) >= 20
  },
  {
    id: 'seri_ustasi',
    title: 'Durdurulamaz Gladyatör',
    description: 'PvP düellolarında art arda 5 galibiyet serisi yap.',
    icon: EMOJIS.simsek,
    goldReward: 450,
    xpReward: 350,
    aetherReward: 2,
    condition: (u) => (u.pvp_max_streak || 0) >= 5
  },
  {
    id: 'zengin',
    title: 'Kül Zengini',
    description: 'Kesende toplam 1.500 Kül Altını biriktir.',
    icon: '🪙',
    goldReward: 100,
    xpReward: 100,
    aetherReward: 1,
    condition: (u) => (u.gold || 0) >= 1500
  },
  {
    id: 'efsanevi_nefer',
    title: 'Efsanevi Nefer',
    description: 'Karakterini Seviye 5\'e ulaştır.',
    icon: '⭐',
    goldReward: 500,
    xpReward: 400,
    aetherReward: 3,
    condition: (u) => (u.level || 1) >= 5
  },
  {
    id: 'seviye_on',
    title: 'Vaelkrag Efsanesi',
    description: 'Karakterini Seviye 10\'a ulaştırarak şanını ölümsüzleştir.',
    icon: EMOJIS.nadir,
    goldReward: 1500,
    xpReward: 1200,
    aetherReward: 5,
    condition: (u) => (u.level || 1) >= 10
  },
  {
    id: 'mini_avci_1',
    title: 'Korkusuz Mini Avcı',
    description: 'İlk bölge mini bossunu tek başına dize getir.',
    icon: EMOJIS.miniboss,
    goldReward: 350,
    xpReward: 300,
    aetherReward: 1,
    condition: (u) => (u.mini_bosses_killed || 0) >= 1
  },
  {
    id: 'mini_avci_10',
    title: 'Toprakların Gazabı',
    description: 'Toplam 10 bölge mini bossunu katlet.',
    icon: `${EMOJIS.ates}${EMOJIS.miniboss}`,
    goldReward: 1000,
    xpReward: 800,
    aetherReward: 3,
    condition: (u) => (u.mini_bosses_killed || 0) >= 10
  },
  {
    id: 'dunya_boss_3',
    title: 'Kadim Titan Yıkıcısı',
    description: 'Sunucuyla birlikte 3 Kadim Dünya Bossunu yerle bir et.',
    icon: `${EMOJIS.tac}${EMOJIS.simsek}`,
    goldReward: 1200,
    xpReward: 1000,
    aetherReward: 4,
    condition: (u) => (u.world_bosses_killed || 0) >= 3
  },
  {
    id: 'efsanevi_koleksiyon',
    title: 'Efsanelerin Mirasçısı',
    description: 'Envanterine Efsanevi veya Kadim Titan nadirliğinde bir eşya kat.',
    icon: `${EMOJIS.nadir}${EMOJIS.aether}`,
    goldReward: 800,
    xpReward: 600,
    aetherReward: 2,
    condition: (u) => (u.legendary_found || 0) >= 1
  }
];

// Günlük Görevleri Hazırlar veya Getirir
export function getOrCreateDailyQuests(userId: string) {
  const today = new Date().toISOString().split('T')[0];
  let quests = db.prepare('SELECT * FROM daily_quests WHERE user_id = ? AND created_date = ?').all(userId, today) as any[];

  if (quests.length === 0) {
    // 3 Yeni Günlük Görev Ata
    const templateQuests = [
      {
        type: 'kill_monster',
        title: 'Çorak Toprakların Temizliği (5 Yaratık Avla)',
        target: 5,
        gold: 150,
        xp: 120,
        aether: 0
      },
      {
        type: 'clear_dungeon',
        title: 'Titan Lahiti Akını (1 Zindan Temizle)',
        target: 1,
        gold: 250,
        xp: 200,
        aether: 1
      },
      {
        type: 'win_duel',
        title: 'Şeref Meydanı (2 Düello Yap)',
        target: 2,
        gold: 180,
        xp: 150,
        aether: 0
      }
    ];

    for (const q of templateQuests) {
      db.prepare(`
        INSERT INTO daily_quests (user_id, quest_type, title, target_count, current_count, gold_reward, xp_reward, aether_reward, completed, claimed, created_date)
        VALUES (?, ?, ?, ?, 0, ?, ?, ?, 0, 0, ?)
      `).run(userId, q.type, q.title, q.target, q.gold, q.xp, q.aether, today);
    }

    quests = db.prepare('SELECT * FROM daily_quests WHERE user_id = ? AND created_date = ?').all(userId, today) as any[];
  }

  return quests;
}

// Görev İlerlemesini Artırır
export function incrementQuestProgress(userId: string, questType: string, amount = 1) {
  const today = new Date().toISOString().split('T')[0];
  const activeQuests = db.prepare(`
    SELECT * FROM daily_quests 
    WHERE user_id = ? AND quest_type = ? AND created_date = ? AND completed = 0
  `).all(userId, questType, today) as any[];

  for (const q of activeQuests) {
    const newCount = q.current_count + amount;
    const isCompleted = newCount >= q.target_count ? 1 : 0;
    db.prepare(`
      UPDATE daily_quests 
      SET current_count = ?, completed = ? 
      WHERE id = ?
    `).run(newCount, isCompleted, q.id);
  }
}

// Başarımları Kontrol Eder ve Açılanları Döner
export function checkAchievements(userId: string): Achievement[] {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
  if (!user) return [];

  const unlockedNow: Achievement[] = [];
  const existing = (db.prepare('SELECT achievement_id FROM player_achievements WHERE user_id = ?').all(userId) as any[])
    .map(r => r.achievement_id);

  for (const ach of ACHIEVEMENTS) {
    if (!existing.includes(ach.id) && ach.condition(user)) {
      // Kilidi Aç
      const now = Math.floor(Date.now() / 1000);
      db.prepare(`
        INSERT INTO player_achievements (user_id, achievement_id, unlocked_at)
        VALUES (?, ?, ?)
      `).run(userId, ach.id, now);

      // Ödülü ver
      db.prepare(`
        UPDATE users 
        SET gold = gold + ?, xp = xp + ?, aether = aether + ?
        WHERE id = ?
      `).run(ach.goldReward, ach.xpReward, ach.aetherReward, userId);

      unlockedNow.push(ach);
    }
  }

  return unlockedNow;
}
