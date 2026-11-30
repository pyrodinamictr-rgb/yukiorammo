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
import { rollDropLoot, RARITY_COLORS } from '../constants/lootTable';
import { EMOJIS } from '../utils/emojis';
import { CLASSES } from '../constants/classes';
import { acquireCombatLock, releaseCombatLock } from '../utils/combatLock';
import { DUNGEONS, getDungeonForLevel, DungeonDefinition } from '../constants/dungeons';
import { calculateActiveSetBonuses } from '../constants/sets';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

export async function handleGrupZindan(message: Message, args: string[]) {
  const p1Id = message.author.id;
  const targetUser = message.mentions.users.first();

  if (!targetUser || targetUser.id === p1Id || targetUser.bot) {
    return message.reply({
      content: '👥 Bir arkadaşınla ortak zindana girmek için bir oyuncuyu etiketlemelisin!\nKullanım: `!grupzindan @Kullanıcı`'
    });
  }

  const p2Id = targetUser.id;

  const p1 = db.prepare('SELECT * FROM users WHERE id = ?').get(p1Id) as any;
  const p2 = db.prepare('SELECT * FROM users WHERE id = ?').get(p2Id) as any;

  if (!p1 || !p1.faction) {
    return message.reply({ content: 'Önce bir fraksiyona katılmalısın: `!basla`' });
  }

  if (!p2 || !p2.faction) {
    return message.reply({ content: `${EMOJIS.olum} **${targetUser.username}** henüz oyuna kayıt olmamış!` });
  }

  if (p1.hp <= 30 || p2.hp <= 30) {
    return message.reply({ content: `${EMOJIS.olum} Gruptaki bir oyuncunun canı çok az (<= 30 HP)! Önce dinlenin: \`!dinlen\`` });
  }

  // Zindan Belirleme (Her iki oyuncunun seviyesine uygun)
  const minPartyLevel = Math.min(p1.level, p2.level);
  const dungeon = getDungeonForLevel(minPartyLevel);

  if (p1.gold < dungeon.entryCost || p2.gold < dungeon.entryCost) {
    return message.reply({
      content: `${EMOJIS.olum} Zindan giriş ücreti oyuncu başı \`${dungeon.entryCost}\` Altındır! Her iki oyuncunun da yeterli altını olmalıdır.`
    });
  }

  if (!acquireCombatLock(p1Id, 'group_dungeon') || !acquireCombatLock(p2Id, 'group_dungeon')) {
    releaseCombatLock(p1Id);
    releaseCombatLock(p2Id);
    return message.reply({ content: `${EMOJIS.darbe} Oyunculardan biri şu anda aktif bir savaşta!` });
  }

  // Davet Embedi
  const inviteEmbed = new EmbedBuilder()
    .setColor(dungeon.color as any || '#9c27b0')
    .setTitle(`${EMOJIS.raid} ORTAK ZİNDAN AKINI: ${dungeon.name.toUpperCase()}`)
    .setDescription(
      `**${message.author.username}**, **${targetUser.username}** adlı savaşçıyı birlikte **${dungeon.name}** zindanını fethetmeye davet etti!\n\n` +
      `📍 **Zindan:** ${dungeon.icon} ${dungeon.name} (Seviye ${dungeon.minLevel}+)\n` +
      `🪙 **Giriş Ücreti:** Kişi başı \`${dungeon.entryCost}\` Kül Altını\n` +
      `${EMOJIS.odul} **Ödüller:** \`+${dungeon.goldReward}\` Altın, \`+${dungeon.aetherReward}\` Aether, Garantili Zindan Sandığı!\n\n` +
      `**${targetUser.username}**, bu ölümcül akına katılmayı kabul ediyor musun?`
    )
    .setFooter({ text: 'Zaman aşımı: 60 saniye • Omuz omuza savaşın' });

  inviteEmbed.setImage('attachment://banner.png');

  const inviteRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId('group_accept').setLabel('Kabul Et ve Zindana Gir').setEmoji(EMOJIS.onay).setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('group_decline').setLabel('Reddet').setEmoji(EMOJIS.reddet).setStyle(ButtonStyle.Danger)
  );

  const bannerPath = await generateBanner('grupzindan');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const inviteMsg = await message.reply({
    embeds: [inviteEmbed],
    components: [inviteRow],
    files: [attachment]
  });

  const inviteCollector = inviteMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 60000
  });

  inviteCollector.on('collect', async (interaction) => {
    if (interaction.user.id !== p2Id) {
      await interaction.reply({ content: 'Bu davet sana gönderilmedi!', ephemeral: true }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    inviteCollector.stop();

    if (interaction.customId === 'group_decline') {
      releaseCombatLock(p1Id);
      releaseCombatLock(p2Id);
      await inviteMsg.edit({
        content: `${EMOJIS.reddet} **${targetUser.username}** grup zindanı davetini geri çevirdi.`,
        embeds: [],
        components: []
      }).catch(() => {});
      return;
    }

    // Giriş ücretlerini düş
    db.prepare('UPDATE users SET gold = gold - ? WHERE id = ?').run(dungeon.entryCost, p1Id);
    db.prepare('UPDATE users SET gold = gold - ? WHERE id = ?').run(dungeon.entryCost, p2Id);

    // Ortak Boss Bilgileri (Grup zindanında boss HP x1.6 daha dayanıklıdır)
    const lastStage = dungeon.stages[dungeon.stages.length - 1];
    let bossHp = Math.floor((lastStage.enemyHp || 500) * 1.6);
    const bossMaxHp = bossHp;
    const bossAtk = lastStage.enemyAtk || 45;
    const bossDef = lastStage.enemyDef || 20;
    const bossName = lastStage.enemyName || 'Zindan Efendisi';

    let p1Hp = p1.hp;
    let p2Hp = p2.hp;
    let currentTurnUserId = p1Id;
    let combatLog: string[] = [
      `${EMOJIS.demir} **${message.author.username}** ve **${targetUser.username}** zindan kapısını kırdı!`,
      `${EMOJIS.boss} **${bossName}** tahtından fırlayarak iki kahramana birden saldırdı!`
    ];

    const buildGroupEmbed = () => {
      const bossPct = Math.max(0, Math.round((bossHp / bossMaxHp) * 100));
      const p1Pct = Math.max(0, Math.round((p1Hp / p1.max_hp) * 100));
      const p2Pct = Math.max(0, Math.round((p2Hp / p2.max_hp) * 100));
      const turnUserName = currentTurnUserId === p1Id ? message.author.username : targetUser.username;

      const embed = new EmbedBuilder()
        .setColor(dungeon.color as any || '#9c27b0')
        .setTitle(`👥 ORTAK SAVAŞ: ${dungeon.name.toUpperCase()} (BOSS ODASI)`)
        .setDescription(
          safeDescription(
            `${EMOJIS.boss} **Boss Canı:** \`${bossHp} / ${bossMaxHp} HP\` (%${bossPct})\n\n` +
            `👤 **${message.author.username}:** \`${p1Hp} / ${p1.max_hp} HP\` (%${p1Pct})\n` +
            `👤 **${targetUser.username}:** \`${p2Hp} / ${p2.max_hp} HP\` (%${p2Pct})\n\n` +
            `${EMOJIS.dex} **Sıradaki Hamle:** **${turnUserName}**!\n\n` +
            `**${EMOJIS.parsomen} Savaş Günlüğü:**\n${combatLog.slice(-3).join('\n')}`,
            3900
          )
        )
        .setFooter({ text: 'Sırası gelen kahraman butona basarak hamle yapar!' });

      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder().setCustomId('group_attack').setLabel('Birlikte Vur').setEmoji(EMOJIS.darbe).setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('group_skill').setLabel('Yetenek Savur').setEmoji(EMOJIS.nadir).setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('group_potion').setLabel('İksir İç').setEmoji(EMOJIS.iksir_ic).setStyle(ButtonStyle.Success)
      );

      return { embed, row };
    };

    const { embed: combatEmbed, row: combatRow } = buildGroupEmbed();
    await inviteMsg.edit({
      embeds: [combatEmbed],
      components: [combatRow]
    }).catch(() => {});

    const raidCollector = inviteMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 180000
    });

    let raidInteractionRef: any = null;

    raidCollector.on('collect', async (turnInteraction) => {
      if (turnInteraction.user.id !== p1Id && turnInteraction.user.id !== p2Id) {
        await turnInteraction.reply({ content: 'Bu zindana dahil değilsin!', ephemeral: true }).catch(() => {});
        return;
      }

      if (turnInteraction.user.id !== currentTurnUserId) {
        await turnInteraction.reply({ content: `${EMOJIS.yenile} Şu anda senin turun değil; partnerini bekle!`, ephemeral: true }).catch(() => {});
        return;
      }

      raidInteractionRef = turnInteraction;
      await turnInteraction.deferUpdate().catch(() => {});
      raidCollector.resetTimer({ time: 180000 });

      try {
        const isP1 = currentTurnUserId === p1Id;
        const actingUser = isP1 ? p1 : p2;
        const actingName = isP1 ? message.author.username : targetUser.username;

        // 1. İksir
        if (turnInteraction.customId === 'group_potion') {
          const pot = db.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_type = 'iksir' AND quantity > 0").get(actingUser.id) as any;
          if (pot) {
            if (isP1) p1Hp = Math.min(p1.max_hp, p1Hp + pot.hp_bonus);
            else p2Hp = Math.min(p2.max_hp, p2Hp + pot.hp_bonus);

            if (pot.quantity > 1) db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(pot.id);
            else db.prepare('DELETE FROM inventory WHERE id = ?').run(pot.id);

            combatLog.push(`${EMOJIS.iksir_ic} **${actingName}** iksir içti ve \`+${pot.hp_bonus}\` Can yeniledi!`);
          } else {
            combatLog.push(`${EMOJIS.olum} **${actingName}** çantasında iksir bulamadı!`);
          }
        }

        // 2. Saldırı veya Yetenek
        if (turnInteraction.customId === 'group_attack' || turnInteraction.customId === 'group_skill') {
          const isSkill = turnInteraction.customId === 'group_skill';
          const multiplier = isSkill ? 2.3 : 1.0;
          const dmg = Math.max(15, Math.floor((actingUser.atk * multiplier) - (bossDef * 0.4)));
          bossHp = Math.max(0, bossHp - dmg);

          combatLog.push(`${EMOJIS.darbe} **${actingName}**, ${isSkill ? 'yetenekle' : 'kılıçla'} Boss'a **${dmg}** hasar vurdu!`);

          if (bossHp > 0) {
            const targetP1 = Math.random() < 0.5;
            const bossDmg = Math.max(10, Math.floor(bossAtk - ((targetP1 ? p1.def : p2.def) * 0.45)));
            if (targetP1) {
              p1Hp = Math.max(0, p1Hp - bossDmg);
              combatLog.push(`${EMOJIS.boss} **${bossName}** karşı vuruşla **${message.author.username}**'a **${bossDmg}** vurdu!`);
            } else {
              p2Hp = Math.max(0, p2Hp - bossDmg);
              combatLog.push(`${EMOJIS.boss} **${bossName}** karşı vuruşla **${targetUser.username}**'a **${bossDmg}** vurdu!`);
            }
          }
        }

        // 3. Zafer
        if (bossHp <= 0) {
          releaseCombatLock(p1Id);
          releaseCombatLock(p2Id);

          const p1Drop = rollDropLoot(true, 10);
          const p2Drop = rollDropLoot(true, 10);

          if (p1Drop) {
            db.prepare(`
              INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, set_id, passive_effect, icon, description)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
            `).run(p1Id, p1Drop.name, p1Drop.type, p1Drop.rarity, p1Drop.atkBonus, p1Drop.defBonus, p1Drop.hpBonus, p1Drop.critBonus, p1Drop.setId || null, p1Drop.passiveEffect || null, p1Drop.icon || null, p1Drop.description || '');
          }

          if (p2Drop) {
            db.prepare(`
              INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, set_id, passive_effect, icon, description)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
            `).run(p2Id, p2Drop.name, p2Drop.type, p2Drop.rarity, p2Drop.atkBonus, p2Drop.defBonus, p2Drop.hpBonus, p2Drop.critBonus, p2Drop.setId || null, p2Drop.passiveEffect || null, p2Drop.icon || null, p2Drop.description || '');
          }

          db.prepare(`
            UPDATE users 
            SET gold = gold + ?, xp = xp + ?, aether = aether + ?, dungeons_cleared = dungeons_cleared + 1
            WHERE id IN (?, ?)
          `).run(dungeon.goldReward, dungeon.xpReward, dungeon.aetherReward, p1Id, p2Id);

          const vicEmbed = new EmbedBuilder()
            .setColor('#ffd700')
            .setTitle(`${EMOJIS.zafer} ORTAK ZAFER! ${dungeon.name.toUpperCase()} FETHEDİLDİ!`)
            .setDescription(
              safeDescription(
                `**${message.author.username}** ve **${targetUser.username}** sırt sırta vererek zindanı fethetti!\n\n` +
                `${EMOJIS.altin} **Her İki Kahramana Verilen:**\n` +
                `• \`+${dungeon.goldReward}\` Kül Altını\n` +
                `• \`+${dungeon.xpReward}\` XP\n` +
                `• \`+${dungeon.aetherReward}\` İlahi İlik (Aether)\n\n` +
                `${EMOJIS.odul} **${message.author.username}'ın Ganimeti:** ${p1Drop ? `[**${p1Drop.name}**] (${p1Drop.rarity})` : 'Zindan Hazinesi'}\n` +
                `${EMOJIS.odul} **${targetUser.username}'ın Ganimeti:** ${p2Drop ? `[**${p2Drop.name}**] (${p2Drop.rarity})` : 'Zindan Hazinesi'}`,
                3900
              )
            );

          await raidInteractionRef?.editReply({ embeds: [vicEmbed], components: [] });
          raidCollector.stop();
          return;
        }

        // 4. Yenilgi
        if (p1Hp <= 0 && p2Hp <= 0) {
          releaseCombatLock(p1Id);
          releaseCombatLock(p2Id);
          db.prepare('UPDATE users SET hp = 1 WHERE id IN (?, ?)').run(p1Id, p2Id);

          const defeatEmbed = new EmbedBuilder()
            .setColor('#b71c1c')
            .setTitle(`${EMOJIS.miniboss} ZİNDANIN KARANLIĞINDA İKİNİZ BİRDEN BOĞULDUNUZ!`)
            .setDescription(`**${bossName}** iki savaşçıyı da yere serdi! İkiniz de sürünerek kampa kaçtınız. Canınız 1 HP kaldı.`);

          await raidInteractionRef?.editReply({ embeds: [defeatEmbed], components: [] });
          raidCollector.stop();
          return;
        }

        // Sırayı diğer oyuncuya devret
        currentTurnUserId = isP1 ? p2Id : p1Id;
        const { embed: updatedEmbed, row: updatedRow } = buildGroupEmbed();
        await raidInteractionRef?.editReply({ embeds: [updatedEmbed], components: [updatedRow] });
      } catch (err: any) {
        console.error('Grup zindanı hatası:', err);
        releaseCombatLock(p1Id);
        releaseCombatLock(p2Id);
      }
    });

    raidCollector.on('end', (_, reason) => {
      releaseCombatLock(p1Id);
      releaseCombatLock(p2Id);
      if (reason === 'time') {
        try {
          inviteMsg.edit({ components: [] }).catch(() => {});
        } catch (_) {}
      }
    });
  });

  inviteCollector.on('end', (_, reason) => {
    if (reason === 'time') {
      releaseCombatLock(p1Id);
      releaseCombatLock(p2Id);
      inviteMsg.edit({ content: `${EMOJIS.yenile} Zindan davetinin süresi doldu!`, components: [] }).catch(() => {});
    }
  });
}
