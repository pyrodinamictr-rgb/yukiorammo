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
import { getOrCreateDailyQuests } from '../systems/progressSystem';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handleGorev(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Görevleri görüntülemeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  const renderQuestPanel = () => {
    const quests = getOrCreateDailyQuests(userId);
    const isDemir = user.faction === 'demir';

    const questListText = quests.map((q, idx) => {
      const statusIcon = q.claimed ? `${EMOJIS.onay} *(Ödül Alındı)*` : q.completed ? '🎉 **[TAMAMLANDI!]**' : `${EMOJIS.yenile} **(${q.current_count}/${q.target_count})**`;
      let rewards = [`+${q.gold_reward} Altın`, `+${q.xp_reward} XP`];
      if (q.aether_reward > 0) rewards.push(`+${q.aether_reward} Aether`);

      return (
        `### ${idx + 1}. ${q.title}\n` +
        `• Durum: ${statusIcon}\n` +
        `• Ödül: \`${rewards.join(', ')}\``
      );
    }).join('\n\n');

    const embed = new EmbedBuilder()
      .setColor(isDemir ? '#ff3b30' : '#af52de')
      .setTitle(`${EMOJIS.gorev || EMOJIS.parsomen} GÜNLÜK GÖREVLER: ${message.author.username.toUpperCase()}`)
      .setDescription(
        `Her gün gece yarısı yenilenen günlük görevleri tamamlayarak ekstra Kül Altını, XP ve İlahi İlik kazanabilirsin.\n\n` +
        questListText +
        `\n\n──────────────────────────────\n` +
        `*Tamamladığın görevlerin ödüllerini aşağıdaki butonlardan toplayabilirsin:*`
      )
      .setFooter({ text: 'Görevler her gün sıfırlanır • Yukiora MMO' });

    // Ödül alma butonları
    const claimable = quests.filter(q => q.completed === 1 && q.claimed === 0);
    const buttons = quests.map((q, idx) => (
      new ButtonBuilder()
        .setCustomId(`claim_quest_${q.id}`)
        .setLabel(`Görev ${idx + 1} Ödülü`)
        .setEmoji(EMOJIS.parsomen)
        .setStyle(q.completed && !q.claimed ? ButtonStyle.Success : ButtonStyle.Secondary)
        .setDisabled(!q.completed || q.claimed === 1)
    ));

    embed.setImage('attachment://banner.png');
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);
    return { embed, row, quests };
  };

  const bannerPath = await generateBanner('gorev');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed, row } = renderQuestPanel();
  const qMsg = await message.reply({
    embeds: [embed],
    components: [row],
    files: [attachment]
  });

  const collector = qMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 90000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: `${EMOJIS.olum} Bu senin görev panelin değil!`, ephemeral: true }).catch(() => {});
      return;
    }

    collector.resetTimer({ time: 90000 });

    const questId = parseInt(interaction.customId.replace('claim_quest_', ''), 10);
    const targetQuest = db.prepare('SELECT * FROM daily_quests WHERE id = ? AND user_id = ?').get(questId, userId) as any;

    if (!targetQuest || targetQuest.claimed === 1 || targetQuest.completed === 0) {
      await interaction.reply({ content: `${EMOJIS.olum} Bu görev henüz tamamlanmadı veya ödülü zaten alındı!`, ephemeral: true });
      return;
    }

    // Ödülü ver ve claimed = 1 yap (Atomik çift ödül engeli)
    const claimRes = db.prepare('UPDATE daily_quests SET claimed = 1 WHERE id = ? AND claimed = 0 AND completed = 1').run(questId);
    if (claimRes.changes === 0) {
      await interaction.reply({ content: `${EMOJIS.olum} Bu görevin ödülü zaten alındı!`, ephemeral: true });
      return;
    }

    db.prepare(`
      UPDATE users 
      SET gold = gold + ?, xp = xp + ?, aether = aether + ?
      WHERE id = ?
    `).run(targetQuest.gold_reward, targetQuest.xp_reward, targetQuest.aether_reward, userId);

    const { embed: updatedEmbed, row: updatedRow } = renderQuestPanel();
    await interaction.update({
      embeds: [updatedEmbed],
      components: [updatedRow]
    });

    await interaction.followUp({
      content: `🎉 Görev ödülünü topladın: \`+${targetQuest.gold_reward}\` Altın, \`+${targetQuest.xp_reward}\` XP${targetQuest.aether_reward > 0 ? `, +${targetQuest.aether_reward} Aether` : ''}!`,
      ephemeral: true
    });
  });
}
