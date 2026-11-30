import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ButtonStyle, 
  ComponentType,
  AttachmentBuilder 
} from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { RARITY_COLORS, Rarity, getItemRequiredLevel } from '../constants/lootTable';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

const ITEMS_PER_PAGE = 6;

const SELL_PRICES: Record<string, number> = {
  'Yaygın': 25,
  'Nadir': 60,
  'Epik': 150,
  'Efsanevi': 350,
  'Kadim Titan': 800
};

export async function handleEnvanter(message: Message) {
  try {
    const userId = message.author.id;
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

    if (!user || !user.faction) {
      return message.reply({ content: 'Envanterine bakmadan önce bir fraksiyona katılmalısın: `!basla`' });
    }

    let currentPage = 1;

    const renderInventoryPanel = (currentUser: any, page: number = 1) => {
      const items = db.prepare('SELECT * FROM inventory WHERE user_id = ?').all(userId) as any[];

      const equipped = items.filter(i => i.equipped === 1);
      const unequipped = items.filter(i => i.equipped === 0 && i.item_type !== 'iksir');
      const potions = items.filter(i => i.item_type === 'iksir' && i.quantity > 0);

      const totalPages = Math.max(1, Math.ceil(unequipped.length / ITEMS_PER_PAGE));
      const safePage = Math.min(Math.max(1, page), totalPages);
      currentPage = safePage;

      const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
      const pageItems = unequipped.slice(pageStart, pageStart + ITEMS_PER_PAGE);

      const isDemir = currentUser.faction === 'demir';

      // Kuşanılan Eşyalar
      const equippedText = equipped.length > 0
        ? equipped.map(i => {
            let bonuses = [];
            if (i.atk_bonus > 0) bonuses.push(`+${i.atk_bonus} ATK`);
            if (i.def_bonus > 0) bonuses.push(`+${i.def_bonus} DEF`);
            if (i.hp_bonus > 0) bonuses.push(`+${i.hp_bonus} HP`);
            if (i.crit_bonus > 0) bonuses.push(`+%${i.crit_bonus} CRIT`);
            const bonusStr = bonuses.length > 0 ? `*(${bonuses.join(', ')})*` : '';
            const icon = i.item_type === 'silah' ? EMOJIS.kilic : i.item_type === 'zirh' ? EMOJIS.zirh : i.item_type === 'yuzuk' ? EMOJIS.yuzuk : EMOJIS.tilsim;
            const rarityTag = i.rarity ? `[${i.rarity}]` : '';
            return `${icon} **${i.item_name}** ${rarityTag} ${bonusStr}`;
          }).join('\n')
        : '*Henüz kuşanılmış bir eşya yok.*';

      // Çantadaki Diğer Eşyalar (Sayfalı)
      let bagText = '*Çantanda yedek teçhizat yok. Avlanarak veya zindanlardan düşürebilirsin: `!av`, `!zindan`*';
      if (unequipped.length > 0) {
        bagText = pageItems.map(i => {
          let bonuses = [];
          if (i.atk_bonus > 0) bonuses.push(`+${i.atk_bonus} ATK`);
          if (i.def_bonus > 0) bonuses.push(`+${i.def_bonus} DEF`);
          if (i.hp_bonus > 0) bonuses.push(`+${i.hp_bonus} HP`);
          if (i.crit_bonus > 0) bonuses.push(`+%${i.crit_bonus} CRIT`);
          const reqLevel = getItemRequiredLevel(i);
          const reqStr = currentUser.level < reqLevel ? ` ⚠️ *(Gereksinim: Lv.${reqLevel})*` : ` *(Lv.${reqLevel})*`;
          return `${EMOJIS.sandik} **${i.item_name}** [${i.rarity || 'Yaygın'}] *(${bonuses.join(', ')})*${reqStr}`;
        }).join('\n');
        
        bagText += `\n*📄 Sayfa ${safePage} / ${totalPages} (Toplam ${unequipped.length} yedek eşya)*`;
      }

      // İksirler
      const potionText = potions.length > 0
        ? potions.map(p => `${EMOJIS.iksir} **${p.item_name}** x\`${p.quantity}\` *(+${p.hp_bonus} HP Yeniler)*`).join('\n')
        : '*Çantanda iksir bulunmuyor. Marketten alabilirsin: `!market`*';

      // Ölümden Kurtulma Sigortası Durumu
      const hasMuska = items.some(i => i.item_name.includes('Kül Muskası') || i.item_name.includes('Ruh Sigortası'));
      const hasMuhur = items.some(i => i.item_name.includes('Ölümsüzlük Mührü'));
      let deathProtectionText = '⚠️ `KORUMASIZ` *(Ölüm halinde karakterin ebediyen silinir!)*';
      if (hasMuska && hasMuhur) {
        deathProtectionText = '🌟🛡️ **ÇİFT KADEME KORUMA!** *(Kül Muskası + Kadim Mühür ile +2 Diriliş)*';
      } else if (hasMuhur) {
        deathProtectionText = '🌟 **KADİM MÜHÜR AKTİF!** *(Ölüm anında %50 HP ile dirilirsin)*';
      } else if (hasMuska) {
        deathProtectionText = '🛡️ **KÜL MUSKASI AKTİF!** *(Ölüm anında %35 HP ile dirilirsin)*';
      }

      const fullDesc = 
        `${EMOJIS.hp} **Can Durumu:** \`${currentUser.hp} / ${currentUser.max_hp} HP\`\n` +
        `${EMOJIS.altin} **Kül Altını:** \`${currentUser.gold}\` | ${EMOJIS.aether} **İlahi İlik:** \`${currentUser.aether}\` Damla\n` +
        `🛡️ **Ölüm Sigortası:** ${deathProtectionText}\n\n` +
        `### ${EMOJIS.zirh} Aktif Kuşanılan Teçhizatlar\n${equippedText}\n\n` +
        `### ${EMOJIS.sandik} Çantadaki Yedek Ganimetler (Loot)\n${bagText}\n\n` +
        `### ${EMOJIS.iksir} İksirler\n${potionText}\n\n` +
        `──────────────────────────────\n` +
        `*Aşağıdaki menüden çantandaki eşyayı seçip anında kuşanabilirsin:*`;

      const embed = new EmbedBuilder()
        .setColor(isDemir ? '#ff3b30' : '#af52de')
        .setTitle(`${EMOJIS.envanter} SAVAŞÇI ÇANTASI & TEÇHİZAT: ${currentUser.username.toUpperCase()}`)
        .setDescription(safeDescription(fullDesc, 3900))
        .setFooter({ text: 'Eşyaları kuşan • İksir bas • Yukiora MMO' });

      const rows: ActionRowBuilder<any>[] = [];

      // 1. İksir Butonları
      const kucukIksir = potions.find(p => p.item_name.includes('Küçük'));
      const buyukIksir = potions.find(p => p.item_name.includes('Büyük'));

      const btn1 = new ButtonBuilder()
        .setCustomId('drink_small')
        .setLabel(`Küçük İksir İç (${kucukIksir ? kucukIksir.quantity : 0})`)
        .setEmoji(EMOJIS.iksir || EMOJIS.iksir_ic)
        .setStyle(ButtonStyle.Success)
        .setDisabled(!kucukIksir || kucukIksir.quantity <= 0 || currentUser.hp >= currentUser.max_hp);

      const btn2 = new ButtonBuilder()
        .setCustomId('drink_large')
        .setLabel(`Büyük İksir İç (${buyukIksir ? buyukIksir.quantity : 0})`)
        .setEmoji(EMOJIS.iksir || EMOJIS.iksir_ic)
        .setStyle(ButtonStyle.Primary)
        .setDisabled(!buyukIksir || buyukIksir.quantity <= 0 || currentUser.hp >= currentUser.max_hp);

      const potionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(btn1, btn2);
      rows.push(potionRow);

      // 2. Sayfalama Butonları (Eğer 1'den fazla sayfa varsa)
      if (totalPages > 1) {
        const prevBtn = new ButtonBuilder()
          .setCustomId('inv_prev')
          .setLabel('◀️ Önceki')
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(safePage <= 1);

        const pageIndicator = new ButtonBuilder()
          .setCustomId('inv_indicator')
          .setLabel(`Sayfa ${safePage} / ${totalPages}`)
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(true);

        const nextBtn = new ButtonBuilder()
          .setCustomId('inv_next')
          .setLabel('Sonraki ▶️')
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(safePage >= totalPages);

        rows.push(new ActionRowBuilder<ButtonBuilder>().addComponents(prevBtn, pageIndicator, nextBtn));
      }

      // 3. Kuşanma ve Satma Menüleri (Mevcut sayfadaki eşyalar)
      if (pageItems.length > 0) {
        const equipMenu = new StringSelectMenuBuilder()
          .setCustomId('equip_select')
          .setPlaceholder('Kuşanmak istediğin eşyayı seç...');

        const sellMenu = new StringSelectMenuBuilder()
          .setCustomId('sell_select')
          .setPlaceholder('Satıp Kül Altınına çevirmek istediğin eşyayı seç...');

        pageItems.forEach(item => {
          const rarity = item.rarity || 'Yaygın';
          const price = SELL_PRICES[rarity] || 25;
          const reqLevel = getItemRequiredLevel(item);
          const reqPrefix = currentUser.level < reqLevel ? '⚠️ ' : '';
          equipMenu.addOptions(
            new StringSelectMenuOptionBuilder()
              .setLabel(`${reqPrefix}${item.item_name} [${rarity}] (Gereksinim: Lv.${reqLevel})`.slice(0, 100))
              .setDescription(`+${item.atk_bonus} ATK, +${item.def_bonus} DEF, +${item.hp_bonus} HP | Seviye ${reqLevel}+`.slice(0, 100))
              .setValue(item.id.toString())
          );
          sellMenu.addOptions(
            new StringSelectMenuOptionBuilder()
              .setLabel(`${item.item_name} (+${price} Altın)`.slice(0, 100))
              .setDescription(`[${rarity}] Hurdaya çıkar ve ${price} Kül Altını al`.slice(0, 100))
              .setValue(item.id.toString())
          );
        });

        rows.push(new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(equipMenu));
        rows.push(new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(sellMenu));
      }

      embed.setImage('attachment://banner.png');
      return { embed, rows, totalPages };
    };

    const bannerPath = await generateBanner('envanter');
    const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
    const { embed, rows } = renderInventoryPanel(user, 1);
    const invMsg = await message.reply({
      embeds: [embed],
      components: rows,
      files: [attachment]
    });

    const collector = invMsg.createMessageComponentCollector({
      time: 90000
    });

    collector.on('collect', async (interaction) => {
      try {
        if (interaction.user.id !== userId) {
          await interaction.reply({ content: 'Bu senin çantan değil fani!', ephemeral: true }).catch(() => {});
          return;
        }

        collector.resetTimer({ time: 90000 });
        let freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

        // 1. Sayfa Değiştirme
        if (interaction.isButton() && (interaction.customId === 'inv_prev' || interaction.customId === 'inv_next')) {
          if (interaction.customId === 'inv_prev') {
            currentPage = Math.max(1, currentPage - 1);
          } else {
            currentPage = currentPage + 1;
          }
          const { embed: newEmbed, rows: newRows } = renderInventoryPanel(freshUser, currentPage);
          await interaction.update({
            embeds: [newEmbed],
            components: newRows
          }).catch(() => {});
          return;
        }

        // 2. İksir içme
        if (interaction.isButton() && (interaction.customId === 'drink_small' || interaction.customId === 'drink_large')) {
          const isSmall = interaction.customId === 'drink_small';
          const targetName = isSmall ? 'Küçük Can İksiri' : 'Büyük Titan İksiri';
          const healAmount = isSmall ? 60 : 150;

          const potionItem = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_name = ? AND quantity > 0').get(userId, targetName) as any;

          if (!potionItem) {
            await interaction.reply({ content: `${EMOJIS.olum} Çantanda bu iksirden kalmadı!`, ephemeral: true }).catch(() => {});
            return;
          }

          if (freshUser.hp >= freshUser.max_hp) {
            await interaction.reply({ content: `${EMOJIS.hp} Canın zaten tamamen dolu!`, ephemeral: true }).catch(() => {});
            return;
          }

          const newHp = Math.min(freshUser.max_hp, freshUser.hp + healAmount);
          db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(newHp, userId);

          if (potionItem.quantity > 1) {
            db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(potionItem.id);
          } else {
            db.prepare('DELETE FROM inventory WHERE id = ?').run(potionItem.id);
          }

          const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
          const { embed: newEmbed, rows: newRows } = renderInventoryPanel(updatedUser, currentPage);

          await interaction.update({
            embeds: [newEmbed],
            components: newRows
          }).catch(() => {});
          return;
        }

        // 3. Eşya Kuşanma
        if (interaction.isStringSelectMenu() && interaction.customId === 'equip_select') {
          const targetItemId = parseInt(interaction.values[0], 10);
          const itemToEquip = db.prepare('SELECT * FROM inventory WHERE id = ? AND user_id = ?').get(targetItemId, userId) as any;

          if (!itemToEquip) return;

          const reqLevel = getItemRequiredLevel(itemToEquip);
          if (freshUser.level < reqLevel) {
            await interaction.reply({
              content: `${EMOJIS.olum} **GEREKSİNİM YETERSİZ!**\n**${itemToEquip.item_name}** [${itemToEquip.rarity}] kuşanmak için en az **Seviye ${reqLevel}** olmalısın! (Mevcut Seviyen: ${freshUser.level})\nAva çıkarak seviye atlayabilirsin: \`!av\``,
              ephemeral: true
            }).catch(() => {});
            return;
          }

          // Aynı türdeki eski kuşanılmış eşyayı çıkar
          const sameTypeEquipped = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND equipped = 1').all(userId, itemToEquip.item_type) as any[];
          for (const eq of sameTypeEquipped) {
            db.prepare('UPDATE inventory SET equipped = 0 WHERE id = ?').run(eq.id);
            db.prepare(`
              UPDATE users 
              SET atk = MAX(5, atk - ?), def = MAX(1, def - ?), crit = MAX(1, crit - ?), max_hp = MAX(50, max_hp - ?)
              WHERE id = ?
            `).run(eq.atk_bonus, eq.def_bonus, eq.crit_bonus, eq.hp_bonus, userId);
          }

          // Yeni eşyayı kuşan
          db.prepare('UPDATE inventory SET equipped = 1 WHERE id = ?').run(itemToEquip.id);
          db.prepare(`
            UPDATE users 
            SET atk = atk + ?, def = def + ?, crit = crit + ?, max_hp = max_hp + ?, hp = hp + ?
            WHERE id = ?
          `).run(itemToEquip.atk_bonus, itemToEquip.def_bonus, itemToEquip.crit_bonus, itemToEquip.hp_bonus, itemToEquip.hp_bonus, userId);

          const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
          const { embed: newEmbed, rows: newRows } = renderInventoryPanel(updatedUser, currentPage);

          await interaction.update({
            embeds: [newEmbed],
            components: newRows
          }).catch(() => {});

          await interaction.followUp({
            content: `${EMOJIS.nadir} **${itemToEquip.item_name}** [${itemToEquip.rarity}] başarıyla kuşandı! Niteliklerin arttı.`,
            ephemeral: true
          }).catch(() => {});
          return;
        }

        // 4. Eşya Satma (Kül Altınına Çevirme)
        if (interaction.isStringSelectMenu() && interaction.customId === 'sell_select') {
          const targetItemId = parseInt(interaction.values[0], 10);
          const itemToSell = db.prepare('SELECT * FROM inventory WHERE id = ? AND user_id = ? AND equipped = 0').get(targetItemId, userId) as any;

          if (!itemToSell) {
            await interaction.reply({ content: `${EMOJIS.olum} Bu eşya bulunamadı veya şu anda üzerinde kuşanılı!`, ephemeral: true }).catch(() => {});
            return;
          }

          const sellPrice = SELL_PRICES[itemToSell.rarity || 'Yaygın'] || 25;

          db.prepare('DELETE FROM inventory WHERE id = ?').run(itemToSell.id);
          db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(sellPrice, userId);

          const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
          const { embed: newEmbed, rows: newRows } = renderInventoryPanel(updatedUser, currentPage);

          await interaction.update({
            embeds: [newEmbed],
            components: newRows
          }).catch(() => {});

          await interaction.followUp({
            content: `🪙 **${itemToSell.item_name}** [${itemToSell.rarity || 'Yaygın'}] satıldı! Hesabına \`+${sellPrice}\` Kül Altını eklendi.`,
            ephemeral: true
          }).catch(() => {});
        }
      } catch (err: any) {
        console.error('Envanter etkileşim hatası:', err);
      }
    });
  } catch (error: any) {
    console.error('Envanter çalıştırma hatası:', error);
    message.reply({ content: 'Çantanı açarken bir hata oluştu!' }).catch(() => {});
  }
}
