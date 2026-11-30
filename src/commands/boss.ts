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
import { rollDropLoot, RARITY_COLORS, LOOT_POOL } from '../constants/lootTable';
import { getAvailableSkills } from '../constants/skills';
import { calculateActiveSetBonuses } from '../constants/sets';
import { incrementQuestProgress, checkAchievements } from '../systems/progressSystem';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

export interface WorldBossTemplate {
  id: string;
  name: string;
  category: 'Dünya Bossu' | 'Kadim Boss' | 'Titan Bossu' | 'Bölge Bossu';
  maxHp: number;
  atk: number;
  def: number;
  icon: string;
  description: string;
  specialAoe: string;
  weakness: 'fiziksel' | 'elemental' | 'ruh' | 'kritik';
  telegraphWarnings: string[];
  exclusiveDropName: string;
}

export const WORLD_BOSS_TEMPLATES: WorldBossTemplate[] = [
  {
    id: 'kaelthor_hand',
    name: 'Kaelthor\'un Küllü Eli',
    category: 'Dünya Bossu',
    maxHp: 2800,
    atk: 42,
    def: 20,
    icon: `${EMOJIS.alev_patlama}${EMOJIS.darbe}`,
    description: 'Ateş tanrısının yerin altından fırlayan devasa lav ve demir eli.',
    specialAoe: 'Yere yumruk vurarak tüm savaşçıları lav dalgasıyla kavurdu!',
    weakness: 'elemental',
    telegraphWarnings: [
      'Kaelthor\'un Eli göğe yükseldi; tüm meydanı ezecek devasa lav yumruğu iniyor!',
      'Yerin altından magma fokurdamaya başladı; kaçacak delik arayın!'
    ],
    exclusiveDropName: 'Kaelthor\'un Küllü Yumruğu'
  },
  {
    id: 'morgwen_guardian',
    name: 'Morgwen\'in Gölge Muhafızı',
    category: 'Kadim Boss',
    maxHp: 3200,
    atk: 46,
    def: 24,
    icon: `${EMOJIS.karanlik}${EMOJIS.karanlik_lanet}`,
    description: 'Karanlık tanrıçanın mührünü koruyan, gökyüzünü karartan devasa tayf.',
    specialAoe: 'Mor sis girdabı yaratarak tüm savaşçıların ruhundan parça kopardı!',
    weakness: 'ruh',
    telegraphWarnings: [
      'Gölge Muhafızı mor bir sis perdesi arkasına saklandı; ruhları parçalayan feryat kopuyor!',
      'Karanlığın gözleri üzerinize dikildi; hiçlik dalgası yaklaşıyor!'
    ],
    exclusiveDropName: 'Morgwen\'in Yasak Son Fısıltısı'
  },
  {
    id: 'ancient_colossus',
    name: 'Kadim Demir Titanı',
    category: 'Titan Bossu',
    maxHp: 3800,
    atk: 52,
    def: 30,
    icon: `${EMOJIS.simsek}${EMOJIS.colossus}`,
    description: 'Semavat dağlarının yıkılmaz cevherlerinden örülmüş asırlık dev.',
    specialAoe: 'Koca göğsünü döverek deprem yarattı; taş yağmuru başladı!',
    weakness: 'fiziksel',
    telegraphWarnings: [
      'Kadim Titan iki ayağını birden yere vurdu; tüm tepe çöküyor!',
      'Gövdesindeki titanyum plakalar akkor kırmızıya dönüştü!'
    ],
    exclusiveDropName: 'Titan\'ın Ezici Çekici'
  },
  {
    id: 'vharzun_dragon',
    name: 'Kara Ejderha Vharzun',
    category: 'Titan Bossu',
    maxHp: 4500,
    atk: 60,
    def: 32,
    icon: `${EMOJIS.ejderha}${EMOJIS.ates}`,
    description: 'Vaelkrag\'ın en kadim ejderhası. Kanat çırpışıyla fırtınalar koparan alev hükümdarı.',
    specialAoe: 'Kıyamet alevi püskürterek tüm cepheyi ateşe verdi!',
    weakness: 'kritik',
    telegraphWarnings: [
      'Vharzun derin bir nefes alıyor! Bir sonraki turda tüm savaş alanını alevler kaplayacak!',
      'Kara Ejderha havada pikeye geçti; ölümcül kuyruk darbesi geliyor!'
    ],
    exclusiveDropName: 'Vharzun\'un Zehirli Dişi'
  },
  {
    id: 'silence_mother',
    name: 'Sessizliğin Anası',
    category: 'Kadim Boss',
    maxHp: 3500,
    atk: 48,
    def: 26,
    icon: `🌫️${EMOJIS.tac}`,
    description: 'Sis Vadileri\'nin derinliklerinde yaşayan, ölülerin ruhlarını kontrol eden kraliçe.',
    specialAoe: 'Sessizlik laneti yayarak tüm savaşçıların canını dondurdu!',
    weakness: 'ruh',
    telegraphWarnings: [
      'Sessizliğin Anası parmağını dudağına götürdü; mutlak ölüm fısıltısı geliyor!',
      'Sisler yoğunlaştı, nefes almak imkânsızlaşıyor!'
    ],
    exclusiveDropName: 'Sessizliğin Gözyaşı Kolyesi'
  },
  {
    id: 'ash_throne_heir',
    name: 'Kül Tahtının Lanetli Varisi',
    category: 'Dünya Bossu',
    maxHp: 3600,
    atk: 50,
    def: 28,
    icon: `${EMOJIS.tac}${EMOJIS.kilic}`,
    description: 'Eski tanrıların savaşından geriye kalan, tahtından kalkıp kan arayan lanetli hükümdar.',
    specialAoe: 'Kraliyet kılıcını yere saplayarak şok dalgası fırlattı!',
    weakness: 'fiziksel',
    telegraphWarnings: [
      'Kül Tahtının Varisi kılıcını iki eliyle havaya kaldırdı; kraliyet infazı başlıyor!',
      'Muhafız hayaletler etrafını sardı; savunma duvarı örüyor!'
    ],
    exclusiveDropName: '★ ÖLÜ TANRININ GÖĞÜS ZIRHI ★'
  },
  {
    id: 'god_hunter',
    name: 'Unutulmuş Tanrı Avcısı',
    category: 'Kadim Boss',
    maxHp: 4000,
    atk: 55,
    def: 29,
    icon: `${EMOJIS.yay}${EMOJIS.miniboss}`,
    description: 'Semavat savaşında tanrılara karşı savaşmış, ölümsüzlükle lanetlenmiş savaşçı.',
    specialAoe: 'Gökyüzüne üç başlı kara ok fırlatarak yağmur başlattı!',
    weakness: 'kritik',
    telegraphWarnings: [
      'Tanrı Avcısı nişan aldı; kalbine kilitlendi! Siper al!',
      'Yayının kirişi kızıla döndü; delip geçen ok fırlıyor!'
    ],
    exclusiveDropName: 'Kuzgun Laneti Yayı'
  },
  {
    id: 'morgwen_last_breath',
    name: 'Morgwen\'in Son Nefesi',
    category: 'Titan Bossu',
    maxHp: 4400,
    atk: 58,
    def: 30,
    icon: `${EMOJIS.karanlik}${EMOJIS.girdap}`,
    description: 'Gölge tanrıçasının son nefesinden doğmuş, her şeyi yutan kozmik hiçlik girdabı.',
    specialAoe: 'Hiçlik yarığı açarak tüm savaşçıları içine çekti!',
    weakness: 'elemental',
    telegraphWarnings: [
      'Hiçlik girdabı genişliyor; tüm ışık kayboldu! Karşı koy!',
      'Morgwen\'in son çığlığı yeri göğü inletiyor!'
    ],
    exclusiveDropName: 'Morgwen\'in Ruh Tılsımı'
  },
  {
    id: 'kaelthor_heart',
    name: 'Kaelthor\'un Kor Kalbi',
    category: 'Titan Bossu',
    maxHp: 4800,
    atk: 62,
    def: 33,
    icon: `${EMOJIS.hp}‍${EMOJIS.ates}${EMOJIS.alev_patlama}`,
    description: 'Yerin bin fersah altında hâlâ çarpan, saf magmadan oluşan ilahi alev çekirdeği.',
    specialAoe: 'Süpernova sıcaklığında alev püskürttü!',
    weakness: 'elemental',
    telegraphWarnings: [
      'Kor Kalp çılgınca çarpmaya başladı; magma patlaması yaklaşıyor!',
      'Tüm zemin lav gölüne dönüşüyor!'
    ],
    exclusiveDropName: 'Kaelthor\'un Lav Kılıcı'
  },
  {
    id: 'vaelkrag_last_guardian',
    name: 'Vaelkrag\'ın Son Muhafızı',
    category: 'Titan Bossu',
    maxHp: 5200,
    atk: 65,
    def: 35,
    icon: `${EMOJIS.tac}${EMOJIS.darbe}`,
    description: 'İki tanrının savaşından sonra dünyanın dengesini korumak için bırakılmış nihai varlık.',
    specialAoe: 'Semavat ve Hiçlik enerjisini birleştirerek kıyamet patlaması yarattı!',
    weakness: 'fiziksel',
    telegraphWarnings: [
      'Son Muhafız kalkanını ve kılıcını birbirine çarptı; nihai kıyamet hamlesi geliyor!',
      'İki tanrının mührü gökyüzünde parıldadı!'
    ],
    exclusiveDropName: '★ KIYAMETİN ÇİFTE KILICI: VAELKRAG’IN RUHU ★'
  }
];

