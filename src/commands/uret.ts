import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  StringSelectMenuBuilder,
  ComponentType,
  AttachmentBuilder 
} from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { CRAFTING_RECIPES, CraftingRecipe } from '../constants/crafting';
import { RARITY_COLORS } from '../constants/lootTable';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

export async function handleUret(message: Message, args: string[] = []) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({
      content: `${EMOJIS.olum} Zanaat ocağını kullanmak için önce bir fraksiyona katılmalısın! \`!basla\` yaz.`
    });
  }

  // Oyuncunun lifeskills kaydını çek
  let lifeskills = db.prepare('SELECT * FROM user_lifeskills WHERE user_id = ?').get(userId) as any;
  if (!lifeskills) {
    db.prepare(`
      INSERT INTO user_lifeskills (user_id, mining_level, mining_xp, fishing_level, fishing_xp, gathering_level, gathering_xp, crafting_level, crafting_xp, masterwork_count)
      VALUES (?, 1, 0, 1, 0, 1, 0, 1, 0, 0)
    `).run(userId);
    lifeskills = db.prepare('SELECT * FROM user_lifeskills WHERE user_id = ?').get(userId) as any;
  }

  // Oyuncunun sahip olduğu materyalleri çek
  const getPlayerMaterials = () => {
    const rows = db.prepare("SELECT item_name, SUM(quantity) as total_qty FROM inventory WHERE user_id = ? AND item_type = 'materyal' GROUP BY item_name").all(userId) as any[];
    const map = new Map<string, number>();
    rows.forEach(r => map.set(r.item_name, r.total_qty));
    return map;
  };

  let selectedCategory: string = 'all';
  let selectedRecipeId: string = CRAFTING_RECIPES[0].id;
  let salvageMode: boolean = false;

  const buildCraftEmbed = (recipeId: string, statusMessage?: string) => {
    const freshUser = db.prepare('SELECT gold, aether FROM users WHERE id = ?').get(userId) as any;
    const freshLife = db.prepare('SELECT * FROM user_lifeskills WHERE user_id = ?').get(userId) as any || lifeskills;
    const materialsMap = getPlayerMaterials();

    const cLevel = freshLife.crafting_level || 1;
    const cXp = freshLife.crafting_xp || 0;
    const reqCraftXp = cLevel * 100;
    const mwChance = Math.min(45, 5 + (cLevel * 3)); // %8 - %45 arası

    // Eğer Parçalama (Salvage) Modundaysa
    if (salvageMode) {
      const dismantleItems = db.prepare(`
        SELECT * FROM inventory 
        WHERE user_id = ? AND item_type IN ('silah', 'zirh', 'tilsim') AND equipped = 0
        ORDER BY id DESC LIMIT 20
      `).all(userId) as any[];

      const salvageEmbed = new EmbedBuilder()
        .setColor('#ef4444')
        .setTitle(`🔨 DEMİRCİ GERİ DÖNÜŞÜM & EŞYA PARÇALAMA`)
        .setDescription(
          safeDescription(
            `Kullanmadığın fazla ekipmanları ocakta eriterek **Dövme Demir Damarı**, **Akkor Yakut** ve **Kül Altını** elde et!\n\n` +
            `📊 **Zanaatkarlık Seviyen:** \`Seviye ${cLevel}\` *(Kusursuz Şansı: %${mwChance})*\n` +
            `📦 **Parçalanabilir Ekipman Sayısı:** \`${dismantleItems.length}\` adet çantanızda bekliyor.\n\n` +
            (statusMessage ? `**${statusMessage}**\n\n` : '') +
            (dismantleItems.length > 0
              ? `*Aşağıdaki menüden eritmek istediğin eşyayı seç:*`
              : `⚠️ *Çantanda parçalanabilir kuşanılmamış ekipman yok.*`)
          )
        )
        .setImage('attachment://banner.png')
        .setFooter({ text: 'Yukiora MMO • Kuşanılmış eşyalar güvenliğin için listede görünmez' });

      const options = dismantleItems.slice(0, 25).map(item => ({
        label: `${item.item_name} [${item.rarity}]`.slice(0, 50),
        description: `Erit: +1 Dövme Demir Damarı & +${item.rarity === 'Epik' ? 120 : (item.rarity === 'Nadir' ? 60 : 30)} Altın`,
        value: `salvage_${item.id}`
      }));

      const rows: ActionRowBuilder<any>[] = [];
      if (options.length > 0) {
        rows.push(
          new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
            new StringSelectMenuBuilder()
              .setCustomId('salvage_select')
              .setPlaceholder('Parçalanacak eşyayı seç...')
              .addOptions(options)
          )
        );
      }

      const backRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId('craft_tab_all')
          .setLabel('Zanaat Ocağına Geri Dön')
          .setEmoji('⚔️')
          .setStyle(ButtonStyle.Primary)
      );
      rows.push(backRow);

      return { embed: salvageEmbed, rows, canCraft: false, recipe: CRAFTING_RECIPES[0] };
    }

    // Normal Üretim Modu
    const filteredRecipes = selectedCategory === 'all' 
      ? CRAFTING_RECIPES 
      : CRAFTING_RECIPES.filter(r => r.category === selectedCategory);

    let activeRecipe = filteredRecipes.find(r => r.id === recipeId) || filteredRecipes[0] || CRAFTING_RECIPES[0];
    selectedRecipeId = activeRecipe.id;

    // Yeterlilik kontrolü
    let canCraft = true;
    let matDetails: string[] = [];

    activeRecipe.requiredMaterials.forEach(m => {
      const owned = materialsMap.get(m.materialName) || 0;
      const ok = owned >= m.quantity;
      if (!ok) canCraft = false;
      matDetails.push(`${ok ? EMOJIS.onay : EMOJIS.reddet} **${m.materialName}**: \`${owned} / ${m.quantity}\``);
    });

    const hasGold = freshUser.gold >= activeRecipe.goldCost;
    const hasAether = freshUser.aether >= activeRecipe.aetherCost;
    if (!hasGold || !hasAether) canCraft = false;

    const item = activeRecipe.resultItem;
    let statBonuses: string[] = [];
    if (item.atkBonus > 0) statBonuses.push(`+${item.atkBonus} ATK`);
    if (item.defBonus > 0) statBonuses.push(`+${item.defBonus} DEF`);
    if (item.hpBonus > 0) statBonuses.push(`+${item.hpBonus} HP`);
    if (item.critBonus > 0) statBonuses.push(`+%${item.critBonus} CRIT`);

    const embed = new EmbedBuilder()
      .setColor(((RARITY_COLORS as any)[item.rarity] || '#f59e0b') as any)
      .setTitle(`${EMOJIS.demirci} KADİM ZANAAT OCAĞI — ${item.name.toUpperCase()}`)
      .setDescription(
        safeDescription(
          `Vaelkrag'ın lav ocaklarında ve simya laboratuvarlarında efsanevi eşyalar üret!\n\n` +
          `🔨 **Zanaatkarlık Seviyen:** \`Seviye ${cLevel}\` *(XP: ${cXp} / ${reqCraftXp})*\n` +
          `✨ **Kusursuz (HQ) Şansı:** \`%${mwChance}\` *(Başarıda x2 İksir/Yemek veya +%25 Stat)*\n` +
          `🏆 **Toplam Kusursuz Üretim:** \`${freshLife.masterwork_count || 0}\` adet\n\n` +
          `📦 **Üretilecek Eşya:** ${item.icon || EMOJIS.darbe} **${item.name}** [**${item.rarity.toUpperCase()}**]\n` +
          (statBonuses.length > 0 ? `📊 **Nitelikler:** \`${statBonuses.join(', ')}\`\n` : '') +
          (item.passiveEffect ? `${EMOJIS.pasif} **Özel Efekt:** *${item.passiveEffect}*\n` : '') +
          (item.setId ? `${EMOJIS.set} **Set Bonusu:** \`${item.setId}\`\n` : '') +
          `${EMOJIS.parsomen} *${activeRecipe.description}*\n\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `${EMOJIS.materyal} **Gereken Materyaller:**\n${matDetails.join('\n')}\n\n` +
          `${EMOJIS.altin} **Gereken Altın:** \`${freshUser.gold} / ${activeRecipe.goldCost}\` ${EMOJIS.altin} ${hasGold ? EMOJIS.onay : EMOJIS.reddet}\n` +
          (activeRecipe.aetherCost > 0 ? `${EMOJIS.simsek} **Gereken İlahi İlik:** \`${freshUser.aether} / ${activeRecipe.aetherCost}\` ${EMOJIS.aether} ${hasAether ? EMOJIS.onay : EMOJIS.reddet}\n\n` : '\n') +
          (statusMessage ? `**${statusMessage}**\n\n` : '') +
          (canCraft 
            ? `${EMOJIS.ates} **Tüm gereksinimler karşılandı! Hemen üretebilirsin.**` 
            : `${EMOJIS.olum} **Gereksinimler eksik.** Doğa, maden veya bosslardan topla!`)
        )
      )
      .setFooter({ text: 'Yukiora MMO • Simya: !topla | Madencilik: !maden | Balıkçılık: !balik' });

    // Satır 1: Disiplin Filtreleme Butonları
    const filterRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId('craft_tab_all')
        .setLabel('Tümü')
        .setStyle(selectedCategory === 'all' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('craft_tab_simya')
        .setLabel('🧪 Simya')
        .setStyle(selectedCategory === 'simya' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('craft_tab_ascilik')
        .setLabel('🍖 Aşçılık')
        .setStyle(selectedCategory === 'ascilik' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('craft_tab_run')
        .setLabel('🔮 Rünler')
        .setStyle(selectedCategory === 'run' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('craft_tab_set')
        .setLabel('⚔️ Demirci')
        .setStyle(selectedCategory === 'set' ? ButtonStyle.Primary : ButtonStyle.Secondary)
    );

    // Satır 2: Seçim Menüsü
    const selectOptions = filteredRecipes.slice(0, 25).map(r => {
      let catPrefix = '⚔️';
      if (r.category === 'simya') catPrefix = '🧪';
      else if (r.category === 'ascilik') catPrefix = '🍖';
      else if (r.category === 'run') catPrefix = '🔮';
      else if (r.category === 'yoldas') catPrefix = '🐾';
      return {
        label: `${catPrefix} ${r.resultItem.name}`.slice(0, 50),
        description: `[${r.resultItem.rarity}] ${r.goldCost} Altın${r.aetherCost > 0 ? ` - ${r.aetherCost} İlik` : ''}`.slice(0, 100),
        value: r.id,
        default: r.id === activeRecipe.id
      };
    });

    embed.setImage('attachment://banner.png');

    const selectRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('craft_select')
        .setPlaceholder('Üretmek istediğin eşyayı seç...')
        .addOptions(selectOptions)
    );

    // Satır 3: Aksiyon Butonları
    const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId('craft_execute')
        .setLabel(`Hemen Üret (${item.name.split(' ')[0]})`)
        .setEmoji('🔨')
        .setStyle(ButtonStyle.Success)
        .setDisabled(!canCraft),
      new ButtonBuilder()
        .setCustomId('craft_salvage_mode')
        .setLabel('Eşya Parçala')
        .setEmoji('♻️')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('craft_refresh')
        .setLabel('Yenile')
        .setEmoji(EMOJIS.yenile)
        .setStyle(ButtonStyle.Secondary)
    );

    return { embed, rows: [filterRow, selectRow, actionRow], canCraft, recipe: activeRecipe };
  };

  const bannerPath = await generateBanner('uret');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed: initialEmbed, rows: initialRows } = buildCraftEmbed(selectedRecipeId);
  const craftMsg = await message.reply({ embeds: [initialEmbed], components: initialRows, files: [attachment] });

  const collector = craftMsg.createMessageComponentCollector({
    time: 120000
  });

  let processing = false;

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({
        content: `${EMOJIS.olum} Bu senin zanaat ocağın değil fani! Kendi pencereni açmak için \`!uret\` yaz.`,
        ephemeral: true
      }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    collector.resetTimer({ time: 120000 });

    if (processing) return;
    processing = true;

    try {
      // 1. Kategori Değiştirme
      if (interaction.isButton() && interaction.customId.startsWith('craft_tab_')) {
        const cat = interaction.customId.replace('craft_tab_', '');
        selectedCategory = cat;
        salvageMode = false;
        const { embed: catEmbed, rows: catRows } = buildCraftEmbed(selectedRecipeId);
        await craftMsg.edit({ embeds: [catEmbed], components: catRows }).catch(() => {});
        processing = false;
        return;
      }

      // 2. Parçalama Moduna Geçiş
      if (interaction.isButton() && interaction.customId === 'craft_salvage_mode') {
        salvageMode = true;
        const { embed: salvEmbed, rows: salvRows } = buildCraftEmbed(selectedRecipeId);
        await craftMsg.edit({ embeds: [salvEmbed], components: salvRows }).catch(() => {});
        processing = false;
        return;
      }

      // 3. Eşya Parçalama Seçimi
      if (interaction.isStringSelectMenu() && interaction.customId === 'salvage_select') {
        const itemId = parseInt(interaction.values[0].replace('salvage_', ''), 10);
        const itemToDismantle = db.prepare('SELECT * FROM inventory WHERE id = ? AND user_id = ?').get(itemId, userId) as any;

        if (!itemToDismantle) {
          const { embed: errEmb, rows: errR } = buildCraftEmbed(selectedRecipeId, '❌ Eşya bulunamadı!');
          await craftMsg.edit({ embeds: [errEmb], components: errR }).catch(() => {});
          processing = false;
          return;
        }

        const goldReward = itemToDismantle.rarity === 'Epik' ? 120 : (itemToDismantle.rarity === 'Nadir' ? 60 : 30);
        
        // Eşyayı sil, demir ve altın ver
        db.prepare('DELETE FROM inventory WHERE id = ?').run(itemId);
        db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(goldReward, userId);

        const oreExisting = db.prepare("SELECT id FROM inventory WHERE user_id = ? AND item_name = 'Dövme Demir Damarı' AND item_type = 'materyal'").get(userId) as any;
        if (oreExisting) {
          db.prepare('UPDATE inventory SET quantity = quantity + 1 WHERE id = ?').run(oreExisting.id);
        } else {
          db.prepare(`
            INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity, description)
            VALUES (?, 'Dövme Demir Damarı', 'materyal', 'Nadir', 1, 'Eritilen eşyalardan kurtarılan saf dövme demir külçesi.')
          `).run(userId);
        }

        const notice = `♻️ **${itemToDismantle.item_name}** başarıyla ocakta eritildi!\n\`+${goldReward}\` Altın • \`+1x\` Dövme Demir Damarı kazanıldı.`;
        const { embed: salvOkEmbed, rows: salvOkRows } = buildCraftEmbed(selectedRecipeId, notice);
        await craftMsg.edit({ embeds: [salvOkEmbed], components: salvOkRows }).catch(() => {});
        processing = false;
        return;
      }

      // 4. Tarif Seçimi
      if (interaction.isStringSelectMenu() && interaction.customId === 'craft_select') {
        selectedRecipeId = interaction.values[0];
        const { embed: updatedEmbed, rows: updatedRows } = buildCraftEmbed(selectedRecipeId);
        await craftMsg.edit({ embeds: [updatedEmbed], components: updatedRows }).catch(() => {});
        processing = false;
        return;
      }

      // 5. Yenile Butonu
      if (interaction.isButton() && interaction.customId === 'craft_refresh') {
        const { embed: refreshedEmbed, rows: refreshedRows } = buildCraftEmbed(selectedRecipeId, '🔄 Envanter ve ocak durumu yenilendi.');
        await craftMsg.edit({ embeds: [refreshedEmbed], components: refreshedRows }).catch(() => {});
        processing = false;
        return;
      }

      // 6. ÜRETİM YAP!
      if (interaction.isButton() && interaction.customId === 'craft_execute') {
        const recipe = CRAFTING_RECIPES.find(r => r.id === selectedRecipeId);
        if (!recipe) {
          processing = false;
          return;
        }

        const freshUser = db.prepare('SELECT gold, aether FROM users WHERE id = ?').get(userId) as any;
        const freshLife = db.prepare('SELECT * FROM user_lifeskills WHERE user_id = ?').get(userId) as any || lifeskills;
        const materialsMap = getPlayerMaterials();

        // Doğrulama kontrolü
        let valid = freshUser.gold >= recipe.goldCost && freshUser.aether >= recipe.aetherCost;
        if (valid) {
          for (const m of recipe.requiredMaterials) {
            const owned = materialsMap.get(m.materialName) || 0;
            if (owned < m.quantity) {
              valid = false;
              break;
            }
          }
        }

        if (!valid) {
          const { embed: errEmbed, rows: errRows } = buildCraftEmbed(selectedRecipeId, `${EMOJIS.reddet} Üretim başarısız: Yetersiz altın, ilahi ilik veya materyal!`);
          await craftMsg.edit({ embeds: [errEmbed], components: errRows }).catch(() => {});
          processing = false;
          return;
        }

        // Kusursuz (Masterwork) Hesabı
        const cLvl = freshLife.crafting_level || 1;
        const mwChance = Math.min(45, 5 + (cLvl * 3));
        const isMasterwork = Math.random() * 100 < mwChance;

        // Materyal Tasarrufu (Zanaat Tutumluluğu)
        const savedResource = cLvl >= 3 && Math.random() < 0.20;

        // Zanaat XP Hesaplama
        let craftXpGain = 25;
        if (recipe.resultItem.rarity === 'Efsanevi') craftXpGain = 180;
        else if (recipe.resultItem.rarity === 'Epik') craftXpGain = 90;
        else if (recipe.resultItem.rarity === 'Nadir') craftXpGain = 50;

        // ATOMİK İŞLEM
        const craftTransaction = db.transaction(() => {
          // Altın ve Aether düş
          db.prepare('UPDATE users SET gold = gold - ?, aether = aether - ? WHERE id = ?')
            .run(recipe.goldCost, recipe.aetherCost, userId);

          // Materyalleri düş (Tasarruf olduysa 1 adedini kurtar)
          for (let i = 0; i < recipe.requiredMaterials.length; i++) {
            const m = recipe.requiredMaterials[i];
            let needed = m.quantity;
            if (savedResource && i === 0 && needed > 1) {
              needed -= 1; // 1 materyal kurtarıldı
            }

            const matRows = db.prepare("SELECT id, quantity FROM inventory WHERE user_id = ? AND item_name = ? AND item_type = 'materyal' ORDER BY quantity ASC")
              .all(userId, m.materialName) as any[];

            for (const row of matRows) {
              if (needed <= 0) break;
              if (row.quantity <= needed) {
                needed -= row.quantity;
                db.prepare('DELETE FROM inventory WHERE id = ?').run(row.id);
              } else {
                db.prepare('UPDATE inventory SET quantity = quantity - ? WHERE id = ?').run(needed, row.id);
                needed = 0;
              }
            }
          }

          // Eşyayı envantere ekle
          const item = recipe.resultItem;
          const itemType = (item.type === 'yay' || item.type === 'asa') ? 'silah' : item.type;
          let finalItemName = item.name;
          let finalAtk = item.atkBonus || 0;
          let finalDef = item.defBonus || 0;
          let finalHp = item.hpBonus || 0;
          let finalQuantity = 1;

          if (isMasterwork) {
            if (itemType === 'iksir' || itemType === 'materyal') {
              finalQuantity = 2; // Kusursuz simya ile x2 iksir üretilir!
            } else {
              finalItemName = `[Kusursuz] ${item.name}`;
              finalAtk = Math.floor(finalAtk * 1.25);
              finalDef = Math.floor(finalDef * 1.25);
              finalHp = Math.floor(finalHp * 1.25);
            }
          }

          if (itemType === 'iksir' || itemType === 'materyal') {
            const existing = db.prepare("SELECT id, quantity FROM inventory WHERE user_id = ? AND item_name = ? AND item_type = ?").get(userId, finalItemName, itemType) as any;
            if (existing) {
              db.prepare('UPDATE inventory SET quantity = quantity + ? WHERE id = ?').run(finalQuantity, existing.id);
            } else {
              db.prepare(`
                INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, set_id, passive_effect, icon, description, quantity)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)
              `).run(
                userId, finalItemName, itemType, item.rarity,
                finalAtk, finalDef, finalHp, item.critBonus || 0,
                item.setId || null, item.passiveEffect || null, item.icon || '📦', item.description || '', finalQuantity
              );
            }
          } else {
            db.prepare(`
              INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, set_id, passive_effect, icon, description, quantity)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 1)
            `).run(
              userId, finalItemName, itemType, item.rarity,
              finalAtk, finalDef, finalHp, item.critBonus || 0,
              item.setId || null, item.passiveEffect || null, item.icon || EMOJIS.darbe, item.description, 1
            );
          }

          // Zanaat XP ve Seviye Güncellemesi
          let newCraftXp = (freshLife.crafting_xp || 0) + craftXpGain;
          let newCraftLvl = cLvl;
          const reqXp = newCraftLvl * 100;
          if (newCraftXp >= reqXp) {
            newCraftLvl += 1;
            newCraftXp -= reqXp;
          }

          db.prepare(`
            UPDATE user_lifeskills 
            SET crafting_level = ?, crafting_xp = ?, masterwork_count = masterwork_count + ?
            WHERE user_id = ?
          `).run(newCraftLvl, newCraftXp, isMasterwork ? 1 : 0, userId);
        });

        craftTransaction();

        let successNotice = `🎉 **${recipe.resultItem.name} başarıyla üretildi!** \`+${craftXpGain} Zanaat XP\``;
        if (isMasterwork) {
          successNotice = `✨ **KUSURSUZ (MASTERWORK) ÜRETİM!**\n🌟 **${recipe.resultItem.name}** üstün bir ustalıkla dövüldü! (+%25 Stat veya x2 Miktar!)\n\`+${craftXpGain} Zanaat XP\``;
        }
        if (savedResource) {
          successNotice += `\n🍀 *Zanaat Tutumluluğu devrede: 1 adet materyal ocakta kurtarıldı!*`;
        }

        const { embed: successEmbed, rows: successRows } = buildCraftEmbed(selectedRecipeId, successNotice);
        await craftMsg.edit({ embeds: [successEmbed], components: successRows }).catch(() => {});
        processing = false;
        return;
      }
    } catch (err) {
      console.error('Zanaat işlem hatası:', err);
    } finally {
      processing = false;
    }
  });
}
