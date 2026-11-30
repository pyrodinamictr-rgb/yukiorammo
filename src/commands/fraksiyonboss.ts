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
import { rollDropLoot, RARITY_COLORS } from '../constants/lootTable';
import { getAvailableSkills } from '../constants/skills';
import { acquireCombatLock, releaseCombatLock } from '../utils/combatLock';
import { calculateActiveSetBonuses } from '../constants/sets';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

export interface FactionBossDef {
  id: string;
  faction: 'demir' | 'golge';
  name: string;
  title: string;
  hp: number;
  atk: number;
  def: number;
  icon: string;
  color: string;
  description: string;
  specialAoe: string;
  pointsReward: number;
}

export const FACTION_BOSSES: FactionBossDef[] = [
  // ${EMOJIS.demir} DEMİR TACI LEJYONU ÖZEL BOSSLARI
  {
    id: 'demir_kizil_muhafiz',
    faction: 'demir',
    name: 'Kızıl Demir Muhafızı',
    title: 'Ateşin Asırlık Kalkanı',
    hp: 1200,
    atk: 90,
    def: 45,
    icon: `${EMOJIS.blok}${EMOJIS.ates}`,
    color: '#ff3b30',
    description: 'Demir dağlarının lav ocaklarında dövülmüş devasa demir muhafız.',
    specialAoe: 'Kalkanını yere çarparak tüm cepheye lav püskürttü!',
    pointsReward: 50
  },
  {
    id: 'demir_lav_varisi',
    faction: 'demir',
    name: 'Lavın Son Varisi',
    title: 'Magma Şövalyesi',
    hp: 1450,
    atk: 105,
    def: 48,
    icon: `${EMOJIS.alev_patlama}${EMOJIS.darbe}`,
    color: '#ff5722',
    description: 'Kaelthor\'un kanını taşıyan son lav prensi.',
    specialAoe: 'Kılıcını lavla yıkayıp süpernova kesisi savurdu!',
    pointsReward: 65
  },
  {
    id: 'demir_kilic_ustasi',
    faction: 'demir',
    name: 'Kaelthor\'un Kılıç Ustası',
    title: 'Semavat Başkomutanı',
    hp: 1700,
    atk: 120,
    def: 52,
    icon: `${EMOJIS.kilic}${EMOJIS.tac}`,
    color: '#d32f2f',
    description: 'Tanrıların kılıçlarını bileyen ölümsüz dövüş ustası.',
    specialAoe: 'Yedi yöne akkor çelik kılıç fırtınası fırlattı!',
    pointsReward: 80
  },
  {
    id: 'demir_taht_celladi',
    faction: 'demir',
    name: 'Kül Tahtının Celladı',
    title: 'Ateşin Yargıcı',
    hp: 2000,
    atk: 135,
    def: 55,
    icon: `${EMOJIS.girdap}${EMOJIS.ates}`,
    color: '#b71c1c',
    description: 'Demir Tacı Lejyonu\'na ihanet edenlerin kellesini alan iki başlı balta celladı.',
    specialAoe: 'Devasa cellat baltasını yere indirerek yeri ikiye yardı!',
    pointsReward: 100
  },

  // ${EMOJIS.golge} KARA MİRAS PAKTI ÖZEL BOSSLARI
  {
    id: 'golge_sis_efendisi',
    faction: 'golge',
    name: 'Mor Sislerin Efendisi',
    title: 'Kanyonun Hayalet Lordu',
    hp: 1200,
    atk: 92,
    def: 42,
    icon: `🌫️${EMOJIS.tac}`,
    color: '#9c27b0',
    description: 'Morgwen\'in sis kanyonlarını yöneten kadim hayalet efendisi.',
    specialAoe: 'Mor sis fırtınası çıkararak nefesleri kesti!',
    pointsReward: 50
  },
  {
    id: 'golge_morgwen_eli',
    faction: 'golge',
    name: 'Morgwen\'in Gölge Eli',
    title: 'Yasak Büyünün Gölgesi',
    hp: 1450,
    atk: 108,
    def: 44,
    icon: `${EMOJIS.karanlik}${EMOJIS.darbe}`,
    color: '#7b1fa2',
    description: 'Karanlık tanrıçanın mührünü taşıyan devasa gölge silueti.',
    specialAoe: 'Karanlık pençesini uzatarak ruhundan parça kopardı!',
    pointsReward: 65
  },
  {
    id: 'golge_ruhlar_kralicesi',
    faction: 'golge',
    name: 'Ruhların Kraliçesi',
    title: 'Hiçliğin Matemi',
    hp: 1700,
    atk: 122,
    def: 48,
    icon: `${EMOJIS.tac}${EMOJIS.gulyabani}`,
    color: '#4a148c',
    description: 'Vaelkrag\'da can veren tüm ruhların kraliçesi; sesi akılları baştan alır.',
    specialAoe: 'Ölüm ninnisi söyleyerek zihnini dondurdu!',
    pointsReward: 80
  },
  {
    id: 'golge_kuzgun_hukumdar',
    faction: 'golge',
    name: 'Kuzgunların Son Hükümdarı',
    title: 'Gece Kanatlı Şövalye',
    hp: 2000,
    atk: 138,
    def: 50,
    icon: `${EMOJIS.okcu}${EMOJIS.kilic}`,
    color: '#311b92',
    description: 'Morgwen\'in en sadık kuzgun şövalyelerinin ölümsüz lideri.',
    specialAoe: 'Kara kanatlarını açıp gökten binlerce tüy hançeri fırlattı!',
    pointsReward: 100
  }
];

