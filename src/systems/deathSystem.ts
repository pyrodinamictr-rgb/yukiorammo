import { Guild, EmbedBuilder } from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { safeDescription } from '../utils/format';

export interface DeathResolution {
  survived: boolean;
  itemUsed?: 'kul_muskasi' | 'olumsuzluk_muhru';
  itemName?: string;
  reviveHp: number;
  combatMessage: string;
}

export async function processPlayerDeath(
  userId: string,
  guild: Guild | null,
  effectiveMaxHp: number
): Promise<DeathResolution> {
  // 1. Önce Kül Muskası (Ruh Sigortası) kontrol edilir (1. Kademe Kurtuluş)
  const charm = db.prepare(`
    SELECT * FROM inventory 
    WHERE user_id = ? AND (item_name LIKE '%Kül Muskası%' OR item_name LIKE '%Ruh Sigortası%')
    LIMIT 1
  `).get(userId) as any;

  if (charm) {
    if (charm.quantity && charm.quantity > 1) {
      db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(charm.id);
    } else {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(charm.id);
    }

    const reviveHp = Math.max(30, Math.floor(effectiveMaxHp * 0.35));
    db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(reviveHp, userId);

    return {
      survived: true,
      itemUsed: 'kul_muskasi',
      itemName: charm.item_name,
      reviveHp,
      combatMessage: `${EMOJIS.yurek || '🛡️'} **KÜL MUSKASI PARAM PARÇA OLDU!** Tılsım senin yerine can verdi, ölümün pençesinden son anda çekilip \`+${reviveHp} HP\` ile hayata döndün!`
    };
  }

  // 2. Çok nadir bulunan Kadim Ölümsüzlük Mührü kontrol edilir (2. Kademe Kurtuluş)
  const seal = db.prepare(`
    SELECT * FROM inventory 
    WHERE user_id = ? AND item_name LIKE '%Ölümsüzlük Mührü%'
    LIMIT 1
  `).get(userId) as any;

  if (seal) {
    if (seal.quantity && seal.quantity > 1) {
      db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(seal.id);
    } else {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(seal.id);
    }

    const reviveHp = Math.max(50, Math.floor(effectiveMaxHp * 0.50));
    db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(reviveHp, userId);

    return {
      survived: true,
      itemUsed: 'olumsuzluk_muhru',
      itemName: seal.item_name,
      reviveHp,
      combatMessage: `🌟 **KADİM ÖLÜMSÜZLÜK MÜHRÜ IŞILDADI!** Titanların ilahi kanı damarlarında infilak etti! Ecel hükmü yırtıldı ve \`+${reviveHp} HP\` ile ayağa fırladın!`
    };
  }

  // 3. HİÇBİR KURTARICI EŞYA YOK: KESİN ÖLÜM (PERMADEATH)
  // Envanteri tamamen temizle
  db.prepare('DELETE FROM inventory WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM daily_quests WHERE user_id = ?').run(userId);

  // Karakteri sıfırla (Level 1, temel değerler, 50 altın, fraksiyon ve sınıf sıfır)
  db.prepare(`
    UPDATE users 
    SET level = 1, xp = 0, hp = 100, max_hp = 100, gold = 50, aether = 0,
        str = 10, int = 10, dex = 10, vit = 10, atk = 20, def = 8, crit = 5.0,
        stat_points = 0, class = NULL, faction = NULL, rules_accepted = 1, tutorial_step = 2,
        monsters_killed = 0, dungeons_cleared = 0, duels_won = 0, duels_lost = 0
    WHERE id = ?
  `).run(userId);

  // Discord Sunucusundaki Fraksiyon Rollerini Otomatik Geri Çek
  if (guild) {
    try {
      const member = await guild.members.fetch(userId).catch(() => null);
      if (member) {
        const demirRole = guild.roles.cache.find(r => r.name === 'Demir Tacı Lejyonu');
        const golgeRole = guild.roles.cache.find(r => r.name === 'Kara Miras Paktı');
        if (demirRole && member.roles.cache.has(demirRole.id)) {
          await member.roles.remove(demirRole).catch(() => {});
        }
        if (golgeRole && member.roles.cache.has(golgeRole.id)) {
          await member.roles.remove(golgeRole).catch(() => {});
        }
      }
    } catch (_) {}
  }

  return {
    survived: false,
    reviveHp: 0,
    combatMessage: `☠️ **KESİN ÖLÜM! RUHUN EBEDİ KÜLE DÖNÜŞTÜ!** Çantanda seni ecelden koruyacak hiçbir Diriliş Tılsımı veya Kadim Mühür yoktu!`
  };
}

export function buildPermadeathEmbed(username: string, killerName: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor('#000000')
    .setTitle(`☠️ KESİN ÖLÜM: ${killerName.toUpperCase()} SENİ KATLETTİ!`)
    .setDescription(
      safeDescription(
        `**${username}**, vahşi topraklarda can verdin ve ruhun ebediyen küle dönüştü!\n\n` +
        `🛡️ **Ölümden Kurtulma Durumu:**\n` +
        `Çantanda seni ecelden kurtaracak **Kül Muskası** veya **Kadim Ölümsüzlük Mührü** bulunmuyordu!\n\n` +
        `🔥 **Karakter Kaybı Gerçekleşti:**\n` +
        `• Tüm teçhizatların, zırhların ve birikmiş altının yağmalandı (silindi).\n` +
        `• Seviyen ve niteliklerin sıfırlandı (Seviye 1).\n` +
        `• Fraksiyon bağın koptu ve Discord rolün **otomatik olarak geri çekildi**.\n\n` +
        `──────────────────────────────\n` +
        `👉 Küllerinden yeniden doğup yeni bir savaşçı yaratmak için: \`!basla\``,
        3900
      )
    )
    .setImage('attachment://monster.png')
    .setFooter({ text: 'Vaelkrag Kan Yasaları • Hardcore RPG Permadeath Sistemi' });
}
