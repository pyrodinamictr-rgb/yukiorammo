import { Message, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import db from '../database';
import { isUserInCombat } from '../utils/combatLock';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handleDinlen(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Dinlenmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  // Savaş sırasında dinlenme engeli
  if (isUserInCombat(userId)) {
    return message.reply({ content: `${EMOJIS.kilic} **Savaşın ortasında kamp ateşi yakamazsın fani!** Önce mevcut dövüşünü bitir.` });
  }

  if (user.hp >= user.max_hp) {
    return message.reply({ content: `${EMOJIS.hp} Zaten canın tamamen dolu! Kılıcını çek ve ava çık: \`!av\`` });
  }

  const now = Math.floor(Date.now() / 1000);
  const cooldown = 60; // 60 saniye dinlenme bekleme süresi
  const lastRest = user.last_rest || 0;

  if (now - lastRest < cooldown) {
    const kalan = cooldown - (now - lastRest);
    return message.reply({
      content: `${EMOJIS.yenile} Kamp ateşi henüz söndü! Tekrar dinlenmek için **${kalan}** saniye beklemelisin.\n*(Veya acil durum için çantandan iksir içebilirsin: \`!envanter\`)*`
    });
  }

  // Canı tamamen yenile ve last_rest kaydet
  db.prepare('UPDATE users SET hp = max_hp, last_rest = ? WHERE id = ?').run(now, userId);

  const isDemir = user.faction === 'demir';
  const bannerPath = await generateBanner('dinlen');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const embed = new EmbedBuilder()
    .setColor(isDemir ? '#ff9800' : '#9c27b0')
    .setTitle(isDemir ? `${EMOJIS.dinlen || EMOJIS.ates} Akkor Ocakta Dinlenme` : `${EMOJIS.dinlen || '🌙'} Sis Gölgesinde Meditasyon`)
    .setDescription(
      isDemir
        ? `**${message.author.username}**, Akkor Hisar'ın sıcak ocaklarının başında yaralarını erimiş közlerle dağladın. Yaraların kapandı!`
        : `**${message.author.username}**, Suskun Kuleler'in mor sisinde derin bir uykuya daldın. Gölgeler ruhunu ve bedenini yeniledi!`
    )
    .addFields(
      { name: `${EMOJIS.hp} Can Durumu`, value: `\`${user.max_hp} / ${user.max_hp} HP\` (%100 Yenilendi)`, inline: true }
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Yenilendin! Şimdi çorak topraklara dönme vakti: !av' });

  return message.reply({ embeds: [embed], files: [attachment] });
}