export async function handleFraksiyonBoss(message: Message, args: string[]) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Fraksiyon bossuna meydan okumak için önce safını seçmelisin: `!basla`' });
  }

  if (user.level < 5) {
    return message.reply({ content: `${EMOJIS.olum} Fraksiyon bosslarına meydan okumak için en az **Seviye 5** olmalısın! Önce avlan: \`!av\`` });
  }

  if (user.hp <= 30) {
    return message.reply({ content: `${EMOJIS.olum} Canın çok az (${user.hp}/${user.max_hp} HP)! Bu halde savaşırsan ezilirsin. Önce dinlen: \`!dinlen\`` });
  }

  if (!acquireCombatLock(userId, 'faction_boss')) {
    return message.reply({ content: `${EMOJIS.darbe} Zaten aktif bir savaştasın!` });
  }

  // Oyuncunun Fraksiyonuna Uygun Bossları Çek
  const factionBossPool = FACTION_BOSSES.filter(b => b.faction === user.faction);
  const boss = factionBossPool[Math.floor(Math.random() * factionBossPool.length)];

  // Set Bonuslarını Çek
  const equipped = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND equipped = 1').all(userId) as any[];
  const setBonuses = calculateActiveSetBonuses(equipped);
  let bonusAtk = 0;
  let bonusDef = 0;
  let bonusCrit = 0;
  setBonuses.forEach(b => {
    bonusAtk += b.totalAtk;
    bonusDef += b.totalDef;
    bonusCrit += b.totalCrit;
  });

  const effectiveAtk = user.atk + bonusAtk;
  const effectiveDef = user.def + bonusDef;
  const effectiveCrit = user.crit + bonusCrit;

  let bossHp = boss.hp;
  let userHp = user.hp;
  let defending = false;

  const factionName = user.faction === 'demir' ? 'Demir Tacı Lejyonu' : 'Kara Miras Paktı';

  let combatLog: string[] = [
    `${EMOJIS.demir} **${factionName.toUpperCase()} KUTLU MEYDAN OKUMASI!**`,
    `${EMOJIS.darbe} **${boss.name}** [${boss.title}] arenaya indi! Safının gücünü göster fani.`
  ];

  const buildBossEmbed = () => {
    const bossPct = Math.max(0, Math.round((bossHp / boss.hp) * 100));
    const userPct = Math.max(0, Math.round((userHp / user.max_hp) * 100));

    const embed = new EmbedBuilder()
      .setColor(boss.color as any)
      .setTitle(`${boss.icon} FRAKSİYON AKINI: ${boss.name.toUpperCase()}`)
      .setDescription(
        safeDescription(
          `📖 *${boss.description}*\n\n` +
          `${EMOJIS.demir} **Fraksiyon:** **${factionName}** *(Kazanılan Puan: +${boss.pointsReward})*\n\n` +
          `### ${boss.icon} Boss Canı: \`${bossHp} / ${boss.hp} HP\` (%${bossPct})\n` +
          `### ${EMOJIS.hp || EMOJIS.hp} Senin Canın: \`${userHp} / ${user.max_hp} HP\` (%${userPct})\n\n` +
          `**${EMOJIS.parsomen} Savaş Günlüğü:**\n${combatLog.slice(-3).join('\n')}`,
          3900
        )
      )
      .setFooter({ text: 'Fraksiyonunun şerefi için dövüş!' });

    embed.setImage('attachment://banner.png');

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('fboss_attack').setLabel('Fraksiyon Darbesi').setEmoji(EMOJIS.kilic || EMOJIS.darbe).setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('fboss_skill').setLabel('Özel Yetenek').setEmoji(EMOJIS.ates || EMOJIS.nadir).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('fboss_defend').setLabel('Siper Al (%60 Savunma)').setEmoji(EMOJIS.kalkan || EMOJIS.blok).setStyle(ButtonStyle.Secondary)
    );

    return { embed, row };
  };

  const bannerPath = await generateBanner('skorbord');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed: initEmbed, row: initRow } = buildBossEmbed();
  const fMsg = await message.reply({ embeds: [initEmbed], components: [initRow], files: [attachment] });

  const collector = fMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 120000
  });

  let interactionRef: any = null;

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: 'Bu senin fraksiyon meydan okuman değil!', ephemeral: true }).catch(() => {});
      return;
    }

    interactionRef = interaction;
    await interaction.deferUpdate().catch(() => {});
    collector.resetTimer({ time: 120000 });

    try {
      if (interaction.customId === 'fboss_defend') {
        defending = true;
        combatLog.push(`${EMOJIS.blok} Kalkanının ardına çekildin; bir sonraki darbe %60 zayıflatılacak!`);
      }

      if (interaction.customId === 'fboss_attack' || interaction.customId === 'fboss_skill') {
        const isSkill = interaction.customId === 'fboss_skill';
        const mult = isSkill ? 2.3 : 1.0;
        const isCrit = Math.random() * 100 <= effectiveCrit;
        const critMult = isCrit ? 1.75 : 1.0;

        const dmg = Math.max(15, Math.floor((effectiveAtk * mult * critMult) - (boss.def * 0.4)));
        bossHp = Math.max(0, bossHp - dmg);

        combatLog.push(`${EMOJIS.darbe} ${isSkill ? `${EMOJIS.nadir} Sınıf Yeteneğinle` : `${EMOJIS.kilic} Kılıcınla`} Boss'a **${dmg}** HASAR vurdun! ${isCrit ? `${EMOJIS.darbe} (KRİTİK!)` : ''}`);

        if (bossHp > 0) {
          let incomingDmg = Math.max(10, Math.floor(boss.atk - (effectiveDef * 0.45)));
          if (defending) {
            incomingDmg = Math.max(4, Math.floor(incomingDmg * 0.4));
            defending = false;
            combatLog.push(`${EMOJIS.blok} Kalkanınla darbeyi başarıyla göğüsledin!`);
          }
          userHp = Math.max(0, userHp - incomingDmg);
          combatLog.push(`${EMOJIS.boss} **${boss.name}**: ${boss.specialAoe} *(-${incomingDmg} HP)*`);
        }
      }

      // Zafer
      if (bossHp <= 0) {
        releaseCombatLock(userId);

        const droppedItem = rollDropLoot(true, 15);
        const goldReward = Math.floor(boss.hp * 0.65);
        const xpReward = Math.floor(boss.hp * 0.75);

        // Fraksiyon Skorunu Artır
        db.prepare('UPDATE faction_stats SET score = score + ? WHERE faction = ?').run(boss.pointsReward, user.faction);

        if (droppedItem) {
          db.prepare(`
            INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, set_id, passive_effect, icon, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
          `).run(userId, droppedItem.name, droppedItem.type, droppedItem.rarity, droppedItem.atkBonus, droppedItem.defBonus, droppedItem.hpBonus, droppedItem.critBonus, droppedItem.setId || null, droppedItem.passiveEffect || null, droppedItem.icon || null, droppedItem.description || '');
        }

        db.prepare(`
          UPDATE users 
          SET gold = gold + ?, xp = xp + ?, aether = aether + 2,
              total_faction_points = total_faction_points + ?
          WHERE id = ?
        `).run(goldReward, xpReward, boss.pointsReward, userId);

        const vicEmbed = new EmbedBuilder()
          .setColor('#ffd700')
          .setTitle(`${EMOJIS.demir} ZAFER! ${boss.name.toUpperCase()} DİZE GETİRİLDİ!`)
          .setDescription(
            safeDescription(
              `**${message.author.username}**, fraksiyonunun şerefini göklere çıkardın!\n\n` +
              `${EMOJIS.demir} **${factionName}** hanesine \`+${boss.pointsReward}\` Savaş Puanı eklendi!\n` +
              `${EMOJIS.altin} **Kazanılan:** \`+${goldReward}\` Kül Altını, \`+${xpReward}\` XP, \`+2\` Aether!\n` +
              (droppedItem ? `${EMOJIS.odul} **Ganimet:** **${droppedItem.icon} ${droppedItem.name}** [${droppedItem.rarity}]` : ''),
              3900
            )
          );

        await interactionRef?.editReply({ embeds: [vicEmbed], components: [] });
        collector.stop();
        return;
      }

      // Yenilgi
      if (userHp <= 0) {
        releaseCombatLock(userId);
        db.prepare('UPDATE users SET hp = 1 WHERE id = ?').run(userId);

        const defEmbed = new EmbedBuilder()
          .setColor('#b71c1c')
          .setTitle(`${EMOJIS.miniboss} FRAKSİYON MEYDANINDA YERE SERİLDİN!`)
          .setDescription(`**${boss.name}** seni mağlup etti! Son nefesinde kampa taşındın. Canın 1 HP kaldı.`);

        await interactionRef?.editReply({ embeds: [defEmbed], components: [] });
        collector.stop();
        return;
      }

      const { embed: upEmbed, row: upRow } = buildBossEmbed();
      await interactionRef?.editReply({ embeds: [upEmbed], components: [upRow] });
    } catch (err: any) {
      console.error('Fraksiyon bossu hatası:', err);
      releaseCombatLock(userId);
    }
  });

  collector.on('end', (_, reason) => {
    releaseCombatLock(userId);
    if (reason === 'time') {
      try {
        fMsg.edit({ components: [] }).catch(() => {});
      } catch (_) {}
    }
  });
}