export async function handleBoss(message: Message, args: string[]) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Ortak boss savaşına katılmak için bir fraksiyona katılmalısın: `!basla`' });
  }

  // 1. Sıralama Alt Komutu: !boss siralama / !boss skor
  const subCmd = args[0]?.toLowerCase();
  if (subCmd === 'siralama' || subCmd === 'skor' || subCmd === 'top') {
    const activeBoss = db.prepare("SELECT * FROM world_boss WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() as any;
    if (!activeBoss) {
      return message.reply({ content: `${EMOJIS.tac} Şu anda aktif bir dünya bossu savaşı bulunmuyor. Yeni bir boss çağırmak için: \`!boss\`` });
    }

    const participants = db.prepare(`
      SELECT p.*, u.username, u.faction 
      FROM world_boss_participants p
      JOIN users u ON p.user_id = u.id
      WHERE p.boss_event_id = ?
      ORDER BY p.damage_dealt DESC
      LIMIT 15
    `).all(activeBoss.id) as any[];

    const rankingText = participants.length > 0
      ? participants.map((p, idx) => {
          const medal = idx === 0 ? EMOJIS.tac : idx === 1 ? EMOJIS.madalya : idx === 2 ? EMOJIS.yildiz : `**${idx + 1}.**`;
          const badge = p.faction === 'demir' ? EMOJIS.demir : EMOJIS.golge;
          return `${medal} ${badge} **${p.username}** ➔ \`${p.damage_dealt}\` Hasar *(${p.attacks_count} Hamle)*`;
        }).join('\n')
      : '*Henüz hiçbir savaşçı hasar kaydetmedi.*';

    const lbEmbed = new EmbedBuilder()
      .setColor('#ffd700')
      .setTitle(`${EMOJIS.zafer} ${activeBoss.boss_name.toUpperCase()} — HASAR KATKI SIRALAMASI`)
      .setDescription(
        safeDescription(
          `Kalan Boss Canı: \`${activeBoss.current_hp} / ${activeBoss.max_hp} HP\`\n\n` +
          `### ${EMOJIS.darbe} KAHRAMANLAR TABLOSU\n${rankingText}\n\n` +
          `*Savaşa katılmak için doğrudan \`!boss\` yazabilirsin.*`,
          3900
        )
      )
      .setFooter({ text: 'Yukiora MMO • En çok hasar veren ilk 3 savaşçı efsanevi sandık kazanır!' });

    return message.reply({ embeds: [lbEmbed] });
  }

  // 2. Boss Çağırma / Yenileme: !boss cagir
  if (subCmd === 'cagir' || subCmd === 'spawn') {
    const existingActive = db.prepare("SELECT * FROM world_boss WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() as any;
    if (existingActive && existingActive.current_hp > 0) {
      return message.reply({ content: `${EMOJIS.olum} Zaten aktif bir savaş devam ediyor: **${existingActive.boss_name}** [${existingActive.current_hp}/${existingActive.max_hp} HP]. Savaşa katılmak için \`!boss\` yaz!` });
    }

    const randomTemplate = WORLD_BOSS_TEMPLATES[Math.floor(Math.random() * WORLD_BOSS_TEMPLATES.length)];
    const res = db.prepare(`
      INSERT INTO world_boss (boss_id, boss_name, max_hp, current_hp, status, category, phase, created_at)
      VALUES (?, ?, ?, ?, 'active', ?, 1, strftime('%s', 'now'))
    `).run(randomTemplate.id, randomTemplate.name, randomTemplate.maxHp, randomTemplate.maxHp, randomTemplate.category);

    return message.reply({ content: `🚨 **KADİM MÜHÜR KIRILDI!**\n${EMOJIS.tac} **[${randomTemplate.category}]** **${randomTemplate.name}** Vaelkrag topraklarına indi!\nSavaşa hücum edin: \`!boss\`` });
  }

  // 3. Aktif Bir Boss Çek veya Yeni Doğur
  let activeBoss = db.prepare("SELECT * FROM world_boss WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() as any;
  if (!activeBoss) {
    const randomTemplate = WORLD_BOSS_TEMPLATES[Math.floor(Math.random() * WORLD_BOSS_TEMPLATES.length)];
    const res = db.prepare(`
      INSERT INTO world_boss (boss_id, boss_name, max_hp, current_hp, status, category, phase, created_at)
      VALUES (?, ?, ?, ?, 'active', ?, 1, strftime('%s', 'now'))
    `).run(randomTemplate.id, randomTemplate.name, randomTemplate.maxHp, randomTemplate.maxHp, randomTemplate.category);

    activeBoss = db.prepare('SELECT * FROM world_boss WHERE id = ?').get(res.lastInsertRowid) as any;
  }

  const template = WORLD_BOSS_TEMPLATES.find(t => t.id === activeBoss.boss_id) || WORLD_BOSS_TEMPLATES[0];

  // Set Bonuslarını Çek
  const userEquipped = db.prepare('SELECT * FROM inventory WHERE user_id = ? AND equipped = 1').all(userId) as any[];
  const setBonuses = calculateActiveSetBonuses(userEquipped);
  let setBonusAtk = 0;
  let setBonusDef = 0;
  let setBonusCrit = 0;
  setBonuses.forEach(b => {
    setBonusAtk += b.totalAtk;
    setBonusDef += b.totalDef;
    setBonusCrit += b.totalCrit;
  });

  const effectiveAtk = user.atk + setBonusAtk;
  const effectiveCrit = user.crit + setBonusCrit;

  const getParticipants = () => {
    return db.prepare(`
      SELECT p.*, u.username, u.faction 
      FROM world_boss_participants p
      JOIN users u ON p.user_id = u.id
      WHERE p.boss_event_id = ?
      ORDER BY p.damage_dealt DESC
    `).all(activeBoss.id) as any[];
  };

  let participants = getParticipants();
  let userParticipant = participants.find(p => p.user_id === userId);

  // Faz Tespiti (Faz 1: %100-%70, Faz 2: %70-%40, Faz 3: %40-%15 Öfke, Faz 4: <%15 Kıyamet)
  const getPhase = (currHp: number, maxHp: number): { phaseNum: number; phaseName: string; enrageMult: number } => {
    const pct = currHp / maxHp;
    if (pct > 0.70) return { phaseNum: 1, phaseName: 'Faz 1: Uyanış', enrageMult: 1.0 };
    if (pct > 0.40) return { phaseNum: 2, phaseName: 'Faz 2: Elemental Fırtına', enrageMult: 1.2 };
    if (pct > 0.15) return { phaseNum: 3, phaseName: `Faz 3: ${EMOJIS.ates} ÖFKE MODU`, enrageMult: 1.45 };
    return { phaseNum: 4, phaseName: `Faz 4: ${EMOJIS.simsek} KIYAMET İNFAZI`, enrageMult: 1.7 };
  };

  let currentPhase = getPhase(activeBoss.current_hp, activeBoss.max_hp);
  let activeTelegraph = activeBoss.telegraph || template.telegraphWarnings[0];

  const renderBossEmbed = (extraLog: string = '') => {
    const hpPercent = Math.max(0, Math.round((activeBoss.current_hp / activeBoss.max_hp) * 100));
    const barLen = 14;
    const filledBars = Math.round((hpPercent / 100) * barLen);
    const hpBar = '🟥'.repeat(filledBars) + '⬛'.repeat(barLen - filledBars);

    const rankingText = participants.length > 0
      ? participants.slice(0, 5).map((p, idx) => {
          const medal = idx === 0 ? EMOJIS.tac : idx === 1 ? EMOJIS.madalya : idx === 2 ? EMOJIS.yildiz : `**${idx + 1}.**`;
          const factionBadge = p.faction === 'demir' ? EMOJIS.demir : EMOJIS.golge;
          return `${medal} ${factionBadge} **${p.username}** ➔ \`${p.damage_dealt}\` Hasar *(${p.attacks_count} Vuruş)*`;
        }).join('\n')
      : '*Henüz hiçbir savaşçı darbe vurmadı.*';

    const embed = new EmbedBuilder()
      .setColor(currentPhase.phaseNum >= 3 ? '#ff2d55' : '#ff3b30')
      .setTitle(`${template.icon} [${template.category.toUpperCase()}] ${activeBoss.boss_name.toUpperCase()}`)
      .setDescription(
        safeDescription(
          `📖 *${template.description}*\n\n` +
          `🌀 **Mevcut Aşama:** \`${currentPhase.phaseName}\`\n` +
          `${EMOJIS.dex} **Boss Zaafı:** \`${template.weakness.toUpperCase()}\` *(Zaaf saldırıları +%50 daha fazla vurur)*\n\n` +
          `### ${template.icon} Boss Canı:\n` +
          `\`[${hpBar}]\` \`${activeBoss.current_hp} / ${activeBoss.max_hp} HP\` (%${hpPercent})\n\n` +
          `${EMOJIS.olum} **Kadim Uyarı:**\n*“${activeTelegraph}”*\n\n` +
          (extraLog ? `${EMOJIS.boss} **Son Savaş Günlüğü:**\n${extraLog}\n\n` : '') +
          `${EMOJIS.darbe} **Toplam Katılımcı:** \`${participants.length}\` Savaşçı\n` +
          `${EMOJIS.dex} **Senin Toplam Katkın:** \`${userParticipant ? userParticipant.damage_dealt : 0}\` Hasar\n\n` +
          `──────────────────────────────\n` +
          `### ${EMOJIS.zafer} EN ÇOK HASAR VERENLER (TOP 5)\n` +
          rankingText +
          `\n\n*Aşağıdaki butonlara basarak savaşa katıl ve gücünü kanıtla!*`,
          3900
        )
      )
      .setFooter({ text: 'Yukiora MMO • Sıralama: !boss siralama | Birlikte savaşın, ganimeti paylaşın' });

    embed.setImage('attachment://banner.png');

    const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('boss_attack').setLabel('Ortak Saldırı').setEmoji(EMOJIS.kilic).setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('boss_skill').setLabel('Sınıf Yeteneği').setEmoji(EMOJIS.ates).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('boss_weakness').setLabel('Zayıf Noktaya Vur').setEmoji(EMOJIS.zaaf).setStyle(ButtonStyle.Success)
    );

    const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('boss_defend').setLabel('Siper Al (%70 Hasar Azalt)').setEmoji(EMOJIS.kalkan).setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('boss_refresh').setLabel('Arayüzü Yenile').setEmoji(EMOJIS.yenile).setStyle(ButtonStyle.Secondary)
    );

    return { embed, rows: [row1, row2] };
  };

  const bannerPath = await generateBanner('boss');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed: initialEmbed, rows: initialRows } = renderBossEmbed();
  const bossMsg = await message.reply({
    embeds: [initialEmbed],
    components: initialRows,
    files: [attachment]
  });

  const collector = bossMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 120000
  });

  let interactionRef: any = null;

  const updateMessage = async (payload: { embeds?: EmbedBuilder[], components?: ActionRowBuilder<ButtonBuilder>[] }) => {
    try {
      await interactionRef?.editReply(payload);
    } catch (_) {
      await bossMsg.edit(payload).catch(() => {});
    }
  };

  collector.on('collect', async (interaction) => {
    interactionRef = interaction;
    const interUserId = interaction.user.id;
    let freshUser = db.prepare('SELECT * FROM users WHERE id = ?').get(interUserId) as any;

    if (!freshUser || !freshUser.faction) {
      await interaction.reply({ content: 'Savaşa katılmak için önce `!basla` yazmalısın!', ephemeral: true }).catch(() => {});
      return;
    }

    // Anında deferUpdate ile 3 saniye zaman aşımını engelle
    await interaction.deferUpdate().catch(() => {});
    collector.resetTimer({ time: 120000 });

    try {
      if (interaction.customId === 'boss_refresh') {
        activeBoss = db.prepare('SELECT * FROM world_boss WHERE id = ?').get(activeBoss.id) as any;
        participants = getParticipants();
        userParticipant = participants.find(p => p.user_id === interUserId);
        currentPhase = getPhase(activeBoss.current_hp, activeBoss.max_hp);
        const { embed: refreshedEmbed, rows: refreshedRows } = renderBossEmbed();
        await updateMessage({ embeds: [refreshedEmbed], components: refreshedRows });
        return;
      }

      if (activeBoss.status !== 'active' || activeBoss.current_hp <= 0) {
        await interaction.followUp({ content: `${EMOJIS.tac} Bu boss zaten katledildi veya savaşı bitti! Yeni boss için: \`!boss cagir\``, ephemeral: true }).catch(() => {});
        return;
      }

      // Savunma Hamlesi
      if (interaction.customId === 'boss_defend') {
        const actionNotice = `${EMOJIS.blok} **${interaction.user.username}** siper pozisyonuna geçti! Bir sonraki alan hasarından korunacak.`;
        const { embed: defEmbed, rows: defRows } = renderBossEmbed(actionNotice);
        await updateMessage({ embeds: [defEmbed], components: defRows });
        return;
      }

      // Saldırı veya Yetenek
      const isSkill = interaction.customId === 'boss_skill';
      const isWeaknessAttack = interaction.customId === 'boss_weakness';

      const skills = freshUser.class ? getAvailableSkills(freshUser.class, freshUser.level) : [];
      const topSkill = skills.length > 0 ? skills[skills.length - 1] : null;

      let mult = 1.0;
      let actionTitle = `${EMOJIS.kilic} Ortak Saldırı`;

      if (isSkill && topSkill) {
        mult = topSkill.damageMultiplier;
        actionTitle = `${EMOJIS.nadir} ${topSkill.name}`;
      } else if (isWeaknessAttack) {
        mult = 1.5;
        actionTitle = `${EMOJIS.simsek} Zayıf Nokta Saldırısı (${template.weakness.toUpperCase()})`;
      }

      const isCrit = Math.random() * 100 <= (effectiveCrit + (topSkill?.critChanceBonus || 0));
      const critMult = isCrit ? 1.75 : 1.0;

      const dmg = Math.max(15, Math.floor((effectiveAtk * mult * critMult) - (template.def * 0.4)));

      // Atomik Boss HP Düşürme
      const updatedBoss = db.prepare(`
        UPDATE world_boss 
        SET current_hp = MAX(0, current_hp - ?) 
        WHERE id = ? AND status = 'active'
      `).run(dmg, activeBoss.id);

      if (updatedBoss.changes === 0) {
        await interaction.followUp({ content: 'Savaş sona ermiş!', ephemeral: true }).catch(() => {});
        return;
      }

      // Katılımcı Kaydı (Transaction Korumalı)
      db.prepare(`
        INSERT INTO world_boss_participants (boss_event_id, user_id, damage_dealt, attacks_count)
        VALUES (?, ?, ?, 1)
        ON CONFLICT(boss_event_id, user_id) 
        DO UPDATE SET 
          damage_dealt = damage_dealt + ?,
          attacks_count = attacks_count + 1
      `).run(activeBoss.id, interUserId, dmg, dmg);

      // Oyuncunun Toplam İstatistiklerini Güncelle
      db.prepare(`
        UPDATE users 
        SET boss_damage_dealt = boss_damage_dealt + ?,
            boss_battles_joined = boss_battles_joined + 1
        WHERE id = ?
      `).run(dmg, interUserId);

      // Boss Durumunu Güncelle
      activeBoss = db.prepare('SELECT * FROM world_boss WHERE id = ?').get(activeBoss.id) as any;
      participants = getParticipants();
      userParticipant = participants.find(p => p.user_id === interUserId);
      currentPhase = getPhase(activeBoss.current_hp, activeBoss.max_hp);

      // Yeni Rastgele Telgraf Uyarısı Seç
      activeTelegraph = template.telegraphWarnings[Math.floor(Math.random() * template.telegraphWarnings.length)];
      db.prepare('UPDATE world_boss SET telegraph = ?, phase = ? WHERE id = ?').run(activeTelegraph, currentPhase.phaseNum, activeBoss.id);

      let actionNotice = `${EMOJIS.darbe} **${interaction.user.username}**, ${actionTitle} ile **${dmg}** HASAR vurdu! ${isCrit ? `${EMOJIS.darbe} (KRİTİK!)` : ''}\n` +
        `${EMOJIS.boss} ${activeBoss.boss_name}: *${template.specialAoe}*`;

      // SAVAŞ BİTTİ Mİ? (BOSS KATLEDİLDİ!)
      if (activeBoss.current_hp <= 0) {
        db.prepare("UPDATE world_boss SET status = 'defeated', ended_at = strftime('%s', 'now') WHERE id = ?").run(activeBoss.id);

        // Ödül Dağıtımı: Katılımcılara Sıralamaya Göre Ödül ve Efsanevi Ganimet
        const rewardSummary: string[] = [];

        for (let i = 0; i < participants.length; i++) {
          const p = participants[i];
          const isTop1 = i === 0;
          const isTop2 = i === 1;
          const isTop3 = i === 2;

          const goldReward = isTop1 ? 550 : (isTop2 ? 400 : (isTop3 ? 300 : 180));
          const xpReward = isTop1 ? 450 : (isTop2 ? 320 : (isTop3 ? 240 : 150));
          const aetherReward = isTop1 ? 4 : (isTop2 ? 3 : (isTop3 ? 2 : 1));

          // Eşya Düşürme: İlk 3 oyuncuya garantili yüksek nadirlikte ganimet
          let dropItem = null;
          if (isTop1) {
            // Şampiyon Boss'un Özel Efsanevi Eşyasını alır!
            const exclusive = LOOT_POOL.find(l => l.name === template.exclusiveDropName);
            dropItem = exclusive || rollDropLoot(true, 30);
          } else if (isTop2 || isTop3) {
            dropItem = rollDropLoot(true, 15);
          } else if (Math.random() < 0.40) {
            dropItem = rollDropLoot(true, 0);
          }

          if (dropItem) {
            const itemType = (dropItem.type === 'yay' || dropItem.type === 'asa') ? 'silah' : dropItem.type;
            db.prepare(`
              INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, set_id, passive_effect, icon, description)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
            `).run(
              p.user_id, 
              dropItem.name, 
              itemType, 
              dropItem.rarity, 
              dropItem.atkBonus, 
              dropItem.defBonus, 
              dropItem.hpBonus, 
              dropItem.critBonus,
              dropItem.setId || null,
              dropItem.passiveEffect || null,
              dropItem.icon || null,
              dropItem.description || ''
            );
          }

          db.prepare(`
            UPDATE users 
            SET gold = gold + ?, xp = xp + ?, aether = aether + ?,
                world_bosses_killed = world_bosses_killed + 1
            WHERE id = ?
          `).run(goldReward, xpReward, aetherReward, p.user_id);

          incrementQuestProgress(p.user_id, 'clear_dungeon', 1);
          checkAchievements(p.user_id);

          if (i < 3) {
            rewardSummary.push(`• **${p.username}** (#${i + 1}) ➔ \`+${goldReward}\` Altın, \`+${xpReward}\` XP, \`+${aetherReward}\` Aether ${dropItem ? `${EMOJIS.odul} [**${dropItem.name}**]` : ''}`);
          }
        }

        const victoryEmbed = new EmbedBuilder()
          .setColor('#ffd700')
          .setTitle(`${EMOJIS.tac} DÜNYA BOSSU KATLEDİLDİ: ${activeBoss.boss_name.toUpperCase()} YERLE BİR OLDU!`)
          .setDescription(
            `Vaelkrag'ın cesur savaşçıları omuz omuza vererek kadim dehşeti yerle bir etti!\n\n` +
            `${EMOJIS.zafer} **ŞAMPİYON KATILIMCILAR (TOP 3):**\n${rewardSummary.join('\n')}\n\n` +
            `${EMOJIS.odul} Katılan tüm savaşçıların çantasına ganimetleri, altınları ve Aether kristalleri aktarıldı!\n` +
            `Profil: \`!profil\` | Çantan: \`!envanter\` | Yeni Boss Çağır: \`!boss cagir\``
          )
          .setFooter({ text: 'Yukiora MMO • Zafer Bütün Sunucunun!' });

        await updateMessage({ embeds: [victoryEmbed], components: [] });
        collector.stop();
        return;
      }

      const { embed: nextEmbed, rows: nextRows } = renderBossEmbed(actionNotice);
      await updateMessage({
        embeds: [nextEmbed],
        components: nextRows
      });
    } catch (err: any) {
      console.error('Boss dövüş hatası:', err);
    }
  });

  collector.on('end', async (_, reason) => {
    if (reason === 'time') {
      try {
        await bossMsg.edit({ components: [] }).catch(() => {});
      } catch (_) {}
    }
  });
}
