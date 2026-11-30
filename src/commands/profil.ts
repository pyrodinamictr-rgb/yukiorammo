import { Message, AttachmentBuilder } from 'discord.js';
import db from '../database';
import { generateProfileCard } from '../services/canvasService';

export async function handleProfil(message: Message) {
  const targetUser = message.mentions.users.first() || message.author;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUser.id) as any;

  if (!user || !user.faction) {
    const isSelf = targetUser.id === message.author.id;
    return message.reply({
      content: isSelf 
        ? 'Henüz bir fraksiyona katılmadın fani! Başlamak için `!basla` yazmalısın.' 
        : 'Bu fani henüz hiçbir sancağa kan yemini etmemiş!'
    });
  }

  const avatarUrl = targetUser.displayAvatarURL({ extension: 'png', size: 256 });

  try {
    const cardBuffer = await generateProfileCard(user, avatarUrl);
    const attachment = new AttachmentBuilder(cardBuffer, { name: 'profil-karti.png' });

    const activePet = db.prepare('SELECT * FROM user_pets WHERE user_id = ? AND active = 1').get(user.id) as any;
    let replyContent = undefined;
    if (activePet) {
      replyContent = `🐾 **Aktif Yoldaş:** **${activePet.custom_name || activePet.name}** [Lv.${activePet.level}] — Mutluluk: \`%${activePet.happiness}\` | Detaylar: \`!pet\``;
    }

    return message.reply({
      content: replyContent,
      files: [attachment]
    });
  } catch (err) {
    console.error('Profil kartı oluşturma hatası:', err);
    return message.reply({ content: 'Profil kartı oluşturulurken bir hata oluştu!' });
  }
}
