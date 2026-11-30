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

export async function handleSinif(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: `${EMOJIS.tac} Sınıf seçmeden önce bir fraksiyona katılmalısın: \`!basla\`` });
  }

  const isDemir = user.faction === 'demir';
  const availableClasses = Object.values(CLASSES).filter(c => c.faction === user.faction);

  if (user.class && CLASSES[user.class]) {
    const currentClass = CLASSES[user.class];
    const classEmoji = EMOJIS[user.class] || currentClass.icon;

    const infoEmbed = new EmbedBuilder()
      .setColor(isDemir ? '#ff3b30' : '#af52de')
      .setTitle(`${classEmoji} MEVCUT SINIFIN: ${currentClass.name.toUpperCase()}`)
      .setDescription(
        `**Rol:** \`${currentClass.role}\`\n` +
        `${EMOJIS.yildiz} **Birincil Nitelik:** \`${currentClass.primaryStat}\` • **İkincil:** \`${currentClass.secondaryStat}\`\n\n` +
        `${EMOJIS.nadir} **Özel Sınıf Yeteneği:**\n` +
        `• **${currentClass.skillName}**: *${currentClass.skillDesc}*\n\n` +
        `💡 **Gelişim Rehberi:**\n${currentClass.recommendation}\n\n` +
        `Niteliklerini güçlendirmek için: \`!stat\``
      )
      .setFooter({ text: 'Sınıf seçimi kalıcıdır fani!' });

    const bannerPath = await generateBanner('sinif');
    const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
    infoEmbed.setImage('attachment://banner.png');

    return message.reply({ embeds: [infoEmbed], files: [attachment] });
  }

  // Sınıf Seçim Paneli
  const embed = new EmbedBuilder()
    .setColor(isDemir ? '#ff3b30' : '#af52de')
    .setTitle(`${EMOJIS.blok} ${user.faction === 'demir' ? 'DEMİR TACI' : 'KARA MİRAS'} SINIFINI SEÇ`)
    .setDescription(
      `**${message.author.username}**, artık çıraklık dönemini geride bırakıp savaş uzmanlığını seçme vakti geldi!\n\n` +
      availableClasses.map(c => {
        const cEmoji = EMOJIS[c.id] || c.icon;
        return (
          `### ${cEmoji} ${c.name}\n` +
          `• **Rol:** \`${c.role}\`\n` +
          `• **Ana Nitelik:** \`${c.primaryStat}\` • **Destek:** \`${c.secondaryStat}\`\n` +
          `• **Özel Yetenek:** **${c.skillName}** — *${c.skillDesc}*`
        );
      }).join('\n\n') +
      `\n\n*Aşağıdaki butonlardan birine dokunarak yolunu belirle:*`
    )
    .setFooter({ text: 'Seçimini yap ve !stat ile niteliklerini güçlendir' });

  const shortLabels: Record<string, string> = {
    savasci: 'Kül Muhafızı',
    buyucu: 'Lav Kıvılcımcısı',
    paladin: 'Ocak Siperi',
    demir_kirici: 'Demir Yaran',
    cehennem_suvarisi: 'Kızıl Süvari',
    suikastci: 'Sis Bıçkını',
    warlock: 'Hiçlik Ruhbiçeri',
    okcu: 'Kuzgun İnfazcısı',
    golge_tirpancisi: 'Gölge Tırpancısı',
    gece_yirticisi: 'Gece Avcısı'
  };

  const buttons = availableClasses.map(c => {
    const cEmoji = EMOJIS[c.id] || c.icon;
    const label = shortLabels[c.id] || c.name;
    return new ButtonBuilder()
      .setCustomId(`choose_class_${c.id}`)
      .setLabel(label)
      .setEmoji(cEmoji)
      .setStyle(isDemir ? ButtonStyle.Danger : ButtonStyle.Primary);
  });

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

  const bannerPath = await generateBanner('sinif');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  embed.setImage('attachment://banner.png');

  const panelMsg = await message.reply({
    embeds: [embed],
    components: [row],
    files: [attachment]
  });

  const collector = panelMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 90000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: `${EMOJIS.olum} Bu senin sınıf seçim panelin değil fani!`, ephemeral: true }).catch(() => {});
      return;
    }

    const classId = interaction.customId.replace('choose_class_', '');
    const chosen = CLASSES[classId];

    if (!chosen) return;

    let bonusStr = 0, bonusInt = 0, bonusDex = 0, bonusVit = 0;
    if (chosen.primaryStat === 'STR') bonusStr = 5;
    if (chosen.primaryStat === 'INT') bonusInt = 5;
    if (chosen.primaryStat === 'DEX') bonusDex = 5;
    if (chosen.primaryStat === 'VIT') bonusVit = 5;

    const updateRes = db.prepare(`
      UPDATE users 
      SET class = ?, str = str + ?, int = int + ?, dex = dex + ?, vit = vit + ?,
          atk = atk + ?, def = def + ?, max_hp = max_hp + ?
      WHERE id = ? AND class IS NULL
    `).run(
      classId, 
      bonusStr, 
      bonusInt, 
      bonusDex, 
      bonusVit, 
      bonusStr * 2 + bonusInt * 2, 
      bonusVit * 2, 
      bonusVit * 15, 
      userId
    );

    if (updateRes.changes === 0) {
      await interaction.reply({ content: `${EMOJIS.olum} Zaten bir sınıf seçtin fani!`, ephemeral: true });
      return;
    }

    const cEmoji = EMOJIS[chosen.id] || chosen.icon;
    const successEmbed = new EmbedBuilder()
      .setColor('#4caf50')
      .setTitle(`${EMOJIS.zafer} KUTSAL UZMANLAŞMA: ${chosen.name.toUpperCase()}`)
      .setDescription(
        `**${message.author.username}**, artık bir **${cEmoji} ${chosen.name}** olarak anılacaksın!\n\n` +
        `${EMOJIS.odul} **Sınıf Başlangıç Bonusu:** \`+5 ${chosen.primaryStat}\` niteliği kazandın!\n` +
        `${EMOJIS.nadir} **Açılan Yetenek:** **${chosen.skillName}**\n*${chosen.skillDesc}*\n\n` +
        `👉 **Sıradaki Adım:** \`!stat\` yazarak butonlu yönetim panelinden statlarını dağıt!`
      );

    await interaction.update({
      embeds: [successEmbed],
      components: []
    });

    collector.stop();
  });
}
