import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');

const NEW_ICONS = [
  'vael_zindan',
  'vael_boss',
  'vael_gorev',
  'vael_basarim',
  'vael_demirci',
  'vael_dinlen',
  'vael_kurt',
  'vael_hortlak',
  'vael_market',
  'vael_envanter',
  'vael_duello',
  'vael_zafer',
  'vael_seviye'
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

  for (const iconName of NEW_ICONS) {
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
      await new Promise((r) => setTimeout(r, 700));
    } catch (upErr: any) {
      console.error(`❌ Yükleme hatası (${iconName}):`, upErr.message);
    }
  }

  console.log('🎉 TÜM SİSTEM EMOJİLERİ SENKRONİZE EDİLDİ!');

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

  const emojisTsPath = path.join(__dirname, 'emojis.ts');
  fs.writeFileSync(emojisTsPath, emojisTsContent);
  console.log('📝 src/utils/emojis.ts güncellendi!');

  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN).catch((err) => {
  console.error('Giriş hatası:', err);
  process.exit(1);
});
