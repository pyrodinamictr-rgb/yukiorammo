import { Message, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handleSkorbord(message: Message) {
  const stats = db.prepare('SELECT * FROM faction_stats').all() as any[];
  const demirStat = stats.find(s => s.faction === 'demir') || { score: 0, kills: 0 };
  const golgeStat = stats.find(s => s.faction === 'golge') || { score: 0, kills: 0 };

  // Üye sayıları
  const demirCount = (db.prepare("SELECT COUNT(*) as count FROM users WHERE faction = 'demir'").get() as any)?.count || 0;
  const golgeCount = (db.prepare("SELECT COUNT(*) as count FROM users WHERE faction = 'golge'").get() as any)?.count || 0;

  const totalScore = (demirStat.score + golgeStat.score) || 1;
  const demirPercent = Math.round((demirStat.score / totalScore) * 100);
  const golgePercent = 100 - demirPercent;

  const leading = demirStat.score > golgeStat.score 
    ? `${EMOJIS.demir} Demir Tacı Lejyonu savaşı önde götürüyor!` 
    : golgeStat.score > demirStat.score 
      ? `${EMOJIS.golge} Kara Miras Paktı cephede üstünlük sağladı!` 
      : 'Savaş tam bir denge içinde!';

  const bannerPath = await generateBanner('skorbord');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const embed = new EmbedBuilder()
    .setColor('#d4af37')
    .setTitle(`${EMOJIS.zafer} VAELKRAG BÜYÜK SAVAŞ SKORBORDU`)
    .setDescription(
      `**Mevcut Durum:**\n${leading}\n\n` +
      `${EMOJIS.demir} **DEMİR TACI LEJYONU**\n` +
      `• Savaş Puanı: \`${demirStat.score}\` (%${demirPercent})\n` +
      `• Katledilen Düşman: \`${demirStat.kills}\`\n` +
      `• Kayıtlı Savaşçı: \`${demirCount}\` Nefer\n\n` +
      `${EMOJIS.golge} **KARA MİRAS PAKTI**\n` +
      `• Savaş Puanı: \`${golgeStat.score}\` (%${golgePercent})\n` +
      `• Katledilen Düşman: \`${golgeStat.kills}\`\n` +
      `• Kayıtlı Savaşçı: \`${golgeCount}\` Nefer\n\n` +
      `──────────────────────────────\n` +
      `*Fraksiyonuna puan kazandırmak için karşı tarafla \`!duello\` at veya çorak topraklarda \`!av\` yap!*`
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Vaelkrag Savaş Günlükleri' });

  return message.reply({ embeds: [embed], files: [attachment] });
}
