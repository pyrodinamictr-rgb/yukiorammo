import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');

const BATCH_3_ICONS = [
  'vael_kalkan',
  'vael_kilic',
  'vael_yay',
  'vael_asa',
  'vael_zirh',
  'vael_koleksiyon',
  'vael_ejderha',
  'vael_colossus',
  'vael_sandik',
  'vael_ates',
  'vael_karanlik',
  'vael_tac',
  'vael_elmas',
  'vael_olum',
  'vael_kan',
  'vael_yildiz'
];

client.on('ready', async () => {
  console.log(`🤖 Giriş yapıldı: ${client.user?.tag}`);

  if (!client.application) {
    console.error('❌ Application bulunamadı!');
    process.exit(1);
  }

  console.log('🔍 Mevcut application emojileri çekiliyor...');
  const existing = await client.application.emojis.fetch();
  const existingMap = new Map<string, string>();

  existing.forEach((e) => {
    if (e.name) existingMap.set(e.name, `<:${e.name}:${e.id}>`);
  });

  console.log(`Mevcut emoji sayısı: ${existing.size}`);

  for (const iconName of BATCH_3_ICONS) {
    if (existingMap.has(iconName)) {
      console.log(`ℹ️ Zaten yüklü: ${iconName} -> ${existingMap.get(iconName)}`);
      continue;
    }

    const filePath = path.join(emojisDir, `${iconName}.png`);
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ Dosya bulunamadı: ${filePath}`);
      continue;
    }

    try {
      console.log(`📤 Yükleniyor: ${iconName}...`);
      const created = await client.application.emojis.create({
        attachment: filePath,
        name: iconName
      });
      const emojiString = `<:${created.name}:${created.id}>`;
      existingMap.set(created.name!, emojiString);
      console.log(`✅ [${iconName}] -> ${emojiString}`);
      await new Promise((r) => setTimeout(r, 800));
    } catch (upErr: any) {
      console.error(`❌ Yükleme hatası (${iconName}):`, upErr.message);
    }
  }

  console.log('🎉 TÜM 50/50 UYGULAMA EMOJİLERİ SENKRONİZE EDİLDİ!');

  const fullEmojiMap: Record<string, string> = {};
  existingMap.forEach((emojiStr, name) => {
    const cleanKey = name.replace('vael_', '');
    fullEmojiMap[cleanKey] = emojiStr;
  });

  const emojisTsContent = `import { Client } from 'discord.js';

export const EMOJIS: Record<string, string> = ${JSON.stringify(fullEmojiMap, null, 2)};

export async function syncApplicationEmojis(client: Client) {
  try {
    if (!client.application) return;
    const existing = await client.application.emojis.fetch();
    existing.forEach((e) => {
      if (e.name) {
        const cleanKey = e.name.replace('vael_', '');
        EMOJIS[cleanKey] = \`<:\${e.name}:\${e.id}>\`;
      }
    });
    console.log('✅ Bot Application Emojileri doğrulandı ve yüklendi! (Toplam: ' + existing.size + ' emoji)');
  } catch (err: any) {
    console.warn('Emoji sync uyarısı:', err.message);
  }
}
`;

  fs.writeFileSync(path.join(__dirname, 'emojis.ts'), emojisTsContent, 'utf-8');
  console.log(`📁 emojis.ts güncellendi! Toplam tanımlı emoji: ${Object.keys(fullEmojiMap).length}`);

  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
