import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { EMOJIS } from './emojis';

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildEmojisAndStickers]
});

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');

const NEW_ICONS = [
  'vael_yenile',
  'vael_zaaf',
  'vael_materyal',
  'vael_harita',
  'vael_onay',
  'vael_reddet',
  'vael_miniboss',
  'vael_raid',
  'vael_sepet',
  'vael_kusan',
  'vael_hurda',
  'vael_pasif',
  'vael_set',
  'vael_madalya',
  'vael_parsomen'
];

client.on('ready', async () => {
  console.log(`🤖 Giriş yapıldı: ${client.user?.tag}`);

  const guild = client.guilds.cache.get('1569291542953332746') || client.guilds.cache.first();
  if (!guild) {
    console.error('❌ Hedef sunucu bulunamadı!');
    process.exit(1);
  }

  console.log(`🏰 Sunucuya bağlanıldı: ${guild.name} (${guild.id})`);
  const existingGuildEmojis = await guild.emojis.fetch();
  console.log(`Mevcut sunucu emoji sayısı: ${existingGuildEmojis.size}`);

  const existingMap = new Map<string, string>();
  existingGuildEmojis.forEach(e => {
    if (e.name) existingMap.set(e.name, `<:${e.name}:${e.id}>`);
  });

  const updatedEmojisMap: Record<string, string> = { ...EMOJIS };

  for (const iconName of NEW_ICONS) {
    const cleanKey = iconName.replace('vael_', '');

    if (existingMap.has(iconName)) {
      const emojiStr = existingMap.get(iconName)!;
      console.log(`ℹ️ Zaten yüklü: ${iconName} -> ${emojiStr}`);
      updatedEmojisMap[cleanKey] = emojiStr;
      continue;
    }

    const filePath = path.join(emojisDir, `${iconName}.png`);
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ Dosya bulunamadı: ${filePath}`);
      continue;
    }

    try {
      console.log(`📤 Sunucuya yükleniyor: ${iconName}...`);
      const created = await guild.emojis.create({
        attachment: filePath,
        name: iconName
      });
      const emojiString = `<:${created.name}:${created.id}>`;
      updatedEmojisMap[cleanKey] = emojiString;
      console.log(`✅ [${iconName}] -> ${emojiString}`);
      await new Promise(r => setTimeout(r, 600));
    } catch (err: any) {
      console.error(`❌ Yükleme hatası (${iconName}):`, err.message);
    }
  }

  console.log('\n🎉 TÜM YENİ ÖZEL EMOJİLER BAŞARIYLA YÜKLENDİ VE SENKRONİZE EDİLDİ!');

  // src/utils/emojis.ts dosyasını güncelle
  const emojisTsPath = path.join(__dirname, 'emojis.ts');
  const fileContent = `import { Client } from 'discord.js';

export const EMOJIS: Record<string, string> = ${JSON.stringify(updatedEmojisMap, null, 2)};

export async function syncApplicationEmojis(client: Client) {
  try {
    if (client.application) {
      const appEmojis = await client.application.emojis.fetch();
      appEmojis.forEach((e) => {
        if (e.name) {
          const cleanKey = e.name.replace('vael_', '');
          EMOJIS[cleanKey] = \`<:\${e.name}:\${e.id}>\`;
        }
      });
    }

    const guild = client.guilds.cache.get('1569291542953332746') || client.guilds.cache.first();
    if (guild) {
      const guildEmojis = await guild.emojis.fetch();
      guildEmojis.forEach((e) => {
        if (e.name) {
          const cleanKey = e.name.replace('vael_', '');
          EMOJIS[cleanKey] = \`<:\${e.name}:\${e.id}>\`;
        }
      });
    }
    console.log('✅ Bot Application & Guild Emojileri doğrulandı ve yüklendi! (Toplam: ' + Object.keys(EMOJIS).length + ' emoji)');
  } catch (err: any) {
    console.warn('Emoji sync uyarısı:', err.message);
  }
}
`;

  fs.writeFileSync(emojisTsPath, fileContent, 'utf-8');
  console.log('📁 src/utils/emojis.ts güncellendi!');
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN).catch(err => {
  console.error('Login error:', err);
  process.exit(1);
});
