import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  AttachmentBuilder 
} from 'discord.js';
import db from '../database';
import { GAME_BALANCE } from '../config/gameBalance';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handleGelistir(message: Message) {
  const userId = message.author.id;
  let user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Demirci ocağını kullanmadan önce bir fraksiyona katılmalısın: `!basla`' });
  }

  // Geliştirilebilir eşyalar (silah ve zırhlar, max +5 değilse)
  const items = db.prepare(`
    SELECT * FROM inventory 
    WHERE user_id = ? AND item_type IN ('silah', 'zirh') AND tier < 5
  `).all(userId) as any[];

  if (items.length === 0) {
    return message.reply({ content: '⚒️ Demirciye sokabileceğin geliştirilebilir bir silah veya zırhın yok (veya hepsi maksimum +5 seviyesinde)!' });
  }

  let selectedItem: any = items[0];

  const renderUpgradeEmbed = (item: any, currentUser: any) => {
    const nextTier = item.tier + 1;
    const tierConfig = GAME_BALANCE.UPGRADE.tiers[nextTier - 1];

    const embed = new EmbedBuilder()
      .setColor('#ff9800')
      .setTitle(`${EMOJIS.demirci || '⚒️'} AKKOR DEMİRCİ OCAĞI (EŞYA GELİŞTİRME)`)
      .setDescription(
        `Hoş geldin savaşçı! Bu ocakta silahlarını ve zırhlarını Kül Altını ve İlahi İlik (Aether) kullanarak dövebilirsin.\n\n` +
        `${EMOJIS.altin} **Mevcut Altın:** \`${currentUser.gold}\` | ${EMOJIS.aether} **Mevcut Aether:** \`${currentUser.aether}\` Damla\n\n` +
        `### ${EMOJIS.kilic} Seçilen Eşya: **${item.item_name} (+${item.tier})**\n` +
        `• Mevcut Değerler: \`+${item.atk_bonus} ATK, +${item.def_bonus} DEF, +${item.hp_bonus} HP\`\n` +
        `• Nadirlik: \`${item.rarity || 'Yaygın'}\` ${item.equipped ? '*(Şu Anda Kuşanılı)*' : ''}\n\n` +
        `### ${EMOJIS.ates} Geliştirme Hedefi: **+${nextTier} Seviye**\n` +
        `• Gerekli Altın: \`${tierConfig.costGold}\` Altın\n` +
        `• Gerekli Aether: \`${tierConfig.costAether}\` Damla\n` +
        `• **Başarı Şansı:** \`%${tierConfig.successChance}\`\n` +
        `• Yeni Güç Artışı: \`x${tierConfig.statBonusMultiplier}\` Katı Stat Bonusu\n\n` +
        `──────────────────────────────\n` +
        `*Geliştirmek için aşağıdaki butona tıkla veya menüden başka bir eşya seç:*`
      )
      .setFooter({ text: 'Yukiora MMO • Başarısızlıkta eşya silinmez' });

    // Seçim Menüsü
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('select_upgrade_item')
      .setPlaceholder('Geliştirmek istediğin eşyayı seç...');

    items.forEach(it => {
      selectMenu.addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel(`${it.item_name} (+${it.tier})`)
          .setDescription(`+${it.atk_bonus} ATK, +${it.def_bonus} DEF | ${it.rarity || 'Yaygın'}`)
          .setValue(it.id.toString())
      );
    });

    // Geliştir Butonu
    const canAfford = currentUser.gold >= tierConfig.costGold && currentUser.aether >= tierConfig.costAether;
    const upgradeBtn = new ButtonBuilder()
      .setCustomId('do_upgrade')
      .setLabel(`Ocağa Sür (+${nextTier})`)
      .setEmoji(EMOJIS.demirci || '🔨')
      .setStyle(canAfford ? ButtonStyle.Success : ButtonStyle.Secondary)
      .setDisabled(!canAfford);

    embed.setImage('attachment://banner.png');

    const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(upgradeBtn);

    return { embed, rows: [row1, row2] };
  };

  const bannerPath = await generateBanner('uret');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed, rows } = renderUpgradeEmbed(selectedItem, user);
  const forgeMsg = await message.reply({
    embeds: [embed],
    components: rows,
    files: [attachment]
  });

  const collector = forgeMsg.createMessageComponentCollector({
    time: 90000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: 'Bu senin ocağın değil fani!', ephemeral: true }).catch(() => {});
      return;
    }

    collector.resetTimer({ time: 90000 });

    let freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

    // Eşya Seçimi
    if (interaction.isStringSelectMenu() && interaction.customId === 'select_upgrade_item') {
      const chosenId = parseInt(interaction.values[0], 10);
      const found = items.find(i => i.id === chosenId);
      if (found) {
        selectedItem = found;
        const { embed: updatedEmbed, rows: updatedRows } = renderUpgradeEmbed(selectedItem, freshUser);
        await interaction.update({
          embeds: [updatedEmbed],
          components: updatedRows
        });
      }
      return;
    }

    // Geliştirme İşlemi (Button)
    if (interaction.isButton() && interaction.customId === 'do_upgrade') {
      const nextTier = selectedItem.tier + 1;
      const tierConfig = GAME_BALANCE.UPGRADE.tiers[nextTier - 1];

      if (freshUser.gold < tierConfig.costGold || freshUser.aether < tierConfig.costAether) {
        await interaction.reply({ content: '⚠️ Yeterli altın veya Aether cevherin yok!', ephemeral: true });
        return;
      }

      // Altın ve Aether atomik düşürme (Çift tıklama ve yarış durumunu önler)
      const deductRes = db.prepare(`
        UPDATE users 
        SET gold = gold - ?, aether = aether - ? 
        WHERE id = ? AND gold >= ? AND aether >= ?
      `).run(tierConfig.costGold, tierConfig.costAether, userId, tierConfig.costGold, tierConfig.costAether);

      if (deductRes.changes === 0) {
        await interaction.reply({ content: '⚠️ Yeterli altın veya Aether cevherin yok!', ephemeral: true });
        return;
      }

      const roll = Math.random() * 100;
      const isSuccess = roll <= tierConfig.successChance;

      if (isSuccess) {
        // Başarı! Statları artır
        const newAtk = selectedItem.atk_bonus > 0 ? Math.ceil(selectedItem.atk_bonus * 1.3) + 2 : 0;
        const newDef = selectedItem.def_bonus > 0 ? Math.ceil(selectedItem.def_bonus * 1.3) + 1 : 0;
        const newHp = selectedItem.hp_bonus > 0 ? Math.ceil(selectedItem.hp_bonus * 1.3) + 15 : 0;

        const atkDiff = newAtk - selectedItem.atk_bonus;
        const defDiff = newDef - selectedItem.def_bonus;
        const hpDiff = newHp - selectedItem.hp_bonus;

        db.prepare(`
          UPDATE inventory 
          SET tier = ?, atk_bonus = ?, def_bonus = ?, hp_bonus = ?
          WHERE id = ?
        `).run(nextTier, newAtk, newDef, newHp, selectedItem.id);

        // Eğer eşya üzerindeyse oyuncu statlarını da anında artır
        if (selectedItem.equipped === 1) {
          db.prepare(`
            UPDATE users 
            SET atk = atk + ?, def = def + ?, max_hp = max_hp + ?, hp = hp + ?
            WHERE id = ?
          `).run(atkDiff, defDiff, hpDiff, hpDiff, userId);
        }

        selectedItem.tier = nextTier;
        selectedItem.atk_bonus = newAtk;
        selectedItem.def_bonus = newDef;
        selectedItem.hp_bonus = newHp;

        freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
        const { embed: updatedEmbed, rows: updatedRows } = renderUpgradeEmbed(selectedItem, freshUser);

        await interaction.update({
          embeds: [updatedEmbed],
          components: updatedRows
        });

        await interaction.followUp({
          content: `🎉 **BAŞARILI!** **${selectedItem.item_name}** artık **+${nextTier}** oldu! (+${atkDiff} ATK, +${defDiff} DEF)`,
          ephemeral: true
        });
      } else {
        // Başarısızlık
        freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
        const { embed: updatedEmbed, rows: updatedRows } = renderUpgradeEmbed(selectedItem, freshUser);

        await interaction.update({
          embeds: [updatedEmbed],
          components: updatedRows
        });

        await interaction.followUp({
          content: `💥 **BAŞARISIZ!** Çekiç darbesi çeliği tutmadı. Neyse ki eşya kırılmadı ama harcanan altın ve cevherler kül oldu!`,
          ephemeral: true
        });
      }
    }
  });
}
