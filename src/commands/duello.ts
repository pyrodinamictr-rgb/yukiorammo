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
import { incrementQuestProgress, checkAchievements } from '../systems/progressSystem';
import { EMOJIS } from '../utils/emojis';
import { CLASSES } from '../constants/classes';
import { acquireCombatLock, releaseCombatLock } from '../utils/combatLock';
import { getAvailableSkills, Skill } from '../constants/skills';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

export async function handleDuello(message: Message, args: string[]) {
  const challengerId = message.author.id;
  const targetUser = message.mentions.users.first();

  if (!targetUser) {
    return message.reply({
      content: 'Meydan okumak için birini etiketlemelisin! Örnek: `!duello @kullanici`'
    });
  }

  if (targetUser.id === challengerId) {
    return message.reply({ content: 'Kendi kendine kılıç çekemezsin deli fani!' });
  }

  if (targetUser.bot) {
    return message.reply({ content: 'Ruhsuz metal yığınlarına düello teklif edemezsin!' });
  }

  const p1 = db.prepare('SELECT * FROM users WHERE id = ?').get(challengerId) as any;
  const p2 = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUser.id) as any;

  if (!p1 || !p1.faction) {
    return message.reply({ content: 'Düelloya girmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  if (!p2 || !p2.faction) {
    return message.reply({ content: `**${targetUser.username}** henüz hiçbir fraksiyona katılmamış bir yabancı!` });
  }

  if (p1.hp <= 25) {
    return message.reply({ content: `${EMOJIS.olum} Canın çok az (${p1.hp}/${p1.max_hp} HP)! Düelloya girmeden önce dinlenmelisin: \`!dinlen\`` });
  }

  if (p2.hp <= 25) {
    return message.reply({ content: `${EMOJIS.olum} **${targetUser.username}** şu anda ağır yaralı ve dinlenmeye muhtaç!` });
  }

  // Düello Cooldown'ı (30 saniye)
  const now = Math.floor(Date.now() / 1000);
  const duelCooldown = 30;
  if (p1.last_duel && (now - p1.last_duel) < duelCooldown) {
    const kalan = duelCooldown - (now - p1.last_duel);
    return message.reply({ content: `${EMOJIS.yenile} Soluklan gladyatör! Yeni bir düelloya çıkmak için **${kalan}** saniye beklemelisin.` });
  }

  // Savaş Kilidi Kontrolü
  if (!acquireCombatLock(challengerId, 'duel')) {
    return message.reply({ content: `${EMOJIS.darbe} Zaten aktif bir savaştasın veya düellodasın!` });
  }
  if (!acquireCombatLock(targetUser.id, 'duel')) {
    releaseCombatLock(challengerId);
    return message.reply({ content: `${EMOJIS.darbe} **${targetUser.username}** şu anda başka bir savaşla meşgul!` });
  }

  // Davet Embed'i
  const isDemir1 = p1.faction === 'demir';
  const isDemir2 = p2.faction === 'demir';
  const p1Class = p1.class && CLASSES[p1.class] ? CLASSES[p1.class].name : 'Savaşçı';
  const p2Class = p2.class && CLASSES[p2.class] ? CLASSES[p2.class].name : 'Savaşçı';

  const inviteEmbed = new EmbedBuilder()
    .setColor('#d4af37')
    .setTitle(`${EMOJIS.duello || EMOJIS.darbe} KAN MEYDANINDA DÜELLO ÇAĞRISI!`)
    .setDescription(
      `${EMOJIS.kilic} **Meydan Okuyan:** <@${challengerId}> (Seviye ${p1.level} - ${p1Class}) [${isDemir1 ? `${EMOJIS.demir} Demir Tacı` : `${EMOJIS.golge} Kara Miras`}]\n` +
      `${EMOJIS.dex} **Hedef Gladyatör:** <@${targetUser.id}> (Seviye ${p2.level} - ${p2Class}) [${isDemir2 ? `${EMOJIS.demir} Demir Tacı` : `${EMOJIS.golge} Kara Miras`}]\n\n` +
      `${EMOJIS.altin} **Bahis & Ödül:** \`75\` Kül Altını, \`65\` XP ve kazanan fraksiyona \`+15\` Savaş Puanı!\n` +
      `*(Anti-Farm Koruması: Aynı rakiple art arda maçlarda veya günlük 5 maçtan sonra ödüller kısıtlanır)*\n\n` +
      `*<@${targetUser.id}>, 60 saniye içinde meydan okumayı kabul veya reddetmelisin.*`
    )
    .setFooter({ text: 'Yukiora MMO • PvP Şeref Arenası' });

  const acceptBtn = new ButtonBuilder()
    .setCustomId('accept_duel')
    .setLabel('Düelloyu Kabul Et')
    .setEmoji(EMOJIS.onay)
    .setStyle(ButtonStyle.Success);

  const declineBtn = new ButtonBuilder()
    .setCustomId('decline_duel')
    .setLabel('Korkup Reddet')
    .setEmoji(EMOJIS.reddet)
    .setStyle(ButtonStyle.Danger);

  inviteEmbed.setImage('attachment://banner.png');

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(acceptBtn, declineBtn);

  const bannerPath = await generateBanner('duello');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const inviteMsg = await message.reply({
    embeds: [inviteEmbed],
    components: [row],
    files: [attachment]
  });

  const collector = inviteMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    filter: (i) => i.user.id === targetUser.id || i.user.id === challengerId,
    time: 60000
  });

  collector.on('collect', async (interaction) => {
    // Reddetme
    if (interaction.customId === 'decline_duel') {
      if (interaction.user.id !== targetUser.id) {
        await interaction.reply({ content: 'Sadece meydan okunan kişi reddedebilir!', ephemeral: true });
        return;
      }
      releaseCombatLock(challengerId);
      releaseCombatLock(targetUser.id);

      const declineEmbed = new EmbedBuilder()
        .setColor('#888888')
        .setTitle('🏳️ DÜELLO REDDEDİLDİ')
        .setDescription(`**${targetUser.username}**, meydan okumayı kabul etmedi ve arenadan geri çekildi.`);

      await interaction.update({ embeds: [declineEmbed], components: [] });
      collector.stop();
      return;
    }

    // Kabul Etme -> İnteraktif Tur Savaşı Başlat
    if (interaction.customId === 'accept_duel') {
      if (interaction.user.id !== targetUser.id) {
        await interaction.reply({ content: 'Sadece meydan okunan kişi kabul edebilir!', ephemeral: true });
        return;
      }

      let p1Live = db.prepare('SELECT * FROM users WHERE id = ?').get(challengerId) as any;
      let p2Live = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUser.id) as any;

      let p1Hp = p1Live.hp;
      let p2Hp = p2Live.hp;
      let p1Defending = false;
      let p2Defending = false;

      let currentTurnUserId = challengerId; // Sırayla hamle yaparlar
      let roundCount = 1;
      const combatLog: string[] = [
        `${EMOJIS.darbe} **DÜELLO BAŞLADI!**`,
        `**${message.author.username}** vs **${targetUser.username}**`,
        `👉 İlk hamle sırası: **${message.author.username}**`
      ];

      const p1Skills = p1Live.class ? getAvailableSkills(p1Live.class, p1Live.level) : [];
      const p2Skills = p2Live.class ? getAvailableSkills(p2Live.class, p2Live.level) : [];

      const buildDuelEmbed = () => {
        const p1HpPercent = Math.max(0, Math.round((p1Hp / p1Live.max_hp) * 100));
        const p2HpPercent = Math.max(0, Math.round((p2Hp / p2Live.max_hp) * 100));
        const isP1Turn = currentTurnUserId === challengerId;

        const embed = new EmbedBuilder()
          .setColor('#d4af37')
          .setTitle(`${EMOJIS.darbe} KAN MEYDANI: RAUND ${roundCount}`)
          .setDescription(
            `### 👤 ${message.author.username}: \`${Math.max(0, p1Hp)} / ${p1Live.max_hp} HP\` (%${p1HpPercent}) ${p1Defending ? EMOJIS.blok : ''}\n` +
            `### 👤 ${targetUser.username}: \`${Math.max(0, p2Hp)} / ${p2Live.max_hp} HP\` (%${p2HpPercent}) ${p2Defending ? EMOJIS.blok : ''}\n\n` +
            `${EMOJIS.dex} **Sıra Sende:** <@${currentTurnUserId}> (${isP1Turn ? message.author.username : targetUser.username})\n\n` +
            `**${EMOJIS.parsomen} Arena Raporu:**\n${combatLog.slice(-4).join('\n')}`
          )
          .setFooter({ text: 'Yukiora MMO • 30 saniye içinde hamleni yap' });

        const activeSkills = isP1Turn ? p1Skills : p2Skills;
        const mainRow = new ActionRowBuilder<ButtonBuilder>();

        mainRow.addComponents(
          new ButtonBuilder().setCustomId('duel_attack').setLabel('Saldır').setEmoji(EMOJIS.kilic || EMOJIS.atk).setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('duel_defend').setLabel('Savunma').setEmoji(EMOJIS.kalkan || EMOJIS.def).setStyle(ButtonStyle.Secondary)
        );

        if (activeSkills.length > 0) {
          const topSkill = activeSkills[activeSkills.length - 1]; // En yüksek açılan yetenek
          mainRow.addComponents(
            new ButtonBuilder().setCustomId('duel_skill').setLabel(topSkill.name).setEmoji(EMOJIS.ates || EMOJIS.atk).setStyle(ButtonStyle.Primary)
          );
        }

        const activeUserId = isP1Turn ? challengerId : targetUser.id;
        const potion = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND quantity > 0').get(activeUserId, 'iksir') as any;
        mainRow.addComponents(
          new ButtonBuilder()
            .setCustomId('duel_potion')
            .setLabel(`İksir (${potion ? potion.quantity : 0})`)
            .setEmoji(EMOJIS.iksir)
            .setStyle(ButtonStyle.Success)
            .setDisabled(!potion)
        );

        return { embed, row: mainRow };
      };

      const { embed: initialEmbed, row: initialRow } = buildDuelEmbed();
      await interaction.deferUpdate().catch(() => {});
      await inviteMsg.edit({
        embeds: [initialEmbed],
        components: [initialRow]
      }).catch(() => {});

      let duelInteractionRef: any = null;
      const updateDuelMessage = async (payload: { embeds?: EmbedBuilder[], components?: ActionRowBuilder<ButtonBuilder>[] }) => {
        try {
          await duelInteractionRef?.editReply(payload);
        } catch (_) {
          await inviteMsg.edit(payload).catch(() => {});
        }
      };

      // İkinci collector: Dövüş turları için
      const duelCollector = inviteMsg.createMessageComponentCollector({
        componentType: ComponentType.Button,
        time: 120000
      });

      duelCollector.on('collect', async (turnInteraction) => {
        if (turnInteraction.user.id !== challengerId && turnInteraction.user.id !== targetUser.id) {
          await turnInteraction.reply({ content: `${EMOJIS.olum} Bu arenaya dahil değilsin!`, ephemeral: true }).catch(() => {});
          return;
        }

        if (turnInteraction.user.id !== currentTurnUserId) {
          await turnInteraction.reply({ content: `${EMOJIS.yenile} Şu anda senin turun değil!`, ephemeral: true }).catch(() => {});
          return;
        }

        duelInteractionRef = turnInteraction;
        await turnInteraction.deferUpdate().catch(() => {});
        duelCollector.resetTimer({ time: 120000 });

        try {
        const isP1 = currentTurnUserId === challengerId;
        const attackerUser = isP1 ? p1Live : p2Live;
        const defenderUser = isP1 ? p2Live : p1Live;
        const attackerName = isP1 ? message.author.username : targetUser.username;
        const defenderName = isP1 ? targetUser.username : message.author.username;

        // 1. İksir
        if (turnInteraction.customId === 'duel_potion') {
          const pot = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_type = ? AND quantity > 0').get(attackerUser.id, 'iksir') as any;
          if (pot) {
            if (isP1) {
              p1Hp = Math.min(p1Live.max_hp, p1Hp + pot.hp_bonus);
            } else {
              p2Hp = Math.min(p2Live.max_hp, p2Hp + pot.hp_bonus);
            }
            if (pot.quantity > 1) {
              db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(pot.id);
            } else {
              db.prepare('DELETE FROM inventory WHERE id = ?').run(pot.id);
            }
            combatLog.push(`${EMOJIS.iksir_ic} **${attackerName}** iksir içti ve \`+${pot.hp_bonus}\` HP yeniledi!`);
          }
        }

        // 2. Savunma
        if (turnInteraction.customId === 'duel_defend') {
          if (isP1) p1Defending = true;
          else p2Defending = true;
          combatLog.push(`${EMOJIS.blok} **${attackerName}** kalkanının arkasına siper aldı! (%50 Hasar Azaltma)`);
        }

        // 3. Saldırı & Yetenek
        if (turnInteraction.customId === 'duel_attack' || turnInteraction.customId === 'duel_skill') {
          const isSkill = turnInteraction.customId === 'duel_skill';
          const skills = isP1 ? p1Skills : p2Skills;
          const topSkill = skills.length > 0 ? skills[skills.length - 1] : null;

          const mult = (isSkill && topSkill) ? topSkill.damageMultiplier : 1.0;
          const critChance = attackerUser.crit + ((isSkill && topSkill) ? (topSkill.critChanceBonus || 0) : 0);
          const isCrit = Math.random() * 100 <= critChance;
          const critMult = isCrit ? 1.7 : 1.0;

          // Rakip kaçındı mı?
          const enemyDodgeChance = Math.min(25, defenderUser.dex * 0.4);
          const dodged = Math.random() * 100 <= enemyDodgeChance;

          if (dodged) {
            combatLog.push(`${EMOJIS.kacis} **${defenderName}** çevik bir hareketle **${attackerName}**'ın vuruşundan sıyrıldı!`);
          } else {
            let defMod = (isSkill && topSkill?.armorPenetration) ? (1 - topSkill.armorPenetration) : 1.0;
            let effectiveDef = defenderUser.def * defMod;
            if (isP1 && p2Defending) {
              effectiveDef *= 1.8;
              p2Defending = false;
            } else if (!isP1 && p1Defending) {
              effectiveDef *= 1.8;
              p1Defending = false;
            }

            const dmg = Math.max(8, Math.floor((attackerUser.atk * mult * critMult) - (effectiveDef * 0.4)));
            if (isP1) {
              p2Hp = Math.max(0, p2Hp - dmg);
            } else {
              p1Hp = Math.max(0, p1Hp - dmg);
            }

            combatLog.push(
              isSkill 
                ? `${EMOJIS.nadir} **${attackerName}** [${topSkill?.name || 'Yetenek'}] savurdu: **${dmg}** vurdu! ${isCrit ? `${EMOJIS.darbe} (KRİTİK!)` : ''}`
                : `${EMOJIS.kilic} **${attackerName}** saldırdı: **${dmg}** hasar! ${isCrit ? `${EMOJIS.darbe} (KRİTİK!)` : ''}`
            );
          }
        }

        // Biri Yenildi mi?
        if (p1Hp <= 0 || p2Hp <= 0) {
          duelCollector.stop();
          const p1Won = p1Hp > 0;
          const winner = p1Won ? p1Live : p2Live;
          const loser = p1Won ? p2Live : p1Live;
          const winnerName = p1Won ? message.author.username : targetUser.username;
          const loserName = p1Won ? targetUser.username : message.author.username;
          const isCrossFaction = p1Live.faction !== p2Live.faction;

          // Anti-Win-Trade ve Günlük Ödül Kontrolü
          const today = new Date().toISOString().split('T')[0];
          const recentMatchesCount = (db.prepare(`
            SELECT COUNT(*) as count FROM pvp_match_history 
            WHERE ((challenger_id = ? AND target_id = ?) OR (challenger_id = ? AND target_id = ?))
            AND match_date = ?
          `).get(challengerId, targetUser.id, targetUser.id, challengerId, today) as any)?.count || 0;

          // Günlük ödül limiti kontrolü (Max 5 ödüllü maç)
          let canEarnRewards = true;
          if (winner.last_pvp_reward_date !== today) {
            db.prepare('UPDATE users SET daily_pvp_rewards = 0, last_pvp_reward_date = ? WHERE id = ?').run(today, winner.id);
            winner.daily_pvp_rewards = 0;
          }

          if ((winner.daily_pvp_rewards || 0) >= 5 || recentMatchesCount >= 3) {
            canEarnRewards = false;
          }

          const goldEarned = canEarnRewards ? 75 : 0;
          const xpEarned = canEarnRewards ? 65 : 10;

          // Kazanan ve Kaybeden Güncellemesi
          const newStreak = (winner.pvp_win_streak || 0) + 1;
          const newMaxStreak = Math.max(newStreak, winner.pvp_max_streak || 0);

          db.prepare(`
            UPDATE users 
            SET gold = gold + ?, xp = xp + ?, duels_won = duels_won + 1, 
                pvp_win_streak = ?, pvp_max_streak = ?,
                daily_pvp_rewards = daily_pvp_rewards + ?,
                hp = ?, last_duel = ?
            WHERE id = ?
          `).run(goldEarned, xpEarned, newStreak, newMaxStreak, canEarnRewards ? 1 : 0, Math.max(1, p1Won ? p1Hp : p2Hp), now, winner.id);

          db.prepare(`
            UPDATE users 
            SET duels_lost = duels_lost + 1, pvp_win_streak = 0, hp = ?, last_duel = ?
            WHERE id = ?
          `).run(Math.max(1, p1Won ? p2Hp : p1Hp), now, loser.id);

          // Maç Geçmişi Kaydet
          db.prepare(`
            INSERT INTO pvp_match_history (challenger_id, target_id, winner_id, match_date, timestamp)
            VALUES (?, ?, ?, ?, ?)
          `).run(challengerId, targetUser.id, winner.id, today, now);

          if (isCrossFaction) {
            db.prepare('UPDATE faction_stats SET score = score + 15, kills = kills + 1 WHERE faction = ?').run(winner.faction);
          }

          incrementQuestProgress(winner.id, 'win_duel', 1);
          checkAchievements(winner.id);

          releaseCombatLock(challengerId);
          releaseCombatLock(targetUser.id);

          combatLog.push('──────────────────────────────');
          combatLog.push(`${EMOJIS.zafer || EMOJIS.zafer} **DÜELLO GALİBİ: ${winnerName}!**`);
          if (canEarnRewards) {
            combatLog.push(`${EMOJIS.altin} **Ödül:** \`+${goldEarned}\` Kül Altını, \`+${xpEarned}\` XP`);
          } else {
            combatLog.push(`${EMOJIS.olum} *Günlük ödüllü maç sınırına ulaşıldığı için altın verilmedi.*`);
          }
          combatLog.push(`${EMOJIS.ates} **Galibiyet Serisi:** \`${newStreak}\` Maç`);
          if (isCrossFaction) {
            combatLog.push(`${EMOJIS.demir} **${winner.faction === 'demir' ? 'Demir Tacı' : 'Kara Miras'}** hanesine \`+15\` Puan!`);
          }

          const finalEmbed = new EmbedBuilder()
            .setColor(winner.faction === 'demir' ? '#ff3b30' : '#af52de')
            .setTitle(`${EMOJIS.yaralama} KADER SIRTI KAN ARENASI: ZAFER ${winnerName.toUpperCase()}'IN!`)
            .setDescription(safeDescription(combatLog.join('\n'), 3900))
            .setFooter({ text: 'Yukiora MMO • PvP İstatistikleri için: !pvpskor' });

          await updateDuelMessage({ embeds: [finalEmbed], components: [] });
          duelCollector.stop();
          return;
        }

        // Sırayı diğer oyuncuya devret
        currentTurnUserId = isP1 ? targetUser.id : challengerId;
        roundCount++;

        const { embed: nextEmbed, row: nextRow } = buildDuelEmbed();
        await updateDuelMessage({
          embeds: [nextEmbed],
          components: [nextRow]
        });
        } catch (err: any) {
          console.error('Düello hatası:', err);
          releaseCombatLock(challengerId);
          releaseCombatLock(targetUser.id);
        }
      });

      duelCollector.on('end', (_, reason) => {
        releaseCombatLock(challengerId);
        releaseCombatLock(targetUser.id);
      });
    }
  });

  collector.on('end', (_, reason) => {
    releaseCombatLock(challengerId);
    releaseCombatLock(targetUser.id);
    if (reason === 'time') {
      try {
        inviteMsg.edit({
          content: `${EMOJIS.yenile} Düello davetinin süresi doldu!`,
          components: []
        });
      } catch (_) {}
    }
  });
}
