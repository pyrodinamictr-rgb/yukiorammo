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
import { CLASSES } from '../constants/classes';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';
import { getPlayerLuck } from '../utils/luck';

type StatMultiplier = 1 | 5 | 10 | 'all';

export async function handleStat(message: Message, args: string[] = []) {
  const userId = message.author.id;
  let user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Statlarını yönetmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  // -------------------------------------------------------------
  // HIZLI KOMUT MODU: !stat str 5 veya !stat vit hepsi
  // -------------------------------------------------------------
  if (args.length >= 2) {
    const statKey = args[0].toLowerCase();
    const amountRaw = args[1].toLowerCase();

    let pointsToAdd = 0;
    if (amountRaw === 'hepsi' || amountRaw === 'all' || amountRaw === 'max') {
      pointsToAdd = user.stat_points;
    } else {
      pointsToAdd = parseInt(amountRaw, 10);
    }

    if (isNaN(pointsToAdd) || pointsToAdd <= 0) {
      return message.reply({ content: `⚠️ Geçersiz stat miktarı: \`${args[1]}\`. Örnek: \`!stat str 5\` veya \`!stat vit hepsi\`` });
    }

    if (user.stat_points < pointsToAdd) {
      return message.reply({ content: `${EMOJIS.olum} Yetersiz stat puanı! Sende \`${user.stat_points}\` puan var, \`${pointsToAdd}\` harcamak istedin.` });
    }

    let strAdd = 0, intAdd = 0, dexAdd = 0, vitAdd = 0;
    let atkAdd = 0, defAdd = 0, hpAdd = 0, critAdd = 0;
    let statName = '';

    if (statKey === 'str' || statKey === 'güç' || statKey === 'guc') {
      strAdd = pointsToAdd;
      atkAdd = pointsToAdd * 3;
      statName = 'STR (Güç)';
    } else if (statKey === 'int' || statKey === 'zeka') {
      intAdd = pointsToAdd;
      atkAdd = pointsToAdd * 3;
      critAdd = pointsToAdd * 0.3;
      statName = 'INT (Zeka)';
    } else if (statKey === 'dex' || statKey === 'çeviklik' || statKey === 'ceviklik') {
      dexAdd = pointsToAdd;
      critAdd = pointsToAdd * 0.6;
      atkAdd = pointsToAdd * 1;
      defAdd = pointsToAdd * 1;
      statName = 'DEX (Çeviklik)';
    } else if (statKey === 'vit' || statKey === 'dayanıklılık' || statKey === 'dayaniklilik') {
      vitAdd = pointsToAdd;
      hpAdd = pointsToAdd * 20;
      defAdd = pointsToAdd * 2;
      statName = 'VIT (Dayanıklılık)';
    } else {
      return message.reply({ content: `⚠️ Geçersiz stat türü: \`${args[0]}\`! Kullanabileceğin statlar: \`str\`, \`int\`, \`dex\`, \`vit\`` });
    }

    const res = db.prepare(`
      UPDATE users 
      SET str = str + ?, int = int + ?, dex = dex + ?, vit = vit + ?,
          atk = atk + ?, def = def + ?, crit = crit + ?, 
          max_hp = max_hp + ?, hp = hp + ?, stat_points = stat_points - ?
      WHERE id = ? AND stat_points >= ?
    `).run(strAdd, intAdd, dexAdd, vitAdd, atkAdd, defAdd, critAdd, hpAdd, hpAdd, pointsToAdd, userId, pointsToAdd);

    if (res.changes === 0) {
      return message.reply({ content: `${EMOJIS.olum} Yetersiz stat puanı!` });
    }

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    const luck = getPlayerLuck(updatedUser);

    return message.reply({
      content: `${EMOJIS.onay} **${pointsToAdd} Puan** başarıyla **${statName}** niteliğine verildi!\n` +
        `• Güncel Puanın: \`${updatedUser[statKey.slice(0, 3)]}\`\n` +
        `• Kalan Stat Puanı: \`${updatedUser.stat_points}\`\n` +
        `• 🍀 **Şans Faktörü:** \`%${luck.totalLuck.toFixed(1)}\``
    });
  }

  // -------------------------------------------------------------
  // İNTERAKTİF ÇOKLU BUTONLU STAT YÖNETİM PANELİ
  // -------------------------------------------------------------
  let activeMultiplier: StatMultiplier = 1;

  const renderStatPanel = (currentUser: any, mult: StatMultiplier) => {
    const userClass = currentUser.class && CLASSES[currentUser.class] 
      ? CLASSES[currentUser.class] 
      : null;

    const classTitle = userClass 
      ? `${userClass.icon} ${userClass.name}` 
      : 'Çırak (Henüz Sınıf Seçilmedi - !sinif)';

    const recommendation = userClass 
      ? userClass.recommendation 
      : 'Sınıfını seçmek ve özel yeteneklerini açmak için `!sinif` yazabilirsin.';

    const isDemir = currentUser.faction === 'demir';
    const luck = getPlayerLuck(currentUser);

    // Seçilen çarpan miktarına göre dağıtılacak puan
    const effectivePoints = mult === 'all' 
      ? Math.max(1, currentUser.stat_points)
      : Math.min(mult, currentUser.stat_points);

    const multLabel = mult === 'all' ? `+${currentUser.stat_points || 'Hepsi'}` : `+${effectivePoints}`;

    const embed = new EmbedBuilder()
      .setColor(isDemir ? '#ff3b30' : '#af52de')
      .setTitle(`📊 NİTELİK YÖNETİM PANELİ: ${currentUser.username.toUpperCase()}`)
      .setDescription(
        `**Mevcut Sınıf:** \`${classTitle}\`\n` +
        `${EMOJIS.yildiz} **Kullanılabilir Puan:** \`${currentUser.stat_points}\` Stat Puanı\n` +
        `⚡ **Aktif Dağıtım Miktarı:** \`${mult === 'all' ? 'TÜMÜ (Maksimum)' : `${mult}x`}\` *(Aşağıdan değiştirebilirsin)*\n\n` +
        `💡 **Sınıf Tavsiyesi:**\n*${recommendation}*\n\n` +
        `──────────────────────────────\n` +
        `${EMOJIS.str} **STR (Güç):** \`${currentUser.str}\` ➔ *(Fiziksel Saldırı Gücü)*\n` +
        `${EMOJIS.int} **INT (Zeka):** \`${currentUser.int}\` ➔ *(Büyü Hasarı & Mana/İlahi Güç)*\n` +
        `${EMOJIS.dex} **DEX (Çeviklik):** \`${currentUser.dex}\` ➔ *(Kritik Şansı & Sıyrılma & Şans)*\n` +
        `${EMOJIS.vit} **VIT (Dayanıklılık):** \`${currentUser.vit}\` ➔ *(Maksimum Can & Zırh)*\n\n` +
        `${EMOJIS.kilic} **Toplam Saldırı:** \`${currentUser.atk}\` | ${EMOJIS.kalkan} **Savunma:** \`${currentUser.def}\` | ${EMOJIS.crit} **Kritik:** \`%${currentUser.crit.toFixed(1)}\`\n` +
        `🍀 **Şans Faktörü:** \`%${luck.totalLuck.toFixed(1)}\` *(Drop & Ganimet Kalitesi)*\n` +
        `──────────────────────────────\n` +
        `*Aşağıdaki çarpan butonlarıyla (1x, 5x, 10x, TÜMÜ) tek tıkla toplu puan verebilirsin:*`
      )
      .setFooter({ text: 'Yukiora MMO • Anlık Çoklu Stat Dağıtımı' });

    // Satır 1: Stat Verme Butonları
    const hasPoints = currentUser.stat_points > 0;
    const strBtn = new ButtonBuilder()
      .setCustomId('stat_str')
      .setLabel(`STR ${multLabel} (${currentUser.str})`)
      .setEmoji(EMOJIS.str)
      .setStyle(userClass?.primaryStat === 'STR' ? ButtonStyle.Success : ButtonStyle.Secondary)
      .setDisabled(!hasPoints);

    const intBtn = new ButtonBuilder()
      .setCustomId('stat_int')
      .setLabel(`INT ${multLabel} (${currentUser.int})`)
      .setEmoji(EMOJIS.int)
      .setStyle(userClass?.primaryStat === 'INT' ? ButtonStyle.Success : ButtonStyle.Primary)
      .setDisabled(!hasPoints);

    const dexBtn = new ButtonBuilder()
      .setCustomId('stat_dex')
      .setLabel(`DEX ${multLabel} (${currentUser.dex})`)
      .setEmoji(EMOJIS.dex)
      .setStyle(userClass?.primaryStat === 'DEX' ? ButtonStyle.Success : ButtonStyle.Secondary)
      .setDisabled(!hasPoints);

    const vitBtn = new ButtonBuilder()
      .setCustomId('stat_vit')
      .setLabel(`VIT ${multLabel} (${currentUser.vit})`)
      .setEmoji(EMOJIS.vit)
      .setStyle(userClass?.primaryStat === 'VIT' ? ButtonStyle.Success : ButtonStyle.Danger)
      .setDisabled(!hasPoints);

    const statRow = new ActionRowBuilder<ButtonBuilder>().addComponents(strBtn, intBtn, dexBtn, vitBtn);

    // Satır 2: Çarpan / Miktar Seçici Butonları
    const mult1Btn = new ButtonBuilder()
      .setCustomId('mult_1')
      .setLabel('1x')
      .setStyle(mult === 1 ? ButtonStyle.Primary : ButtonStyle.Secondary);

    const mult5Btn = new ButtonBuilder()
      .setCustomId('mult_5')
      .setLabel('5x')
      .setStyle(mult === 5 ? ButtonStyle.Primary : ButtonStyle.Secondary)
      .setDisabled(currentUser.stat_points < 5);

    const mult10Btn = new ButtonBuilder()
      .setCustomId('mult_10')
      .setLabel('10x')
      .setStyle(mult === 10 ? ButtonStyle.Primary : ButtonStyle.Secondary)
      .setDisabled(currentUser.stat_points < 10);

    const multAllBtn = new ButtonBuilder()
      .setCustomId('mult_all')
      .setLabel(`TÜMÜ (${currentUser.stat_points})`)
      .setEmoji(EMOJIS.odul || EMOJIS.yildiz)
      .setStyle(mult === 'all' ? ButtonStyle.Success : ButtonStyle.Secondary)
      .setDisabled(!hasPoints);

    const multRow = new ActionRowBuilder<ButtonBuilder>().addComponents(mult1Btn, mult5Btn, mult10Btn, multAllBtn);

    embed.setImage('attachment://banner.png');
    return { embed, rows: [statRow, multRow] };
  };

  const bannerPath = await generateBanner('stat');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed, rows } = renderStatPanel(user, activeMultiplier);
  const panelMsg = await message.reply({
    embeds: [embed],
    components: rows,
    files: [attachment]
  });

  const collector = panelMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 120000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: `${EMOJIS.olum} Bu senin karakter panelin değil fani!`, ephemeral: true }).catch(() => {});
      return;
    }

    collector.resetTimer({ time: 120000 });

    // 1. Çarpan Değişimi Butonları
    if (interaction.customId.startsWith('mult_')) {
      const selected = interaction.customId.replace('mult_', '');
      if (selected === 'all') activeMultiplier = 'all';
      else activeMultiplier = parseInt(selected, 10) as StatMultiplier;

      const freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
      const { embed: updatedEmbed, rows: updatedRows } = renderStatPanel(freshUser, activeMultiplier);

      await interaction.update({
        embeds: [updatedEmbed],
        components: updatedRows
      });
      return;
    }

    // 2. Stat Dağıtımı
    let freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    if (freshUser.stat_points <= 0) {
      await interaction.reply({ content: `${EMOJIS.olum} Harcanabilir stat puanın kalmadı! Seviye atlayarak kazanabilirsin: \`!av\``, ephemeral: true });
      return;
    }

    const pointsToApply = activeMultiplier === 'all'
      ? freshUser.stat_points
      : Math.min(activeMultiplier, freshUser.stat_points);

    if (pointsToApply <= 0) {
      await interaction.reply({ content: `${EMOJIS.olum} Harcanabilir stat puanın kalmadı!`, ephemeral: true });
      return;
    }

    let strAdd = 0, intAdd = 0, dexAdd = 0, vitAdd = 0;
    let atkAdd = 0, defAdd = 0, hpAdd = 0, critAdd = 0;

    switch (interaction.customId) {
      case 'stat_str':
        strAdd = pointsToApply;
        atkAdd = pointsToApply * 3;
        break;
      case 'stat_int':
        intAdd = pointsToApply;
        atkAdd = pointsToApply * 3;
        critAdd = pointsToApply * 0.3;
        break;
      case 'stat_dex':
        dexAdd = pointsToApply;
        critAdd = pointsToApply * 0.6;
        atkAdd = pointsToApply * 1;
        defAdd = pointsToApply * 1;
        break;
      case 'stat_vit':
        vitAdd = pointsToApply;
        hpAdd = pointsToApply * 20;
        defAdd = pointsToApply * 2;
        break;
    }

    const updateRes = db.prepare(`
      UPDATE users 
      SET str = str + ?, int = int + ?, dex = dex + ?, vit = vit + ?,
          atk = atk + ?, def = def + ?, crit = crit + ?, 
          max_hp = max_hp + ?, hp = hp + ?, stat_points = stat_points - ?
      WHERE id = ? AND stat_points >= ?
    `).run(strAdd, intAdd, dexAdd, vitAdd, atkAdd, defAdd, critAdd, hpAdd, hpAdd, pointsToApply, userId, pointsToApply);

    if (updateRes.changes === 0) {
      await interaction.reply({ content: `${EMOJIS.olum} Harcanabilir stat puanın kalmadı! Seviye atlayarak kazanabilirsin: \`!av\``, ephemeral: true });
      return;
    }

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    // Eğer tüm puanlar bittiyse çarpanı 1x yap
    if (updated.stat_points <= 0) activeMultiplier = 1;
    else if (activeMultiplier !== 'all' && updated.stat_points < activeMultiplier) {
      activeMultiplier = 1;
    }

    const { embed: newEmbed, rows: newRows } = renderStatPanel(updated, activeMultiplier);

    await interaction.update({
      embeds: [newEmbed],
      components: newRows
    });
  });

  collector.on('end', async () => {
    try {
      const disabledRows = rows.map(r => new ActionRowBuilder<ButtonBuilder>().addComponents(
        r.components.map(b => ButtonBuilder.from(b).setDisabled(true))
      ));
      await panelMsg.edit({ components: disabledRows }).catch(() => {});
    } catch (_) {}
  });
}
