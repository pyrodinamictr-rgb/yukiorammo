import { Message, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import db from '../database';
import { CLASSES } from '../constants/classes';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handleIncele(message: Message) {
  const targetUser = message.mentions.users.first();

  if (!targetUser) {
    return message.reply({ content: 'İncelemek istediğin savaşçıyı etiketlemelisin! Örnek: `!incele @kullanici`' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUser.id) as any;

  if (!user || !user.faction) {
    return message.reply({ content: `**${targetUser.username}** henüz Vaelkrag topraklarına kan yemini etmemiş bir yabancı!` });
  }

  const isDemir = user.faction === 'demir';
  const factionName = isDemir ? `${EMOJIS.demir} Demir Tacı Lejyonu` : `${EMOJIS.golge} Kara Miras Paktı`;
  const factionColor = isDemir ? '#ff3b30' : '#af52de';

  const userClass = user.class && CLASSES[user.class] ? CLASSES[user.class] : null;
  const classText = userClass ? `${EMOJIS[userClass.id] || EMOJIS.savasci} ${userClass.name}` : 'Çırak';

  // Kuşanılan Eşyalar
  const equippedItems = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND equipped = 1').all(targetUser.id) as any[];
  const weapon = equippedItems.find(i => i.item_type === 'silah');
  const armor = equippedItems.find(i => i.item_type === 'zirh');
  const ring = equippedItems.find(i => i.item_type === 'yuzuk');
  const talisman = equippedItems.find(i => i.item_type === 'tilsim');

  const gearText = [
    `• ${EMOJIS.kilic} Silah: **${weapon ? `${weapon.item_name} (+${weapon.tier || 0})` : 'Boş'}** ${weapon ? `*(+${weapon.atk_bonus} ATK)*` : ''}`,
    `• ${EMOJIS.zirh} Zırh: **${armor ? `${armor.item_name} (+${armor.tier || 0})` : 'Boş'}** ${armor ? `*(+${armor.def_bonus} DEF)*` : ''}`,
    `• ${EMOJIS.yuzuk} Yüzük: **${ring ? ring.item_name : 'Yok'}** ${ring ? `*(+${ring.atk_bonus || ring.hp_bonus})*` : ''}`,
    `• ${EMOJIS.tilsim} Tılsım: **${talisman ? talisman.item_name : 'Yok'}** ${talisman ? `*(+${talisman.def_bonus || talisman.atk_bonus})*` : ''}`
  ].join('\n');

  const bannerPath = await generateBanner('envanter');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const embed = new EmbedBuilder()
    .setColor(factionColor)
    .setTitle(`${EMOJIS.koleksiyon} SAVAŞÇI İNCELEME: ${targetUser.username.toUpperCase()}`)
    .setThumbnail(targetUser.displayAvatarURL({ size: 128 }))
    .setDescription(
      `🚩 **Sancak:** \`${factionName}\`\n` +
      `🛡️ **Uzmanlık Sınıfı:** \`${classText}\`\n` +
      `${EMOJIS.seviye} **Seviye:** \`${user.level}\` • **XP:** \`${user.xp} / ${user.level * 100}\`\n\n` +
      `### 📊 Savaş Nitelikleri\n` +
      `• ${EMOJIS.hp} Can: \`${user.hp} / ${user.max_hp} HP\`\n` +
      `• ${EMOJIS.atk} Saldırı Gücü: \`${user.atk}\` | ${EMOJIS.def} Savunma: \`${user.def}\`\n` +
      `• ${EMOJIS.crit} Kritik Şansı: \`%${user.crit.toFixed(1)}\`\n` +
      `• ${EMOJIS.str} STR: \`${user.str}\` | ${EMOJIS.int} INT: \`${user.int}\` | ${EMOJIS.dex} DEX: \`${user.dex}\` | ${EMOJIS.vit} VIT: \`${user.vit}\`\n\n` +
      `### ${EMOJIS.zirh} Kuşanılan Teçhizatlar\n${gearText}\n\n` +
      `### ${EMOJIS.zafer} Savaş Kayıtları\n` +
      `• ${EMOJIS.kurt} Katledilen Canavarlar: \`${user.monsters_killed || 0}\`\n` +
      `• ${EMOJIS.zindan} Temizlenen Zindanlar: \`${user.dungeons_cleared || 0}\`\n` +
      `• ${EMOJIS.duello} Düello Skoru: \`${user.duels_won || 0}G / ${user.duels_lost || 0}M\``
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Yukiora MMO • Savaşçı Teftiş Paneli' });

  return message.reply({ embeds: [embed], files: [attachment] });
}
