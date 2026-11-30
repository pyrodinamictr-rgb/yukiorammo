import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  StringSelectMenuBuilder, 
  StringSelectMenuOptionBuilder,
  ComponentType,
  AttachmentBuilder 
} from 'discord.js';
import db from '../database';
import { SHOP_ITEMS } from '../constants/items';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';

export async function handleMarket(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Pazara girmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  const renderMarketEmbed = (currentUser: any) => {
    const embed = new EmbedBuilder()
      .setColor('#d4af37')
      .setTitle(`${EMOJIS.market || '🛒'} VAELKRAG KARA BORSA PAZARI`)
      .setDescription(
        `Hoş geldin fani! Çorak topraklardan toplanan nadir iksirler ve efsunlu takılar burada satılır.\n\n` +
        `${EMOJIS.altin} **Mevcut Altının:** \`${currentUser.gold}\` Kül Altını\n\n` +
        Object.values(SHOP_ITEMS).map(item => {
          const itemEmoji = item.type === 'iksir' ? EMOJIS.iksir : item.type === 'yuzuk' ? EMOJIS.yuzuk : item.type === 'tilsim' ? EMOJIS.tilsim : EMOJIS.sandik;
          return `• ${itemEmoji} **${item.name}** — \`${item.cost}\` ${EMOJIS.altin} Altın\n  *${item.description}*`;
        }).join('\n\n') +
        `\n\n*Aşağıdaki açılır menüden satın almak istediğin eşyayı seç:*`
      )
      .setFooter({ text: 'Tek tıkla satın al • Envanterini görmek için: !envanter' });

    embed.setImage('attachment://banner.png');

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('market_select')
      .setPlaceholder('Satın almak için bir eşya seç...');

    Object.values(SHOP_ITEMS).forEach(item => {
      selectMenu.addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel(`${item.name} (${item.cost} Altın)`)
          .setDescription(item.description.substring(0, 50))
          .setValue(item.id)
          .setEmoji(item.type === 'iksir' ? EMOJIS.iksir_ic : item.type === 'yuzuk' ? '💍' : '📿')
      );
    });

    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
    return { embed, row };
  };

  const bannerPath = await generateBanner('market');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed, row } = renderMarketEmbed(user);
  const marketMsg = await message.reply({
    embeds: [embed],
    components: [row],
    files: [attachment]
  });

  const collector = marketMsg.createMessageComponentCollector({
    componentType: ComponentType.StringSelect,
    time: 90000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: `${EMOJIS.olum} Bu senin pazarın değil fani!`, ephemeral: true }).catch(() => {});
      return;
    }

    collector.resetTimer({ time: 90000 });

    const selectedItemId = interaction.values[0];
    const item = SHOP_ITEMS[selectedItemId];

    if (!item) return;

    let freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

    if (freshUser.gold < item.cost) {
      await interaction.reply({
        content: `${EMOJIS.olum} Yetersiz altın! **${item.name}** almak için \`${item.cost}\` altına ihtiyacın var, sende \`${freshUser.gold}\` var.\nAva çıkarak altın kazanabilirsin: \`!av\``,
        ephemeral: true
      });
      return;
    }

    // Atomik Altın Düşürme (Yarış durumunda eksiye düşmeyi önler)
    const deductRes = db.prepare('UPDATE users SET gold = gold - ? WHERE id = ? AND gold >= ?').run(item.cost, userId, item.cost);
    if (deductRes.changes === 0) {
      await interaction.reply({
        content: `${EMOJIS.olum} Yetersiz altın! **${item.name}** almak için \`${item.cost}\` altına ihtiyacın var.\nAva çıkarak altın kazanabilirsin: \`!av\``,
        ephemeral: true
      });
      return;
    }

    if (item.type === 'iksir') {
      const existingPotion = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_name = ?').get(userId, item.name) as any;
      if (existingPotion) {
        db.prepare('UPDATE inventory SET quantity = quantity + 1 WHERE id = ?').run(existingPotion.id);
      } else {
        db.prepare(`
          INSERT INTO inventory (user_id, item_name, item_type, hp_bonus, quantity, equipped)
          VALUES (?, ?, 'iksir', ?, 1, 0)
        `).run(userId, item.name, item.hpBonus);
      }
    } else if (item.id === 'kul_muskasi') {
      // Kül Muskası can sigortasıdır, çantada bulunması ölümden korumak için yeterlidir
      const existingCharm = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_name = ?').get(userId, item.name) as any;
      if (existingCharm) {
        db.prepare('UPDATE inventory SET quantity = quantity + 1 WHERE id = ?').run(existingCharm.id);
      } else {
        db.prepare(`
          INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, quantity, equipped, description, icon)
          VALUES (?, ?, 'tilsim', 'Nadir', ?, ?, ?, ?, 1, 0, ?, '🛡️')
        `).run(userId, item.name, item.atkBonus, item.defBonus, item.hpBonus, item.critBonus, item.description);
      }
    } else {
      // Eğer kuşanılan aynı tipte başka bir takı varsa önce onu çıkar
      const sameTypeEquipped = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND equipped = 1').all(userId, item.type) as any[];
      for (const eq of sameTypeEquipped) {
        db.prepare('UPDATE inventory SET equipped = 0 WHERE id = ?').run(eq.id);
        db.prepare(`
          UPDATE users 
          SET atk = MAX(5, atk - ?), def = MAX(1, def - ?), crit = MAX(1, crit - ?), max_hp = MAX(50, max_hp - ?)
          WHERE id = ?
        `).run(eq.atk_bonus, eq.def_bonus, eq.crit_bonus, eq.hp_bonus, userId);
      }

      db.prepare(`
        INSERT INTO inventory (user_id, item_name, item_type, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `).run(userId, item.name, item.type, item.atkBonus, item.defBonus, item.hpBonus, item.critBonus);

      db.prepare(`
        UPDATE users 
        SET atk = atk + ?, def = def + ?, crit = crit + ?, max_hp = max_hp + ?, hp = hp + ?
        WHERE id = ?
      `).run(item.atkBonus, item.defBonus, item.critBonus, item.hpBonus, item.hpBonus, userId);
    }

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    const { embed: newEmbed, row: newRow } = renderMarketEmbed(updatedUser);

    await interaction.update({
      embeds: [newEmbed],
      components: [newRow]
    });

    await interaction.followUp({
      content: `${EMOJIS.onay} Başarıyla **${item.name}** satın aldın! (-${item.cost} Altın)`,
      ephemeral: true
    });
  });
}
