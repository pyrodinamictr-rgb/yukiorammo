import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ComponentType,
  AttachmentBuilder 
} from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

type LeaderboardCategory = 'level' | 'gold' | 'monsters' | 'dungeons' | 'duels';

export async function handleLiderlik(message: Message) {
  let activeCategory: LeaderboardCategory = 'level';

  const renderLeaderboardEmbed = (category: LeaderboardCategory) => {
    let title = '';
    let query = '';
    let valFormatter = (u: any) => '';

    switch (category) {
      case 'level':
        title = `${EMOJIS.seviye} EN YÜKSEK SEVİYELİ SAVAŞÇILAR`;
        query = 'SELECT username, faction, level, xp FROM users ORDER BY level DESC, xp DESC LIMIT 10';
        valFormatter = (u) => `Seviye ${u.level} *(${u.xp} XP)*`;
        break;
      case 'gold':
        title = `${EMOJIS.altin} VAELKRAG’IN EN ZENGİN FANİLERİ`;
        query = 'SELECT username, faction, gold FROM users ORDER BY gold DESC LIMIT 10';
        valFormatter = (u) => `\`${u.gold}\` ${EMOJIS.altin} Kül Altını`;
        break;
      case 'monsters':
        title = `${EMOJIS.kurt} EN ÇOK YARATIK KATLEDEN AVLANMA USTALARI`;
        query = 'SELECT username, faction, monsters_killed FROM users ORDER BY monsters_killed DESC LIMIT 10';
        valFormatter = (u) => `\`${u.monsters_killed || 0}\` Canavar`;
        break;
      case 'dungeons':
        title = `${EMOJIS.zindan} EN FAZLA TİTAN ZİNDANI TEMİZLEYENLER`;
        query = 'SELECT username, faction, dungeons_cleared FROM users ORDER BY dungeons_cleared DESC LIMIT 10';
        valFormatter = (u) => `\`${u.dungeons_cleared || 0}\` Zindan`;
        break;
      case 'duels':
        title = `${EMOJIS.duello} ARENA ŞAMPİYONLARI (DÜELLO GALİPLERİ)`;
        query = 'SELECT username, faction, duels_won, duels_lost FROM users ORDER BY duels_won DESC LIMIT 10';
        valFormatter = (u) => `\`${u.duels_won || 0}\` Zafer *(${u.duels_lost || 0} Yenilgi)*`;
        break;
    }

    const topPlayers = db.prepare(query).all() as any[];

    const listText = topPlayers.length > 0
      ? topPlayers.map((p, idx) => {
          const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `**${idx + 1}.**`;
          const factionBadge = p.faction === 'demir' ? EMOJIS.demir : p.faction === 'golge' ? EMOJIS.golge : '⚪';
          return `${medal} ${factionBadge} **${p.username}** ➔ ${valFormatter(p)}`;
        }).join('\n\n')
      : '*Henüz bu kategoride kayıtlı savaşçı bulunmuyor.*';

    const embed = new EmbedBuilder()
      .setColor('#d4af37')
      .setTitle(`${EMOJIS.zafer || '🏆'} VAELKRAG LİDERLİK TABLOSU`)
      .setDescription(
        safeDescription(
          `### ${title}\n\n` +
          listText +
          `\n\n──────────────────────────────\n` +
          `*Aşağıdaki butonlara tıklayarak farklı sıralama kategorilerini inceleyebilirsin:*`,
          3900
        )
      )
      .setFooter({ text: 'Yukiora MMO • Canlı Sunucu Sıralaması' });

    embed.setImage('attachment://banner.png');

    // Kategori Butonları
    const b1 = new ButtonBuilder().setCustomId('lb_level').setLabel('Seviye').setEmoji(EMOJIS.seviye || '⭐').setStyle(category === 'level' ? ButtonStyle.Primary : ButtonStyle.Secondary);
    const b2 = new ButtonBuilder().setCustomId('lb_gold').setLabel('Zenginlik').setEmoji(EMOJIS.altin || '🪙').setStyle(category === 'gold' ? ButtonStyle.Primary : ButtonStyle.Secondary);
    const b3 = new ButtonBuilder().setCustomId('lb_monsters').setLabel('Avcılar').setEmoji(EMOJIS.kurt || '🐺').setStyle(category === 'monsters' ? ButtonStyle.Primary : ButtonStyle.Secondary);
    const b4 = new ButtonBuilder().setCustomId('lb_dungeons').setLabel('Zindanlar').setEmoji(EMOJIS.zindan || '🏰').setStyle(category === 'dungeons' ? ButtonStyle.Primary : ButtonStyle.Secondary);
    const b5 = new ButtonBuilder().setCustomId('lb_duels').setLabel('Arenalar').setEmoji(EMOJIS.duello || '⚔️').setStyle(category === 'duels' ? ButtonStyle.Primary : ButtonStyle.Secondary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(b1, b2, b3, b4, b5);
    return { embed, row };
  };

  const bannerPath = await generateBanner('pvpskor');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed, row } = renderLeaderboardEmbed(activeCategory);
  const lbMsg = await message.reply({
    embeds: [embed],
    components: [row],
    files: [attachment]
  });

  const collector = lbMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 90000
  });

  collector.on('collect', async (interaction) => {
    collector.resetTimer({ time: 90000 });
    switch (interaction.customId) {
      case 'lb_level': activeCategory = 'level'; break;
      case 'lb_gold': activeCategory = 'gold'; break;
      case 'lb_monsters': activeCategory = 'monsters'; break;
      case 'lb_dungeons': activeCategory = 'dungeons'; break;
      case 'lb_duels': activeCategory = 'duels'; break;
    }

    const { embed: newEmbed, row: newRow } = renderLeaderboardEmbed(activeCategory);
    await interaction.update({
      embeds: [newEmbed],
      components: [newRow]
    });
  });
}
