import { Message, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handlePvpSkor(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'PvP skorunu görmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  const wins = user.duels_won || 0;
  const losses = user.duels_lost || 0;
  const total = wins + losses;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
  const streak = user.pvp_win_streak || 0;
  const maxStreak = user.pvp_max_streak || 0;

  // En iyi 5 Gladyatör Sıralaması
  const topGladiators = db.prepare(`
    SELECT username, faction, duels_won, duels_lost, pvp_max_streak 
    FROM users 
    WHERE (duels_won + duels_lost) > 0
    ORDER BY duels_won DESC, pvp_max_streak DESC 
    LIMIT 5
  `).all() as any[];

  const leaderboardText = topGladiators.length > 0
    ? topGladiators.map((g, idx) => {
        const medal = idx === 0 ? EMOJIS.tac : idx === 1 ? EMOJIS.madalya : idx === 2 ? EMOJIS.yildiz : `**${idx + 1}.**`;
        const factionIcon = g.faction === 'demir' ? EMOJIS.demir : EMOJIS.golge;
        const totalFights = g.duels_won + g.duels_lost;
        const rate = Math.round((g.duels_won / totalFights) * 100);
        return `${medal} ${factionIcon} **${g.username}** ➔ \`${g.duels_won}\` Zafer (%${rate}) • Max Seri: \`${g.pvp_max_streak || 0}\``;
      }).join('\n')
    : '*Henüz arenada dövüşmüş bir gladyatör bulunmuyor.*';

  const bannerPath = await generateBanner('pvpskor');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const embed = new EmbedBuilder()
    .setColor(user.faction === 'demir' ? '#ff3b30' : '#af52de')
    .setTitle(`${EMOJIS.duello} VAELKRAG PVP & ARENA ŞEREF KARTI`)
    .setDescription(
      `### 👤 Gladyatör: **${message.author.username}**\n` +
      `${EMOJIS.demir} **Fraksiyon:** ${user.faction === 'demir' ? `${EMOJIS.demir} Demir Tacı Lejyonu` : `${EMOJIS.golge} Kara Miras Paktı`}\n\n` +
      `📊 **DÜELLO İSTATİSTİKLERİ:**\n` +
      `• ${EMOJIS.duello} **Toplam Maç:** \`${total}\`\n` +
      `• ${EMOJIS.zafer} **Galibiyet:** \`${wins}\`\n` +
      `• ${EMOJIS.olum} **Mağlubiyet:** \`${losses}\`\n` +
      `• ${EMOJIS.yildiz} **Kazanma Oranı:** \`%${winRate}\`\n` +
      `• ${EMOJIS.ates} **Mevcut Seri:** \`${streak}\` Maç\n` +
      `• ${EMOJIS.tac} **En Yüksek Seri:** \`${maxStreak}\` Maç\n\n` +
      `──────────────────────────────\n` +
      `### ${EMOJIS.zafer} ARENA ŞAMPİYONLARI (TOP 5)\n` +
      leaderboardText
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Yukiora MMO • Meydan okumak için: !duello @oyuncu' });

  return message.reply({ embeds: [embed], files: [attachment] });
}
