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
import { ALL_MONSTERS, MONSTER_ZONES, MINI_BOSSES } from '../constants/monsters';
import { DUNGEONS } from '../constants/dungeons';
import { WORLD_BOSS_TEMPLATES } from './boss';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

export async function handleKoleksiyon(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Yaratık koleksiyonunu görmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  // Kullanıcının öldürdüğü yaratıkları çek
  const kills = db.prepare('SELECT * FROM monster_kills WHERE user_id = ?').all(userId) as any[];
  const killMap = new Map<string, number>();
  kills.forEach(k => killMap.set(k.monster_id, k.kill_count));

  const normalMonsters = ALL_MONSTERS;
  const miniBosses = MINI_BOSSES;

  let currentCategory: 'bolgeler' | 'miniboss' | 'zindan' | 'dunya' = 'bolgeler';

  const buildEmbed = (cat: 'bolgeler' | 'miniboss' | 'zindan' | 'dunya') => {
    const embed = new EmbedBuilder()
      .setColor(user.faction === 'demir' ? '#ff3b30' : '#af52de')
      .setFooter({ text: 'Yukiora MMO • Sekmeler arasında geçiş yaparak av geçmişini incele!' });

    if (cat === 'bolgeler') {
      const discoveredCount = normalMonsters.filter(m => (killMap.get(m.id) || 0) > 0).length;
      const discoveryPct = Math.round((discoveredCount / normalMonsters.length) * 100);

      const zoneSections = MONSTER_ZONES.map(zone => {
        const zMons = normalMonsters.filter(m => m.zoneId === zone.id);
        const lines = zMons.map(m => {
          const count = killMap.get(m.id) || 0;
          return count > 0 
            ? `• ${m.icon} **${m.name}** ➔ \`${count}\` defa ${m.isRare ? '*(Nadir)*' : ''}`
            : `• ❓ **??? (Keşfedilmedi)** *(Sv: ${m.minLevel}-${m.maxLevel})*`;
        });
        return `### ${zone.icon} ${zone.name}\n${lines.join('\n')}`;
      });

      embed.setTitle(`${EMOJIS.koleksiyon} CANAVAR AVCISI KOLEKSİYONU`)
        .setDescription(
          safeDescription(
            `**Avcı:** <@${userId}>\n` +
            `📊 **Bölge Yaratıkları İlerlemesi:** \`[${discoveredCount} / ${normalMonsters.length}]\` (%${discoveryPct})\n\n` +
            `──────────────────────────────\n` +
            zoneSections.join('\n\n'),
            3900
          )
        );
    } else if (cat === 'miniboss') {
      const discoveredCount = miniBosses.filter(m => (killMap.get(m.id) || 0) > 0).length;
      const discoveryPct = Math.round((discoveredCount / miniBosses.length) * 100);

      const lines = miniBosses.map(m => {
        const count = killMap.get(m.id) || 0;
        return count > 0
          ? `${EMOJIS.miniboss} ${m.icon} **${m.name}** ➔ \`${count}\` defa dize getirildi *(Sv. ${m.minLevel}+)*`
          : `🔒 **??? (Bilinmeyen Mini Boss)** *(Sv. ${m.minLevel}+)*`;
      });

      embed.setTitle(`${EMOJIS.miniboss} KORKUSUZ AVCININ MİNİ BOSS GÜNLÜĞÜ`)
        .setDescription(
          safeDescription(
            `**Avcı:** <@${userId}>\n` +
            `📊 **Mini Boss Fetih Oranı:** \`[${discoveredCount} / ${miniBosses.length}]\` (%${discoveryPct})\n\n` +
            `Mini bosslar normal av sırasında nadiren ortaya çıkar ve zanaat materyalleri düşürür.\n\n` +
            lines.join('\n'),
            3900
          )
        );
    } else if (cat === 'zindan') {
      const dungeonBosses = DUNGEONS.map(d => {
        const bossStage = d.stages.find(s => s.type === 'boss');
        return {
          id: d.id + '_boss',
          name: bossStage?.enemyName || d.name + ' Bossu',
          dungeonName: d.name,
          minLevel: d.minLevel,
          icon: d.icon
        };
      });

      const discoveredCount = dungeonBosses.filter(d => (killMap.get(d.id) || 0) > 0).length;

      const lines = dungeonBosses.map(d => {
        const count = killMap.get(d.id) || 0;
        return count > 0
          ? `${EMOJIS.demir} ${d.icon} **${d.name}** — \`${d.dungeonName}\` ➔ \`${count}\` zafer`
          : `🔒 **??? (Zindan Zirvesi)** — \`${d.dungeonName}\` *(Giriş: Sv. ${d.minLevel})*`;
      });

      embed.setTitle(`${EMOJIS.demir} ZİNDAN FATİHİ KOLEKSİYONU`)
        .setDescription(
          safeDescription(
            `**Avcı:** <@${userId}>\n` +
            `📊 **Katledilen Zindan Zirve Bossları:** \`[${discoveredCount} / ${dungeonBosses.length}]\`\n\n` +
            `Zindanlara \`!zindan\` veya \`!grupzindan\` komutuyla girerek kadim hazineleri topla.\n\n` +
            lines.join('\n'),
            3900
          )
        );
    } else if (cat === 'dunya') {
      const totalKilledStat = user.world_bosses_killed || 0;
      const lines = WORLD_BOSS_TEMPLATES.map(b => {
        const count = killMap.get(b.id) || 0;
        return `${EMOJIS.tac} ${b.icon} **${b.name}** [**${b.category}**]\n• Zayıflık: \`${b.weakness.toUpperCase()}\` | Özel Drop: *${b.exclusiveDropName}*`;
      });

      embed.setTitle(`${EMOJIS.tac} KADİM DÜNYA VE TİTAN BOSSLARI`)
        .setDescription(
          safeDescription(
            `**Avcı:** <@${userId}>\n` +
            `${EMOJIS.zafer} **Katıldığın Dünya Bossu Katli:** \`${totalKilledStat}\` Boss\n\n` +
            `Tüm sunucu oyuncuları ortak HP'ye sahip bu devasa titanlara karşı \`!boss\` komutuyla birlikte savaşır.\n\n` +
            lines.join('\n\n'),
            3900
          )
        );
    }

    embed.setImage('attachment://banner.png');

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId('kol_bolgeler')
        .setLabel('Bölgeler (Av)')
        .setEmoji(EMOJIS.harita)
        .setStyle(cat === 'bolgeler' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('kol_miniboss')
        .setLabel('Mini Bosslar')
        .setEmoji(EMOJIS.miniboss)
        .setStyle(cat === 'miniboss' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('kol_zindan')
        .setLabel('Zindan Bossları')
        .setEmoji(EMOJIS.zindan)
        .setStyle(cat === 'zindan' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('kol_dunya')
        .setLabel('Dünya Bossları')
        .setEmoji(EMOJIS.boss)
        .setStyle(cat === 'dunya' ? ButtonStyle.Primary : ButtonStyle.Secondary)
    );

    return { embed, row };
  };

  const bannerPath = await generateBanner('koleksiyon');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed, row } = buildEmbed(currentCategory);
  const msg = await message.reply({ embeds: [embed], components: [row], files: [attachment] });

  const collector = msg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 120000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: `${EMOJIS.olum} Kendi koleksiyonunu görmek için \`!koleksiyon\` yaz!`, ephemeral: true }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    collector.resetTimer({ time: 120000 });

    if (interaction.customId === 'kol_bolgeler') currentCategory = 'bolgeler';
    if (interaction.customId === 'kol_miniboss') currentCategory = 'miniboss';
    if (interaction.customId === 'kol_zindan') currentCategory = 'zindan';
    if (interaction.customId === 'kol_dunya') currentCategory = 'dunya';

    const { embed: newEmbed, row: newRow } = buildEmbed(currentCategory);
    await msg.edit({ embeds: [newEmbed], components: [newRow] }).catch(() => {});
  });

  collector.on('end', async () => {
    try {
      const disabledRow = ActionRowBuilder.from(row as any);
      (disabledRow.components as any[]).forEach(c => c.setDisabled(true));
      await msg.edit({ components: [disabledRow as any] }).catch(() => {});
    } catch (_) {}
  });
}
