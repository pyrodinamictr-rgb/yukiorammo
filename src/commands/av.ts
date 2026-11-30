import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ComponentType,
  AttachmentBuilder 
} from 'discord.js';
import path from 'path';
import fs from 'fs';
import db from '../database';
import { CLASSES } from '../constants/classes';
import { rollDropLoot, rollMiniBossLoot, RARITY_COLORS, LootItem, getItemRequiredLevel } from '../constants/lootTable';
import { calculateActiveSetBonuses } from '../constants/sets';
import { EMOJIS } from '../utils/emojis';
import { acquireCombatLock, releaseCombatLock } from '../utils/combatLock';
import { getPlayerLuck } from '../utils/luck';
import { incrementQuestProgress, checkAchievements } from '../systems/progressSystem';
import { pickMonsterForUser, getZoneForLevel, DetailedMonster } from '../constants/monsters';
import { getAvailableSkills, Skill } from '../constants/skills';
import { generateBanner } from '../services/bannerService';
import { generateMonsterCard } from '../services/monsterCardService';
import { safeDescription } from '../utils/format';
import { GAME_BALANCE } from '../config/gameBalance';
import { processPlayerDeath, buildPermadeathEmbed } from '../systems/deathSystem';

export async function handleAv(message: Message) {
  const userId = message.author.id;
  let user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: `${EMOJIS.tac} Ava çıkmadan önce bir fraksiyona katılmalısın! \`!basla\` yaz.` });
  }

  if (user.hp <= 15) {
    return message.reply({
      content: `${EMOJIS.yaralama} **Ağır yaralısın! [Canın: ${user.hp}/${user.max_hp}]**\nBu halde vahşi topraklara adım atamazsın fani. Kamp ateşinde dinlen (\`!dinlen\`) veya iksir iç (\`!envanter\`).`
    });
  }

  // Cooldown kontrolü (10 saniye)
  const now = Math.floor(Date.now() / 1000);
  const cooldown = 10;
  if (user.last_hunt && (now - user.last_hunt) < cooldown) {
    const kalan = cooldown - (now - user.last_hunt);
    return message.reply({ content: `${EMOJIS.yenile} Soluklan fani! Bir sonraki keşif için **${kalan}** saniye beklemelisin.` });
  }

  // Savaş Kilidi (Çift İşlem Engeli)
  if (!acquireCombatLock(userId, 'hunt')) {
    return message.reply({ content: `${EMOJIS.darbe} **Zaten aktif bir savaştasın!** Önce mevcut dövüşünü tamamla fani.` });
  }

  // Oyuncunun Bölgesi ve Set Bonusları
  const zone = getZoneForLevel(user.level);
  const equippedItems = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND equipped = 1').all(userId) as any[];
  const activeSetBonuses = calculateActiveSetBonuses(equippedItems);
  let setBonusAtk = 0;
  let setBonusDef = 0;
  let setBonusCrit = 0;
  let setBonusHp = 0;
  const activePassives: string[] = [];

  activeSetBonuses.forEach(b => {
    setBonusAtk += b.totalAtk;
    setBonusDef += b.totalDef;
    setBonusCrit += b.totalCrit;
    setBonusHp += b.totalHp;
    activePassives.push(...b.activePassives);
  });

  const activePet = db.prepare('SELECT * FROM user_pets WHERE user_id = ? AND active = 1').get(userId) as any;
  let petBonusAtk = 0;
  let petBonusDef = 0;
  let petBonusCrit = 0;
  let petBonusLuck = 0;
  let petXpMult = 1.0;

  if (activePet && (activePet.happiness || 0) > 10) {
    const pMultiplier = 1 + ((activePet.level - 1) * 0.12);
    const effVal = Math.floor(activePet.bonus_val * pMultiplier);
    if (activePet.bonus_type === 'combat_atk') petBonusAtk = effVal;
    else if (activePet.bonus_type === 'combat_def') petBonusDef = effVal;
    else if (activePet.bonus_type === 'crit_death') petBonusCrit = effVal;
    else if (activePet.bonus_type === 'gold_luck') petBonusLuck = effVal;
    else if (activePet.bonus_type === 'xp_boost') petXpMult = 1 + (effVal / 100);
  }

  const effectiveAtk = user.atk + setBonusAtk + petBonusAtk;
  const effectiveDef = user.def + setBonusDef + petBonusDef;
  const effectiveCrit = user.crit + setBonusCrit + petBonusCrit;
  const effectiveMaxHp = user.max_hp + setBonusHp;
  let userHp = Math.min(effectiveMaxHp, user.hp + setBonusHp);

  // ==========================================
  // AŞAMA 1: KEŞİF VE İZ SÜRME MERKEZİ (ZAR OYUNU)
  // ==========================================
  const bannerPath = await generateBanner('av');
  const bannerAttachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const hubEmbed = new EmbedBuilder()
    .setColor('#ff5722')
    .setTitle(`${EMOJIS.harita} KEŞİF SEFERİ: ${zone.name.toUpperCase()}`)
    .setDescription(
      `${EMOJIS.parsomen} *Vaelkrag'ın puslu topraklarında taze canavar izleri tütüyor.*\n\n` +
      `**Savaşçı Durumu:**\n` +
      `• ${EMOJIS.hp} **Can Gücü:** \`${user.hp} / ${effectiveMaxHp} HP\`\n` +
      `• ${EMOJIS.atk} **Saldırı:** \`${effectiveAtk}\` | ${EMOJIS.def} **Savunma:** \`${effectiveDef}\` | ${EMOJIS.crit} **Kritik:** \`%${effectiveCrit}\`\n` +
      `• ${EMOJIS.seviye} **Bölge Seviyesi:** ${zone.minLevel}-${zone.maxLevel} • *${zone.name}*\n\n` +
      `**Kaderini Nasıl Belirleyeceksin?**\n` +
      `• **İz Sür (Zar At):** 20'lik kader zarı atarak bölgeyi araştır. Yüksek zar kadim bir mini boss inini ya da nadir ganimetleri açığa çıkarır; düşük zar ise tehlikeli bir pusuya düşürür!\n` +
      `• **Doğrudan Saldır:** Vakit kaybetmeden bölgedeki en yakın düşmanın üzerine atıl.\n` +
      `• **Kampa Dön:** Güvenli kamp ateşine geri çekil.`
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Yukiora MMO • Bir seçenek seçerek hamleni başlat' });

  const hubRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId('hunt_track')
      .setLabel('İz Sür (Zar At)')
      .setEmoji(EMOJIS.harita)
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('hunt_direct')
      .setLabel('Doğrudan Saldır')
      .setEmoji(EMOJIS.kilic || EMOJIS.darbe)
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('hunt_retreat')
      .setLabel('Kampa Dön')
      .setEmoji(EMOJIS.dinlen)
      .setStyle(ButtonStyle.Secondary)
  );

  const mainMsg = await message.reply({
    embeds: [hubEmbed],
    components: [hubRow],
    files: [bannerAttachment]
  });

  const hubCollector = mainMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 60000
  });

  hubCollector.on('collect', async (hubInteraction) => {
    if (hubInteraction.user.id !== userId) {
      await hubInteraction.reply({
        content: `${EMOJIS.olum} Bu senin izin değil fani! Kendi keşfini başlatmak için \`!av\` yaz.`,
        ephemeral: true
      }).catch(() => {});
      return;
    }

    // DISCORD ZAMAN AŞIMINI ÖNLE: Anında yanıt ver
    await hubInteraction.deferUpdate().catch(() => {});
    hubCollector.stop('selected');

    // 1. Kampa Çekilme
    if (hubInteraction.customId === 'hunt_retreat') {
      releaseCombatLock(userId);
      const retreatEmbed = new EmbedBuilder()
        .setColor('#64748b')
        .setTitle(`${EMOJIS.dinlen} KAMPA GERİ ÇEKİLDİN`)
        .setDescription('Kaderini zorlamaktan kaçındın ve kamp ateşinin güvenli sıcaklığına geri döndün.\nTekrar keşfe çıkmak için: `!av`')
        .setFooter({ text: 'Yukiora MMO • Kamp ateşi her zaman açıktır' });

      await hubInteraction.editReply({
        embeds: [retreatEmbed],
        components: [],
        files: []
      }).catch(() => {});
      return;
    }

    // 2. Zar Atma veya Doğrudan Av
    let monsterData: DetailedMonster;
    let initialGreeting = '';
    let d20LuckBonus = 0;

    if (hubInteraction.customId === 'hunt_track') {
      const roll = Math.floor(Math.random() * 20) + 1; // 1-20 D20 zarı

      if (roll >= 16) {
        // Efsanevi Mini Boss veya Nadir Yaratık İni
        d20LuckBonus = 15; // Mükemmel zar şans bonusu
        monsterData = pickMonsterForUser(user.level, true);
        initialGreeting = `${EMOJIS.harita} **D20 KADER ZARI: [${roll}] — MÜKEMMEL İZ SÜRÜŞ! (+%15 Şans)**\n${EMOJIS.miniboss} Çalıların ve kayalıkların ardında gizlenmiş heybetli bir in keşfettin!\n${EMOJIS.tac} **${monsterData.name}** ininden kükreyerek çıktı!`;
      } else if (roll >= 6) {
        // Başarılı Takip
        d20LuckBonus = 5;
        monsterData = pickMonsterForUser(user.level, false);
        initialGreeting = `${EMOJIS.harita} **D20 KADER ZARI: [${roll}] — BAŞARILI TAKİP! (+%5 Şans)**\nYaratığın taze ayak izlerini sessizce sürerek **${monsterData.name}** yaratığını gafil avladın!`;
      } else {
        // Pusuya Düşüş (Düşük Zar)
        d20LuckBonus = 0;
        monsterData = pickMonsterForUser(user.level, false);
        const ambushDmg = Math.max(4, Math.floor(monsterData.atk * 0.35));
        userHp = Math.max(1, userHp - ambushDmg);
        initialGreeting = `${EMOJIS.harita} **D20 KADER ZARI: [${roll}] — PUSUYU FARK EDEMEDİN!**\n${EMOJIS.yaralama} **${monsterData.name}** arkandaki gölgelerden aniden atılarak sana **${ambushDmg}** can hasarı vurdu!`;
      }
    } else {
      // Doğrudan Hücum
      d20LuckBonus = 0;
      monsterData = pickMonsterForUser(user.level, false);
      initialGreeting = `${EMOJIS.darbe} **Hiç beklemeden saldırıya geçtin!** Çoraklıkta karşına çıkan **${monsterData.name}** ile dövüş başladı!`;
    }

    // ==========================================
    // AŞAMA 2: CANAVAR SAVAŞ KARTI VE DÖVÜŞ
    // ==========================================
    let monsterHp = monsterData.hp;
    let defending = false;
    let turnCounter = 0;
    let miniBossEnraged = false;

    // Kullanılabilir Sınıf Yetenekleri (Maksimum 3 Yetenek)
    const availableSkills: Skill[] = user.class ? getAvailableSkills(user.class, user.level) : [];
    const skillCooldowns: Record<string, number> = {};

    let battleLog: string[] = [initialGreeting];
    if (activePet && (activePet.happiness || 0) > 10) {
      battleLog.push(`🐾 **Yoldaşın ${activePet.custom_name || activePet.name}** (Lv.${activePet.level}) sana eşlik ediyor!`);
    }
    if (activeSetBonuses.length > 0) {
      battleLog.push(`${EMOJIS.set} **Aktif Set:** ${activeSetBonuses.map(b => b.setName).join(', ')} *(+${setBonusAtk} ATK, +${setBonusDef} DEF)*`);
    }

    // YARATIĞIN ÖZEL 800x420 SAVAŞ KARTINI OLUŞTUR
    const monsterCardPath = await generateMonsterCard(monsterData);
    const cardAttachment = new AttachmentBuilder(monsterCardPath, { name: 'monster.png' });

    const buildCombatEmbed = () => {
      const isDemir = user.faction === 'demir';
      const monsterHpPercent = Math.max(0, Math.round((monsterHp / monsterData.hp) * 100));
      const userHpPercent = Math.max(0, Math.round((userHp / effectiveMaxHp) * 100));

      let embedColor: any = isDemir ? '#ff3b30' : '#af52de';
      let titlePrefix = 'SAVAŞ MEYDANI';
      if (monsterData.isMiniBoss) {
        embedColor = '#ff2d55';
        titlePrefix = 'MİNİ BOSS KARŞILAŞMASI';
      } else if (monsterData.isRare) {
        embedColor = '#ffd700';
        titlePrefix = 'NADİR KARŞILAŞMA';
      }

      const monsterIcon = monsterData.icon || (monsterData.isMiniBoss ? EMOJIS.miniboss : EMOJIS.canavar);

      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setTitle(`${monsterIcon} ${titlePrefix}: ${monsterData.name.toUpperCase()}`)
        .setDescription(
          safeDescription(
            `${EMOJIS.harita} **Bölge:** ${zone.name} • Seviye ${zone.minLevel}-${zone.maxLevel}\n` +
            `${EMOJIS.parsomen} *${monsterData.description}*\n\n` +
            `### ${monsterIcon} Düşman Canı: \`${monsterHp} / ${monsterData.hp} HP\` — %${monsterHpPercent}\n` +
            `### ${EMOJIS.hp} Senin Canın: \`${userHp} / ${effectiveMaxHp} HP\` — %${userHpPercent}\n\n` +
            `**${EMOJIS.gunluk} Savaş Günlüğü:**\n${battleLog.slice(-3).join('\n')}`,
            3900
          )
        )
        // Yaratık kartı savaş boyunca daima ekranda kalır (ölene kadar)
        .setImage('attachment://monster.png')
        .setFooter({ text: 'Yukiora MMO • Hamleni seç ve dövüşe devam et' });

      // Buton Satırı 1: Normal Saldırı + Yetenekler
      const row1 = new ActionRowBuilder<ButtonBuilder>();
      
      const attackBtn = new ButtonBuilder()
        .setCustomId('combat_attack')
        .setLabel('Saldır')
        .setEmoji(EMOJIS.kilic || EMOJIS.darbe)
        .setStyle(ButtonStyle.Danger);
      row1.addComponents(attackBtn);

      const extraSkillButtons: ButtonBuilder[] = [];

      availableSkills.forEach((sk) => {
        const cd = skillCooldowns[sk.id] || 0;
        const emojiKey = sk.customEmojiKey || 'ofke';
        const skillEmoji = EMOJIS[emojiKey] || EMOJIS.ates || EMOJIS.kilic;
        const isReady = cd === 0;
        const sBtn = new ButtonBuilder()
          .setCustomId(`combat_skill_${sk.id}`)
          .setLabel(isReady ? sk.name : `${sk.name} [${cd}]`)
          .setStyle(isReady ? ButtonStyle.Primary : ButtonStyle.Secondary)
          .setDisabled(!isReady);
        if (skillEmoji) {
          try { sBtn.setEmoji(skillEmoji); } catch (_) {}
        }
        if (row1.components.length < 5) {
          row1.addComponents(sBtn);
        } else {
          extraSkillButtons.push(sBtn);
        }
      });

      // Buton Satırı 2: Savunma + İksir (+ Kalan Yetenekler)
      const row2 = new ActionRowBuilder<ButtonBuilder>();

      const defendBtn = new ButtonBuilder()
        .setCustomId('combat_defend')
        .setLabel(defending ? 'Siperdesin' : 'Siper Al')
        .setEmoji(EMOJIS.kalkan || EMOJIS.blok)
        .setStyle(defending ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setDisabled(defending);
      row2.addComponents(defendBtn);

      const potionItem = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND quantity > 0').get(userId, 'iksir') as any;
      const hasPotion = !!potionItem;
      const canDrink = hasPotion && userHp < effectiveMaxHp;
      const potionBtn = new ButtonBuilder()
        .setCustomId('combat_potion')
        .setLabel(hasPotion ? `İksir İç [${potionItem.quantity}]` : 'İksir Yok')
        .setEmoji(EMOJIS.iksir || EMOJIS.iksir_ic)
        .setStyle(hasPotion ? ButtonStyle.Success : ButtonStyle.Secondary)
        .setDisabled(!canDrink);
      row2.addComponents(potionBtn);

      for (const extraBtn of extraSkillButtons) {
        if (row2.components.length < 5) {
          row2.addComponents(extraBtn);
        }
      }

      return { embed, rows: [row1, row2] };
    };

    const { embed: initialCombatEmbed, rows: initialCombatRows } = buildCombatEmbed();

    await hubInteraction.editReply({
      embeds: [initialCombatEmbed],
      components: initialCombatRows,
      files: [cardAttachment]
    }).catch(async () => {
      await mainMsg.edit({
        embeds: [initialCombatEmbed],
        components: initialCombatRows,
        files: [cardAttachment]
      }).catch(() => {});
    });

    // DÖVÜŞ ETKİLEŞİM TOPLAYICISI
    const combatCollector = mainMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 120000
    });

    let turnProcessing = false;
    let lastVictoryEmbed: EmbedBuilder | null = null;

    combatCollector.on('collect', async (combatInteraction) => {
      if (combatInteraction.user.id !== userId) {
        await combatInteraction.reply({
          content: `${EMOJIS.olum} Bu senin dövüşün değil fani! Kendi avını başlatmak için \`!av\` yazabilirsin.`,
          ephemeral: true
        }).catch(() => {});
        return;
      }

      // DISCORD 3 SANİYE ZAMAN AŞIMINI ÖNLE: Anında defer et!
      await combatInteraction.deferUpdate().catch(() => {});

      if (turnProcessing) return;
      turnProcessing = true;
      combatCollector.resetTimer({ time: 120000 });

      const updateCombatMessage = async (payload: { embeds?: EmbedBuilder[], components?: ActionRowBuilder<ButtonBuilder>[], files?: any[] }) => {
        try {
          await combatInteraction.editReply(payload as any);
        } catch (_) {
          await mainMsg.edit(payload as any).catch(() => {});
        }
      };

      try {
        // 1. İksir Kullanımı
        if (combatInteraction.customId === 'combat_potion') {
          const potionItem = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND quantity > 0').get(userId, 'iksir') as any;
          if (potionItem) {
            userHp = Math.min(effectiveMaxHp, userHp + potionItem.hp_bonus);
            if (potionItem.quantity > 1) {
              db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(potionItem.id);
            } else {
              db.prepare('DELETE FROM inventory WHERE id = ?').run(potionItem.id);
            }
            battleLog.push(`${EMOJIS.iksir_ic} İksir içtin ve \`+${potionItem.hp_bonus}\` Can yeniledin!`);
          }
        }

        // 2. Siper Al (Savunmaya Geç)
        if (combatInteraction.customId === 'combat_defend') {
          defending = true;
          battleLog.push(`${EMOJIS.blok} Kalkanının ardına çekildin; gelen darbeden yarı yarıya korunacaksın!`);
        }

        // 3. Saldırı veya Yetenekler
        if (combatInteraction.customId === 'combat_attack' || combatInteraction.customId.startsWith('combat_skill_')) {
          let multiplier = 1.0;
          let actionTitle = `${EMOJIS.darbe} Saldırdın`;
          let armorPen = 0;
          let extraCrit = 0;
          let healPct = 0;
          let extraDef = 0;
          let currentSkillCastId: string | null = null;

          if (combatInteraction.customId.startsWith('combat_skill_')) {
            const skillId = combatInteraction.customId.replace('combat_skill_', '');
            const skill = availableSkills.find(s => s.id === skillId);
            if (skill) {
              if ((skillCooldowns[skill.id] || 0) > 0) {
                await combatInteraction.followUp({
                  content: `${EMOJIS.kumsaati || EMOJIS.bekle} **${skill.name}** henüz hazır değil! Bekleme süresi: ${skillCooldowns[skill.id]} tur.`,
                  ephemeral: true
                }).catch(() => {});
                const { embed: refreshEmbed, rows: refreshRows } = buildCombatEmbed();
                await updateCombatMessage({
                  embeds: [refreshEmbed],
                  components: refreshRows
                });
                return;
              }
              currentSkillCastId = skill.id;
              multiplier = skill.damageMultiplier;
              const sEmoji = EMOJIS[skill.customEmojiKey] || EMOJIS.darbe;
              actionTitle = `${sEmoji} **${skill.name}**`;
              armorPen = skill.armorPenetration || 0;
              extraCrit = skill.critChanceBonus || 0;
              healPct = skill.healPercent || 0;
              extraDef = skill.defenseBonus || 0;
              skillCooldowns[skill.id] = skill.cooldownTurns;
              if (extraDef > 0) {
                battleLog.push(`${EMOJIS.blok} **${skill.name}** savunmanı \`+${extraDef}\` artırdı!`);
              }
            }
          }

          // Set Pasifi: Kuzgun Ölümcül İnfaz
          if (activePassives.includes('kuzgun_execution') && (monsterHp / monsterData.hp) <= 0.35) {
            multiplier *= 2.0;
            actionTitle += ` ${EMOJIS.pasif} *(ÖLÜMCÜL İNFAZ x2)*`;
          }

          // Kritik ve Kaçınma Hesabı
          const enemyDodged = Math.random() * 100 <= monsterData.dodge;
          if (enemyDodged) {
            battleLog.push(`${EMOJIS.kacis} **${monsterData.name}** çevik bir hareketle saldırından sıyrıldı!`);
          } else {
            const totalCritChance = effectiveCrit + extraCrit;
            const isCrit = Math.random() * 100 <= totalCritChance;
            const critMultiplier = isCrit ? 1.75 : 1.0;

            const effectiveMonsterDef = Math.max(0, monsterData.def * (1 - armorPen));
            let rawDmg = Math.max(10, Math.floor((effectiveAtk * multiplier * critMultiplier) - (effectiveMonsterDef * 0.4)));

            // Set Pasifi: Kaelthor Lav Gazabı
            if (activePassives.includes('kaelthor_wrath') && Math.random() < 0.25) {
              rawDmg = Math.floor(rawDmg * 1.5);
              battleLog.push(`${EMOJIS.alev_patlama} **Kaelthor'un Lav Gazabı Patladı! Ekstra Alev Hasarı!**`);
            }

            monsterHp = Math.max(0, monsterHp - rawDmg);
            battleLog.push(`${actionTitle}: **${rawDmg}** hasar verdin! ${isCrit ? `${EMOJIS.darbe} KRİTİK DARBE!` : ''}`);

            // Set Pasifi: Morgwen Gölge Silsilesi
            if (isCrit && activePassives.includes('morgwen_cascade')) {
              const leech = Math.max(8, Math.floor(rawDmg * 0.25));
              userHp = Math.min(effectiveMaxHp, userHp + leech);
              battleLog.push(`${EMOJIS.karanlik} **Gölge Silsilesi:** \`+${leech}\` Can çaldın!`);
            }

            if (healPct > 0) {
              const healAmount = Math.max(5, Math.floor(rawDmg * healPct));
              userHp = Math.min(effectiveMaxHp, userHp + healAmount);
              battleLog.push(`${EMOJIS.iksir_ic} Can Çalma: \`+${healAmount}\` Can kazandın!`);
            }

            // Yoldaş Özel Savaş Yeteneği (Lv.5+ Evrim Yeteneği)
            if (activePet && (activePet.happiness || 0) > 10 && (activePet.level || 1) >= 5 && Math.random() < 0.35) {
              const petDmg = Math.max(15, Math.floor(effectiveAtk * 0.40));
              monsterHp = Math.max(0, monsterHp - petDmg);
              const petName = activePet.custom_name || activePet.name;
              if (activePet.pet_type === 'ember_fox') {
                battleLog.push(`🦊 **${petName} [Alev Çalımı]:** Köz püskürterek **${petDmg}** alev hasarı vurdu!`);
              } else if (activePet.pet_type === 'shadow_wolf') {
                battleLog.push(`🐺 **${petName} [Kuduz Hamlesi]:** Boğazına atılıp **${petDmg}** gerçek hasar vurdu!`);
              } else if (activePet.pet_type === 'celestial_owl') {
                const healAmt = Math.floor(effectiveMaxHp * 0.15);
                userHp = Math.min(effectiveMaxHp, userHp + healAmt);
                battleLog.push(`🦉 **${petName} [Kutsal Ay Işığı]:** Kanat çırparak seni \`+${healAmt}\` HP iyileştirdi!`);
              } else if (activePet.pet_type === 'lava_turtle') {
                defending = true;
                battleLog.push(`🐢 **${petName} [Magma Siperi]:** Önüne volkanik kalkan ördü; sonraki darbe yarıya inecek!`);
              } else if (activePet.pet_type === 'void_raven') {
                const siphon = Math.floor(petDmg * 0.5);
                userHp = Math.min(effectiveMaxHp, userHp + siphon);
                battleLog.push(`🦅 **${petName} [Ruh Parçalama]:** Ruh özünü koparıp **${petDmg}** hasar vurdu ve \`+${siphon}\` Can tazeledi!`);
              }
            }
          }

          // Canavarın Karşı Saldırısı
          if (monsterHp > 0) {
            turnCounter++;

            // Mini Boss Mekaniği
            if (monsterData.isMiniBoss && monsterData.miniBossMechanic) {
              const mech = monsterData.miniBossMechanic;
              const hpRatio = monsterHp / monsterData.hp;

              if (mech.triggerHpPercent && hpRatio <= (mech.triggerHpPercent / 100) && !miniBossEnraged) {
                if (mech.type === 'enrage') {
                  miniBossEnraged = true;
                  battleLog.push(`${EMOJIS.ofke} ${mech.telegraphMessage}`);
                } else if (mech.type === 'heal') {
                  const healAmt = Math.floor(monsterData.hp * 0.20);
                  monsterHp = Math.min(monsterData.hp, monsterHp + healAmt);
                  battleLog.push(`${EMOJIS.iksir_ic} **${monsterData.name}** köz emerek \`+${healAmt}\` HP tazeledi!`);
                }
              }
            }

            const playerDodged = Math.random() * 100 <= (user.dex * 0.4);
            if (playerDodged) {
              battleLog.push(`${EMOJIS.kacis} Çevikliğinle **${monsterData.name}** darbesinden ustaca sıyrıldın!`);
            } else {
              let incomingDmg = Math.max(5, Math.floor(monsterData.atk - ((effectiveDef + extraDef) * 0.45)));

              if (miniBossEnraged && monsterData.miniBossMechanic?.enrageAtkMult) {
                incomingDmg = Math.floor(incomingDmg * monsterData.miniBossMechanic.enrageAtkMult);
              }

              // Set Pasifi: Titan Muhafızı Yıkılmaz Zırh
              if (activePassives.includes('titan_fortress')) {
                incomingDmg = Math.max(3, Math.floor(incomingDmg * 0.75));
              }

              if (defending) {
                incomingDmg = Math.max(2, Math.floor(incomingDmg * (monsterData.isMiniBoss ? 0.35 : 0.5)));
                defending = false;
                battleLog.push(`${EMOJIS.blok} Kalkanınla darbeyi başarıyla emdin!`);
              }

              userHp = Math.max(0, userHp - incomingDmg);
              battleLog.push(`${EMOJIS.darbe} **${monsterData.name}**: ${monsterData.specialAttack} ➔ **${incomingDmg}** can kaybı!`);

              // Mini Boss Can Çalma
              if (monsterData.isMiniBoss && monsterData.miniBossMechanic?.type === 'drain') {
                const drained = Math.floor(incomingDmg * (monsterData.miniBossMechanic.drainPct || 0.3));
                monsterHp = Math.min(monsterData.hp, monsterHp + drained);
                battleLog.push(`${EMOJIS.yaralama} **${monsterData.name}** kanından beslenerek \`+${drained}\` Can kazandı!`);
              }
            }
          }

          // Cooldown Azaltma (Bu tur kullanılan yetenek hariç diğer yeteneklerin süresi azalır)
          Object.keys(skillCooldowns).forEach(k => {
            if (k !== currentSkillCastId && skillCooldowns[k] > 0) {
              skillCooldowns[k]--;
            }
          });
        }

        // 4. Anında Kuşanma Butonu
        if (combatInteraction.customId.startsWith('equip_dropped_')) {
          const dropId = parseInt(combatInteraction.customId.replace('equip_dropped_', ''), 10);
          const droppedItem = db.prepare('SELECT * FROM inventory WHERE id = ? AND user_id = ?').get(dropId, userId) as any;

          if (droppedItem) {
            const reqLevel = getItemRequiredLevel(droppedItem);
            const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
            if (freshUser.level < reqLevel) {
              await combatInteraction.followUp({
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

            await updateCombatMessage({
              embeds: lastVictoryEmbed ? [lastVictoryEmbed] : undefined,
              components: [newRow]
            });
            combatCollector.stop();
            return;
          }
        }

        // ZAFER: CANAVAR ÖLDÜ MÜ?
        if (monsterHp <= 0) {
          let multiplierBonus = 1.0;
          if (monsterData.isMiniBoss) multiplierBonus = 1.6;
          else if (monsterData.isRare) multiplierBonus = 1.3;

          let petGoldMult = 1.0;
          if (activePet && (activePet.happiness || 0) > 10 && activePet.bonus_type === 'gold_luck') {
            petGoldMult = 1 + (petBonusLuck / 100);
          }

          const goldEarned = Math.floor((monsterData.goldReward + Math.floor(Math.random() * 12)) * multiplierBonus * 0.7 * petGoldMult);
          const xpEarned = Math.floor((monsterData.xpReward + Math.floor(Math.random() * 15)) * multiplierBonus * 0.75 * petXpMult);
          const aetherFound = Math.random() < (monsterData.isMiniBoss ? 0.75 : (monsterData.isRare ? 0.50 : 0.15));

          let droppedItem: LootItem | null = null;
          let droppedMaterial: { name: string; quantity: number } | null = null;

          const playerLuck = getPlayerLuck(user, d20LuckBonus);
          const totalLuckBonus = playerLuck.totalLuck + (monsterData.isRare ? 15 : 0) + petBonusLuck;

          if (monsterData.isMiniBoss) {
            const miniLoot = rollMiniBossLoot(monsterData.minLevel, totalLuckBonus);
            droppedItem = miniLoot.item;
            droppedMaterial = miniLoot.material;
          } else {
            droppedItem = rollDropLoot(false, totalLuckBonus, user.level);
          }

          let dropText = '';
          let dropActionRow: ActionRowBuilder<ButtonBuilder> | null = null;

          if (droppedItem) {
            const reqLevel = getItemRequiredLevel(droppedItem);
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

            let passiveText = droppedItem.passiveEffect ? `\n${EMOJIS.pasif} **Özel Pasif:** *${droppedItem.passiveEffect}*` : '';
            let setText = droppedItem.setId ? `\n${EMOJIS.set} **Ekipman Seti:** \`${droppedItem.setId}\`` : '';

            dropText = `\n\n${EMOJIS.sandik} **GANİMET DÜŞTÜ!**\n` +
              `**${EMOJIS.tac} ${droppedItem.name}** [**${droppedItem.rarity.toUpperCase()}**] • **Gereksinim: Seviye ${reqLevel}**\n` +
              `Değerler: \`${statBonuses.join(', ')}\`${passiveText}${setText}\n` +
              `*${droppedItem.description}*`;

            const equipBtn = new ButtonBuilder()
              .setCustomId(`equip_dropped_${newId}`)
              .setLabel('Hemen Kuşan')
              .setEmoji(EMOJIS.kusan)
              .setStyle(ButtonStyle.Success);

            dropActionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(equipBtn);
          }

          if (droppedMaterial) {
            const existingMat = db.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = ? AND item_type = 'materyal'").get(userId, droppedMaterial.name) as any;
            if (existingMat) {
              db.prepare('UPDATE inventory SET quantity = quantity + ? WHERE id = ?').run(droppedMaterial.quantity, existingMat.id);
            } else {
              db.prepare(`
                INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity, equipped, description, icon)
                VALUES (?, ?, 'materyal', 'Nadir', ?, 0, 'Zanaat ve demirci üretiminde kullanılır.', ?)
              `).run(userId, droppedMaterial.name, droppedMaterial.quantity, EMOJIS.materyal);
            }

            dropText += `\n${EMOJIS.materyal} **Zanaat Materyali:** \`+${droppedMaterial.quantity}\` **${droppedMaterial.name}** çantana eklendi! (\`!uret\`)`;
          }

          let newXp = user.xp + xpEarned;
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
            levelUpText = `\n\n${EMOJIS.zafer} **SEVİYE ATLADIN! [Seviye ${newLevel}]**\n${EMOJIS.hp} Canın Yenilendi!\n${EMOJIS.yildiz} **+3 Serbest Nitelik Puanı!** (\`!stat\` ile dağıt)`;
          }

          const isLeg = droppedItem && (droppedItem.rarity === 'Efsanevi' || droppedItem.rarity === 'Kadim Titan') ? 1 : 0;
          const isMini = monsterData.isMiniBoss ? 1 : 0;

          db.prepare(`
            UPDATE users 
            SET hp = ?, max_hp = ?, xp = ?, level = ?, stat_points = ?, 
                gold = gold + ?, aether = aether + ?, last_hunt = ?,
                monsters_killed = monsters_killed + 1,
                mini_bosses_killed = mini_bosses_killed + ?,
                legendary_found = legendary_found + ?
            WHERE id = ?
          `).run(Math.max(1, userHp), newMaxHp, newXp, newLevel, newStatPoints, goldEarned, aetherFound ? 1 : 0, now, isMini, isLeg, userId);

          // Beastiary Koleksiyon Kaydı
          db.prepare(`
            INSERT INTO monster_kills (user_id, monster_id, kill_count)
            VALUES (?, ?, 1)
            ON CONFLICT(user_id, monster_id) 
            DO UPDATE SET kill_count = kill_count + 1
          `).run(userId, monsterData.id);

          incrementQuestProgress(userId, 'kill_monster', 1);
          checkAchievements(userId);

          // Aktif Pet XP ve Mutluluk Güncellemesi
          if (activePet) {
            let newPetXp = (activePet.xp || 0) + 15;
            let newPetLvl = activePet.level || 1;
            const pReq = newPetLvl * 80;
            if (newPetXp >= pReq && newPetLvl < 10) {
              newPetLvl += 1;
              newPetXp -= pReq;
            }
            const newHappy = Math.max(10, (activePet.happiness || 100) - 2);
            db.prepare('UPDATE user_pets SET xp = ?, level = ?, happiness = ? WHERE id = ?').run(newPetXp, newPetLvl, newHappy, activePet.id);
          }

          releaseCombatLock(userId);

          let victoryTitle = `${EMOJIS.zafer} ZAFER! ${monsterData.name.toUpperCase()} KATLEDİLDİ`;
          let victoryColor: any = '#4caf50';
          if (monsterData.isMiniBoss) {
            victoryTitle = `${EMOJIS.miniboss} MİNİ BOSS YERLE BİR EDİLDİ: ${monsterData.name.toUpperCase()}!`;
            victoryColor = '#e53935';
          } else if (droppedItem) {
            victoryColor = RARITY_COLORS[droppedItem.rarity] || '#4caf50';
          }

          const victoryEmbed = new EmbedBuilder()
            .setColor(victoryColor)
            .setTitle(victoryTitle)
            .setDescription(
              safeDescription(
                `**${message.author.username}**, son darbeyle ${monsterData.isMiniBoss ? 'heybetli mini bossu' : 'yaratığı'} cansız yere serdin!\n\n` +
                `**Kazanılan Ödüller:**\n• \`+${goldEarned}\` ${EMOJIS.altin} Kül Altını\n• \`+${xpEarned}\` ${EMOJIS.yildiz} XP` +
                (aetherFound ? `\n• ${EMOJIS.aether} **Nadir Buluntu:** \`+1\` İlahi İlik!` : '') +
                (monsterData.isMiniBoss ? `\n• ${EMOJIS.miniboss} **Bölge Mini Bossu Katledildi! (+Koleksiyon)**` : '') +
                (monsterData.isRare ? `\n• ${EMOJIS.tac} **Nadir Karşılaşma Bonusu Kazanıldı!**` : '') +
                `\n• 🍀 **Şans Faktörü:** \`%${playerLuck.totalLuck.toFixed(0)}\` *(${playerLuck.breakdown})*` +
                dropText +
                levelUpText +
                `\n\n${EMOJIS.hp} Kalan Canın: \`${Math.max(1, userHp)} / ${newMaxHp} HP\``,
                3900
              )
            )
            .setImage('attachment://monster.png')
            .setFooter({ text: 'Yukiora MMO • Çantan: !envanter | Koleksiyon: !koleksiyon | Üretim: !uret' });

          lastVictoryEmbed = victoryEmbed;
          await updateCombatMessage({
            embeds: [victoryEmbed],
            components: dropActionRow ? [dropActionRow] : []
          });
          if (!dropActionRow) combatCollector.stop();
          return;
        }

        // YENİLGİ VEYA ÖLÜM DURUMU
        if (userHp <= 0) {
          const deathRes = await processPlayerDeath(userId, message.guild, effectiveMaxHp);

          if (deathRes.survived) {
            userHp = deathRes.reviveHp;
            battleLog.push(deathRes.combatMessage);

            // Tılsım oyuncuyu ölümden kurtardı! Savaş devam eder, arayüzü güncelle
            const { embed: revivedEmbed, rows: revivedRows } = buildCombatEmbed();
            await updateCombatMessage({
              embeds: [revivedEmbed],
              components: revivedRows
            });
            return;
          } else {
            // Kesin Ölüm (Permadeath) gerçekleşti!
            releaseCombatLock(userId);
            const permadeathEmbed = buildPermadeathEmbed(message.author.username, monsterData.name);
            await updateCombatMessage({
              embeds: [permadeathEmbed],
              components: []
            });
            combatCollector.stop();
            return;
          }
        }

        // SAVAŞ DEVAM EDİYOR: KARTI VE EKRANI GÜNCELLE
        const { embed: updatedEmbed, rows: updatedRows } = buildCombatEmbed();
        await updateCombatMessage({
          embeds: [updatedEmbed],
          components: updatedRows
        });
      } catch (err: any) {
        console.error('Av etkileşim hatası:', err);
        releaseCombatLock(userId);
      } finally {
        turnProcessing = false;
      }
    });

    combatCollector.on('end', async (_, reason) => {
      releaseCombatLock(userId);
      try {
        db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(Math.max(1, userHp), userId);
      } catch (_) {}

      if (reason === 'time' && monsterHp > 0 && userHp > 0) {
        try {
          const timeoutEmbed = new EmbedBuilder()
            .setColor('#475569')
            .setTitle(`${EMOJIS.kumsaati || EMOJIS.bekle} SAVAŞ ZAMAN AŞIMINA UĞRADI`)
            .setDescription(`Hareketsiz kaldığın için canavar karanlığa karıştı.\nTekrar savaşa girmek için: \`!av\``);
          await mainMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
        } catch (_) {}
      }
    });
  });

  hubCollector.on('end', async (_, reason) => {
    if (reason !== 'selected') {
      releaseCombatLock(userId);
      const expiredEmbed = new EmbedBuilder()
        .setColor('#475569')
        .setTitle(`${EMOJIS.yenile} KEŞİF SÜRESİ DOLDU`)
        .setDescription('Vahşi topraklarda hareketsiz kaldığın için geri çekildin.\nTekrar keşfe çıkmak için: `!av`')
        .setFooter({ text: 'Yukiora MMO • Keşif çağrısı kapandı' });

      await mainMsg.edit({ embeds: [expiredEmbed], components: [], files: [] }).catch(() => {});
    }
  });
}
