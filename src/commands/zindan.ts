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
import { rollDropLoot, rollMiniBossLoot, RARITY_COLORS, getItemRequiredLevel } from '../constants/lootTable';
import { EMOJIS } from '../utils/emojis';
import { CLASSES } from '../constants/classes';
import { acquireCombatLock, releaseCombatLock } from '../utils/combatLock';
import { incrementQuestProgress, checkAchievements } from '../systems/progressSystem';
import { DUNGEONS, getDungeonForLevel, DungeonDefinition, DungeonStage } from '../constants/dungeons';
import { calculateActiveSetBonuses } from '../constants/sets';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';
import { getPlayerLuck } from '../utils/luck';
import { GAME_BALANCE } from '../config/gameBalance';
import { processPlayerDeath, buildPermadeathEmbed } from '../systems/deathSystem';

export async function handleZindan(message: Message, args: string[] = []) {
  const userId = message.author.id;
  let user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Zindana girmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  // 1. Zindan Listeleme: !zindan liste
  const subCmd = args[0]?.toLowerCase();
  if (subCmd === 'liste' || subCmd === 'list') {
    const listEmbed = new EmbedBuilder()
      .setColor('#9c27b0')
      .setTitle(`${EMOJIS.demir} VAELKRAG KADİM ZİNDANLARI`)
      .setDescription(
        DUNGEONS.map((d, idx) => {
          const locked = user.level < d.minLevel ? '🔒 *(Kilitli)*' : '🔓 *(Açık)*';
          return `**${idx + 1}.** ${d.icon} **${d.name}** [Seviye ${d.minLevel}+] ${locked}\n` +
                 `• Giriş: \`${d.entryCost}\` Altın | Ödül: \`+${d.goldReward}\` Altın, \`+${d.aetherReward}\` Aether\n` +
                 `• *${d.description}*`;
        }).join('\n\n') +
        `\n\n👉 Belirli bir zindana girmek için: \`!zindan <numara>\` (Örn: \`!zindan 2\`)`
      )
      .setFooter({ text: 'Yukiora MMO • Zindanlarda epik set ve boss ganimetleri seni bekliyor!' });

    return message.reply({ embeds: [listEmbed] });
  }

  // 2. Seviye Kontrolü (Zindanlar Min Seviye 1-2)
  if (user.hp <= 30) {
    return message.reply({ content: `${EMOJIS.olum} Canın çok az (${user.hp}/${user.max_hp} HP)! Zindana bu halde girersen kemiklerini bile bulamazlar. Önce dinlen: \`!dinlen\` veya iksir iç.` });
  }

  // Zindan Seçimi
  let targetDungeonIndex = -1;
  if (args[0] && !isNaN(parseInt(args[0], 10))) {
    targetDungeonIndex = parseInt(args[0], 10) - 1;
  }

  const selectedDungeon: DungeonDefinition = (targetDungeonIndex >= 0 && targetDungeonIndex < DUNGEONS.length)
    ? DUNGEONS[targetDungeonIndex]
    : getDungeonForLevel(user.level);

  if (user.level < selectedDungeon.minLevel) {
    return message.reply({
      content: `${EMOJIS.olum} **${selectedDungeon.name}** için seviyen yetersiz! Gereken Seviye: **${selectedDungeon.minLevel}**, Senin Seviyen: **${user.level}**.\nSeviye atlamak için ava çık: \`!av\``
    });
  }

  // 3. Giriş Ücreti Kontrolü
  if (user.gold < selectedDungeon.entryCost) {
    return message.reply({
      content: `${EMOJIS.olum} Yetersiz Kül Altını! **${selectedDungeon.name}** kapısını açmak için \`${selectedDungeon.entryCost}\` altına ihtiyacın var, sende \`${user.gold}\` var.`
    });
  }

  // 4. Cooldown (60 saniye)
  const now = Math.floor(Date.now() / 1000);
  const cooldown = 60;
  if (user.last_dungeon && (now - user.last_dungeon) < cooldown) {
    const kalan = cooldown - (now - user.last_dungeon);
    return message.reply({ content: `${EMOJIS.yenile} Zindan kapıları mühürlü! Yeniden girmek için **${kalan}** saniye beklemelisin.` });
  }

  // 5. Savaş Kilidi (Çift İşlem Engeli)
  if (!acquireCombatLock(userId, 'dungeon')) {
    return message.reply({ content: `${EMOJIS.darbe} **Zaten aktif bir savaştasın!** Önce mevcut dövüşünü tamamla fani.` });
  }

  // Giriş ücretini düş
  db.prepare('UPDATE users SET gold = gold - ? WHERE id = ?').run(selectedDungeon.entryCost, userId);

  // Set Bonuslarını Hesapla
  const equippedItems = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND equipped = 1').all(userId) as any[];
  const setBonuses = calculateActiveSetBonuses(equippedItems);
  let bonusAtk = 0;
  let bonusDef = 0;
  let bonusCrit = 0;
  let bonusHp = 0;
  setBonuses.forEach(b => {
    bonusAtk += b.totalAtk;
    bonusDef += b.totalDef;
    bonusCrit += b.totalCrit;
    bonusHp += b.totalHp;
  });

  const effectiveAtk = user.atk + bonusAtk;
  const effectiveDef = user.def + bonusDef;
  const effectiveCrit = user.crit + bonusCrit;
  const effectiveMaxHp = user.max_hp + bonusHp;

  let userHp = Math.min(effectiveMaxHp, user.hp + bonusHp);
  const userClass = user.class && CLASSES[user.class] ? CLASSES[user.class] : null;

  // Aşamalar
  let currentStageIndex = 0;
  let currentStage: DungeonStage = selectedDungeon.stages[0];

  let enemyName = currentStage.enemyName || 'Zindan Muhafızı';
  let enemyHp = currentStage.enemyHp || 150;
  let enemyMaxHp = enemyHp;
  let enemyAtk = currentStage.enemyAtk || 25;
  let enemyDef = currentStage.enemyDef || 10;
  let enemyIcon = currentStage.enemyIcon || EMOJIS.boss;

  let skillCooldown = false;
  let log: string[] = [
    `${EMOJIS.demir} **${selectedDungeon.name.toUpperCase()} KAPILARI AÇILDI!**`,
    `Aşama 1: **${currentStage.title}** ➔ *${currentStage.description}*`
  ];

  const buildDungeonEmbed = () => {
    const isChoice = currentStage.type === 'choice';
    const hpPercent = Math.max(0, Math.round((userHp / effectiveMaxHp) * 100));

    let desc = `📍 **Zindan:** ${selectedDungeon.icon} **${selectedDungeon.name}**\n` +
               `${EMOJIS.parsomen} **Aşama ${currentStageIndex + 1}/${selectedDungeon.stages.length}:** ${currentStage.title}\n` +
               `📖 *${currentStage.description}*\n\n` +
               `### ${EMOJIS.hp || EMOJIS.hp} Senin Canın: \`${userHp} / ${effectiveMaxHp} HP\` (%${hpPercent})\n\n`;

    if (!isChoice) {
      const enemyPercent = Math.max(0, Math.round((enemyHp / enemyMaxHp) * 100));
      desc += `### ${enemyIcon} Düşman Canı: \`${enemyHp} / ${enemyMaxHp} HP\` (%${enemyPercent})\n\n`;
    }

    desc += `**${EMOJIS.parsomen} Zindan Günlüğü:**\n${log.slice(-3).join('\n')}`;

    const embed = new EmbedBuilder()
      .setColor(selectedDungeon.color as any || '#8B0000')
      .setTitle(`${selectedDungeon.icon} ${selectedDungeon.name.toUpperCase()}`)
      .setDescription(safeDescription(desc, 3900))
      .setFooter({ text: 'Zindandan kaçış yok • Ya zafer ya ölüm!' });

    if (isChoice && currentStage.choices) {
      const choiceRow = new ActionRowBuilder<ButtonBuilder>();
      currentStage.choices.forEach(c => {
        choiceRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`dungeon_choice_${c.id}`)
            .setLabel(c.name)
            .setEmoji(c.icon)
            .setStyle(ButtonStyle.Primary)
        );
      });
      return { embed, rows: [choiceRow] };
    }

    // Normal Savaş Butonları
    const atkBtn = new ButtonBuilder()
      .setCustomId('dungeon_attack')
      .setLabel('Saldır')
      .setEmoji(EMOJIS.kilic || EMOJIS.atk)
      .setStyle(ButtonStyle.Danger);

    const skillBtn = new ButtonBuilder()
      .setCustomId('dungeon_skill')
      .setLabel(userClass ? userClass.skillName : 'Kıyamet Vuruşu')
      .setEmoji(EMOJIS.ates || EMOJIS.atk)
      .setStyle(ButtonStyle.Primary)
      .setDisabled(skillCooldown);

    const potionItem = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND quantity > 0').get(userId, 'iksir') as any;
    const potionBtn = new ButtonBuilder()
      .setCustomId('dungeon_potion')
      .setLabel(`İksir İç (${potionItem ? potionItem.quantity : 0})`)
      .setEmoji(EMOJIS.iksir)
      .setStyle(ButtonStyle.Success)
      .setDisabled(!potionItem || userHp >= effectiveMaxHp);

    embed.setImage('attachment://banner.png');
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(atkBtn, skillBtn, potionBtn);
    return { embed, rows: [row] };
  };

  const bannerPath = await generateBanner('zindan');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed: initialEmbed, rows: initialRows } = buildDungeonEmbed();
  const dMsg = await message.reply({
    embeds: [initialEmbed],
    components: initialRows,
    files: [attachment]
  });

  const collector = dMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 120000
  });

  let interactionRef: any = null;
  let lastDungeonVictoryEmbed: EmbedBuilder | null = null;

  const updateMessage = async (payload: { embeds?: EmbedBuilder[], components?: ActionRowBuilder<ButtonBuilder>[] }) => {
    try {
      await interactionRef?.editReply(payload);
    } catch (_) {
      await dMsg.edit(payload).catch(() => {});
    }
  };

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({
        content: `${EMOJIS.olum} Bu senin zindanın değil fani! Kendi zindanına girmek için \`!zindan\` yazabilirsin.`,
        ephemeral: true
      }).catch(() => {});
      return;
    }

    interactionRef = interaction;
    await interaction.deferUpdate().catch(() => {});
    collector.resetTimer({ time: 120000 });

    try {
      // 0. Anında Kuşanma Butonu
      if (interaction.customId.startsWith('equip_dropped_')) {
        const dropId = parseInt(interaction.customId.replace('equip_dropped_', ''), 10);
        const droppedItem = db.prepare('SELECT * FROM inventory WHERE id = ? AND user_id = ?').get(dropId, userId) as any;

        if (droppedItem) {
          const reqLevel = getItemRequiredLevel(droppedItem);
          const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
          if (freshUser.level < reqLevel) {
            await interaction.followUp({
              content: `${EMOJIS.olum} **GEREKSİNİM YETERSİZ!**\n**${droppedItem.item_name}** [${droppedItem.rarity}] kuşanmak için en az **Seviye ${reqLevel}** olmalısın! (Mevcut Seviyen: ${freshUser.level})\nEşya çantana güvenle kaldırıldı (\`!envanter\`).`,
              ephemeral: true
            }).catch(() => {});
            return;
          }

          const sameTypeEquipped = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND equipped = 1').all(userId, droppedItem.item_type) as any[];
          for (const eq of sameTypeEquipped) {
            db.prepare('UPDATE inventory SET equipped = 0 WHERE id = ?').run(eq.id);
            db.prepare(`
              UPDATE users 
              SET atk = MAX(5, atk - ?), def = MAX(1, def - ?), crit = MAX(1, crit - ?), max_hp = MAX(50, max_hp - ?)
              WHERE id = ?
            `).run(eq.atk_bonus, eq.def_bonus, eq.crit_bonus, eq.hp_bonus, userId);
          }

          db.prepare('UPDATE inventory SET equipped = 1 WHERE id = ?').run(droppedItem.id);
          db.prepare(`
            UPDATE users 
            SET atk = atk + ?, def = def + ?, crit = crit + ?, max_hp = max_hp + ?, hp = hp + ?
            WHERE id = ?
          `).run(droppedItem.atk_bonus, droppedItem.def_bonus, droppedItem.crit_bonus, droppedItem.hp_bonus, droppedItem.hp_bonus, userId);

          const equippedBtn = new ButtonBuilder()
            .setCustomId(`equipped_${droppedItem.id}`)
            .setLabel('Kuşanıldı')
            .setEmoji(EMOJIS.onay)
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(true);

          const newRow = new ActionRowBuilder<ButtonBuilder>().addComponents(equippedBtn);
          await updateMessage({ embeds: lastDungeonVictoryEmbed ? [lastDungeonVictoryEmbed] : undefined, components: [newRow] });
          collector.stop();
          return;
        }
      }

      // 1. İksir Kullanımı
      if (interaction.customId === 'dungeon_potion') {
        const potionItem = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND quantity > 0').get(userId, 'iksir') as any;
        if (potionItem) {
          userHp = Math.min(effectiveMaxHp, userHp + potionItem.hp_bonus);
          if (potionItem.quantity > 1) {
            db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(potionItem.id);
          } else {
            db.prepare('DELETE FROM inventory WHERE id = ?').run(potionItem.id);
          }
          log.push(`${EMOJIS.iksir_ic} İksir içtin ve \`+${potionItem.hp_bonus}\` Can yeniledin!`);
        }
      }

      // 2. Karar Noktası Seçimi (Choice)
      if (interaction.customId.startsWith('dungeon_choice_')) {
        const choiceId = interaction.customId.replace('dungeon_choice_', '');
        const choice = currentStage.choices?.find(c => c.id === choiceId);

        if (choice) {
          log.push(`${EMOJIS.nadir} ${choice.resultMessage}`);
          if (choice.effectType === 'heal') {
            userHp = Math.min(effectiveMaxHp, userHp + choice.effectValue);
          } else if (choice.effectType === 'gold') {
            db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(choice.effectValue, userId);
          } else if (choice.effectType === 'aether') {
            db.prepare('UPDATE users SET aether = aether + ? WHERE id = ?').run(choice.effectValue, userId);
          } else if (choice.effectType === 'buff_atk') {
            bonusAtk += choice.effectValue;
          } else if (choice.effectType === 'weaken_boss') {
            enemyDef = Math.max(5, enemyDef - choice.effectValue);
          } else if (choice.effectType === 'risk_reward') {
            userHp = Math.max(10, userHp - 25);
            db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(choice.effectValue, userId);
          }

          // Sonraki Aşamaya Geç
          currentStageIndex++;
          currentStage = selectedDungeon.stages[currentStageIndex];
          enemyName = currentStage.enemyName || 'Muhafız';
          enemyHp = currentStage.enemyHp || 250;
          enemyMaxHp = enemyHp;
          enemyAtk = currentStage.enemyAtk || 35;
          enemyDef = currentStage.enemyDef || 12;
          enemyIcon = currentStage.enemyIcon || EMOJIS.boss;

          log.push(`${EMOJIS.darbe} **Aşama ${currentStageIndex + 1}:** ${currentStage.title} başladı!`);
        }
      }

      // 3. Saldırı & Yetenekler
      if (interaction.customId === 'dungeon_attack' || interaction.customId === 'dungeon_skill') {
        const isSkill = interaction.customId === 'dungeon_skill';
        const isCrit = Math.random() * 100 <= effectiveCrit;
        const multiplier = isSkill ? 2.4 : (isCrit ? 1.75 : 1.0);

        const currentEffectiveAtk = effectiveAtk + bonusAtk;
        const playerDmg = Math.max(12, Math.floor((currentEffectiveAtk * multiplier) - (enemyDef * 0.4)));
        enemyHp = Math.max(0, enemyHp - playerDmg);

        log.push(isSkill 
          ? `${EMOJIS.nadir} **${userClass?.skillName || 'Yetenek'}** ile Boss'un zırhını çatlattın: **${playerDmg}** HASAR!` 
          : `${EMOJIS.kilic} Kılıcınla vurdun: **${playerDmg}** hasar! ${isCrit ? `${EMOJIS.darbe} (KRİTİK!)` : ''}`
        );

        if (isSkill) skillCooldown = true;

        if (enemyHp > 0) {
          const bossDmg = Math.max(8, Math.floor(enemyAtk - (effectiveDef * 0.45)));
          userHp = Math.max(0, userHp - bossDmg);
          log.push(`${EMOJIS.darbe} **${enemyName}** vurdu: Sana **${bossDmg}** hasar verdi!`);
        }
      }

      // 4. Aşama Tamamlandı mı?
      if (enemyHp <= 0 && currentStage.type !== 'choice') {
        if (currentStageIndex + 1 < selectedDungeon.stages.length) {
          // Sonraki Aşamaya İlerle
          currentStageIndex++;
          currentStage = selectedDungeon.stages[currentStageIndex];
          enemyName = currentStage.enemyName || 'Muhafız';
          enemyHp = currentStage.enemyHp || 300;
          enemyMaxHp = enemyHp;
          enemyAtk = currentStage.enemyAtk || 40;
          enemyDef = currentStage.enemyDef || 15;
          enemyIcon = currentStage.enemyIcon || EMOJIS.boss;
          skillCooldown = false; // Yetenek sıfırlanır

          log.push(`🎉 **Aşama Tamamlandı!** İlerliyorsun: **${currentStage.title}**!`);
          const { embed: nextEmbed, rows: nextRows } = buildDungeonEmbed();
          await updateMessage({ embeds: [nextEmbed], components: nextRows });
          return;
        }

        // TÜM ZİNDAN BİTTİ (BÜYÜK ZAFER!)
        const luck = getPlayerLuck(user);
        const droppedItem = rollDropLoot(true, luck.totalLuck, user.level);
        const aetherFound = selectedDungeon.aetherReward;
        const goldReward = selectedDungeon.goldReward;
        const xpReward = selectedDungeon.xpReward;

        let dropText = '';
        let dropActionRow: ActionRowBuilder<ButtonBuilder> | null = null;

        if (droppedItem) {
          const itemType = (droppedItem.type === 'yay' || droppedItem.type === 'asa') ? 'silah' : droppedItem.type;
          const res = db.prepare(`
            INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, set_id, passive_effect, icon, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
          `).run(
            userId, 
            droppedItem.name, 
            itemType, 
            droppedItem.rarity, 
            droppedItem.atkBonus, 
            droppedItem.defBonus, 
            droppedItem.hpBonus, 
            droppedItem.critBonus,
            droppedItem.setId || null,
            droppedItem.passiveEffect || null,
            droppedItem.icon || null,
            droppedItem.description || ''
          );

          const newId = res.lastInsertRowid;
          let statBonuses = [];
          if (droppedItem.atkBonus > 0) statBonuses.push(`+${droppedItem.atkBonus} ATK`);
          if (droppedItem.defBonus > 0) statBonuses.push(`+${droppedItem.defBonus} DEF`);
          if (droppedItem.hpBonus > 0) statBonuses.push(`+${droppedItem.hpBonus} HP`);
          if (droppedItem.critBonus > 0) statBonuses.push(`+%${droppedItem.critBonus} CRIT`);

          let passiveText = droppedItem.passiveEffect ? `\n${EMOJIS.karanlik_lanet} **Özel Pasif:** *${droppedItem.passiveEffect}*` : '';
          let setText = droppedItem.setId ? `\n${EMOJIS.nadir} **Ekipman Seti:** \`${droppedItem.setId}\`` : '';

          const reqLevel = getItemRequiredLevel(droppedItem);
          dropText = `\n\n${EMOJIS.tac} **ZİNDAN SANDIĞI AÇILDI:**\n` +
            `**${droppedItem.icon} ${droppedItem.name}** [**${droppedItem.rarity.toUpperCase()}**] • **Gereksinim: Seviye ${reqLevel}**\n` +
            `📊 Değerler: \`${statBonuses.join(', ')}\`${passiveText}${setText}\n` +
            `*${droppedItem.description}*`;

          const equipBtn = new ButtonBuilder()
            .setCustomId(`equip_dropped_${newId}`)
            .setLabel(`Hemen Kuşan (${droppedItem.name.split(' ')[0]})`)
            .setEmoji(EMOJIS.blok)
            .setStyle(ButtonStyle.Success);

          dropActionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(equipBtn);
        }

        // Fraksiyon Skoru (+40 Puan)
        db.prepare('UPDATE faction_stats SET score = score + 40 WHERE faction = ?').run(user.faction);

        let newXp = user.xp + xpReward;
        let newLevel = user.level;
        let newMaxHp = effectiveMaxHp;
        let newStatPoints = user.stat_points;
        let levelUpText = '';

        const requiredXp = GAME_BALANCE.LEVELING.getXpRequirement(user.level);
        if (newXp >= requiredXp) {
          newLevel += 1;
          newXp -= requiredXp;
          newMaxHp += 20;
          newStatPoints += 3;
          userHp = newMaxHp;
          levelUpText = `\n\n🎉 **SEVİYE ATLADIN! [Seviye ${newLevel}]**\n${EMOJIS.hp} Canın Fullendi!\n⭐ **+3 Serbest Stat Puanı Kazandın!** (\`!stat\`)`;
        }

        db.prepare(`
          UPDATE users 
          SET hp = ?, max_hp = ?, xp = ?, level = ?, stat_points = ?, 
              gold = gold + ?, aether = aether + ?, last_dungeon = ?,
              dungeons_cleared = dungeons_cleared + 1, total_faction_points = total_faction_points + 40
          WHERE id = ?
        `).run(Math.max(1, userHp), newMaxHp, newXp, newLevel, newStatPoints, goldReward, aetherFound, now, userId);

        incrementQuestProgress(userId, 'clear_dungeon', 1);
        checkAchievements(userId);
        releaseCombatLock(userId);

        const victoryEmbed = new EmbedBuilder()
          .setColor('#ffd700')
          .setTitle(`${EMOJIS.zafer} ZİNDAN FATİHİ: ${selectedDungeon.name.toUpperCase()} TEMİZLENDİ!`)
          .setDescription(
            safeDescription(
              `**${message.author.username}**, zindanın tüm dalgalarını aştın ve son patronu yerle bir ettin!\n\n` +
              `${EMOJIS.altin} **Kazanılan Ödüller:**\n` +
              `• \`+${goldReward}\` 🪙 Kül Altını\n` +
              `• \`+${xpReward}\` XP\n` +
              `• \`+${aetherFound}\` ${EMOJIS.aether} **İlahi İlik (Aether)** (Zanaatta kullanılır: \`!uret\`)\n` +
              `• 🍀 **Şans Faktörü:** \`%${luck.totalLuck.toFixed(0)}\`\n` +
              `${EMOJIS.demir} **${user.faction === 'demir' ? 'Demir Tacı Lejyonu' : 'Kara Miras Paktı'}** hanesine \`+40\` Savaş Puanı eklendi!` +
              dropText +
              levelUpText +
              `\n\n${EMOJIS.hp} Kalan Canın: \`${Math.max(1, userHp)} / ${newMaxHp} HP\``,
              3900
            )
          )
          .setFooter({ text: 'Zindan Fatihi • !envanter ile eşyalarına bak | Diğer Zindanlar: !zindan liste' });

        lastDungeonVictoryEmbed = victoryEmbed;
        await updateMessage({
          embeds: [victoryEmbed],
          components: dropActionRow ? [dropActionRow] : []
        });
        if (!dropActionRow) collector.stop();
        return;
      }

      // 5. Yenilgi veya Ölüm Durumu
      if (userHp <= 0) {
        const deathRes = await processPlayerDeath(userId, message.guild, effectiveMaxHp);

        if (deathRes.survived) {
          userHp = deathRes.reviveHp;
          log.push(deathRes.combatMessage);

          // Tılsım canlandırdı! Zindan dövüşü devam eder
          const { embed: updatedEmbed, rows: updatedRows } = buildDungeonEmbed();
          await updateMessage({
            embeds: [updatedEmbed],
            components: updatedRows
          });
          return;
        } else {
          // Kesin Ölüm (Permadeath)
          releaseCombatLock(userId);
          const permadeathEmbed = buildPermadeathEmbed(message.author.username, enemyName);
          await updateMessage({
            embeds: [permadeathEmbed],
            components: []
          });
          collector.stop();
          return;
        }
      }

      const { embed: updatedEmbed, rows: updatedRows } = buildDungeonEmbed();
      await updateMessage({
        embeds: [updatedEmbed],
        components: updatedRows
      });
    } catch (err: any) {
      console.error('Zindan dövüş hatası:', err);
      releaseCombatLock(userId);
    }
  });

  collector.on('end', async (_, reason) => {
    releaseCombatLock(userId);
    if (reason === 'time') {
      try {
        db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(Math.max(1, userHp), userId);
        await dMsg.edit({ components: [] }).catch(() => {});
      } catch (_) {}
    }
  });
}
