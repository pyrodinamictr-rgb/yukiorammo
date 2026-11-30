import { Message, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import db from '../database';
import { ACHIEVEMENTS } from '../systems/progressSystem';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handleBasarim(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Başarımlarını görmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  const unlocked = db.prepare('SELECT * FROM player_achievements WHERE user_id = ?').all(userId) as any[];
  const unlockedIds = unlocked.map(u => u.achievement_id);

  const isDemir = user.faction === 'demir';

  const achievementListText = ACHIEVEMENTS.map(ach => {
    const isUnlocked = unlockedIds.includes(ach.id);
    const mark = isUnlocked ? `${EMOJIS.zafer} **[AÇILDI]**` : '🔒 *(Kilitli)*';
    return (
      `### ${ach.icon} ${ach.title} — ${mark}\n` +
      `• *${ach.description}*\n` +
      `• Ödül: \`+${ach.goldReward}\` ${EMOJIS.altin} Altın, \`+${ach.xpReward}\` XP${ach.aetherReward > 0 ? `, \`+${ach.aetherReward}\` ${EMOJIS.aether} Aether` : ''}`
    );
  }).join('\n\n');

  const bannerPath = await generateBanner('basarim');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const embed = new EmbedBuilder()
    .setColor(isDemir ? '#ff3b30' : '#af52de')
    .setTitle(`${EMOJIS.basarim} VAELKRAG BAŞARIMLARI: ${message.author.username.toUpperCase()}`)
    .setDescription(
      `Vaelkrag topraklarında gerçekleştirdiğin efsanevi kahramanlıklar:\n\n` +
      `${EMOJIS.yildiz} **İlerleme:** \`${unlocked.length} / ${ACHIEVEMENTS.length}\` Başarım Tamamlandı\n\n` +
      achievementListText
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Her başarım kalıcı unvan ve zenginlik kazandırır • Yukiora MMO' });

  return message.reply({ embeds: [embed], files: [attachment] });
}
