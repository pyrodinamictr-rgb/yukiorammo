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
  'vael_darbe',
  'vael_kacis',
  'vael_blok',
  'vael_iksir_ic',
  'vael_yaralama',
  'vael_alev_patlama',
  'vael_simsek',
  'vael_akrep',
  'vael_kemik',
  'vael_karanlik_lanet',
  'vael_gulyabani',
  'vael_balyoz',
  'vael_titanyurek',
  'vael_gunluk',
  'vael_odul',
  'vael_nadir',
  'vael_canavar',
  'vael_ofke',
  'vael_girdap',
  'vael_infaz',
  'vael_buz',
  'vael_ag'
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
  console.log(`Mevcut sunucu emoji sayısı: ${existingGuildEmojis.size} / 50`);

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
      console.log(`📤 Yükleniyor: ${iconName}...`);
      const created = await guild.emojis.create({
        attachment: filePath,
        name: iconName,
        reason: 'Yukiora MMO Custom Combat Emoji'
      });
      const emojiStr = `<:${created.name}:${created.id}>`;
      console.log(`🎉 Başarıyla yüklendi: ${iconName} -> ${emojiStr}`);
      updatedEmojisMap[cleanKey] = emojiStr;
      // Rate limit koruması
      await new Promise(r => setTimeout(r, 600));
    } catch (err: any) {
      console.error(`❌ Yükleme hatası (${iconName}):`, err.message);
    }
  }

  // emojis.ts dosyasını güncelle
  const emojisFilePath = path.join(__dirname, 'emojis.ts');
  const emojisFileContent = `import { Client } from 'discord.js';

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

    const targetGuild = client.guilds.cache.get('1569291542953332746') || client.guilds.cache.first();
    if (targetGuild) {
      const guildEmojis = await targetGuild.emojis.fetch();
      guildEmojis.forEach((e) => {
        if (e.name) {
          const cleanKey = e.name.replace('vael_', '');
          EMOJIS[cleanKey] = \`<:\${e.name}:\${e.id}>\`;
        }
      });
    }
    console.log(\`✅ Toplam aktif emoji kütüphanesi: \${Object.keys(EMOJIS).length} emoji senkronize edildi!\`);
  } catch (err) {
    console.error('Emoji senkronizasyon hatası:', err);
  }
}
`;

  fs.writeFileSync(emojisFilePath, emojisFileContent, 'utf-8');
  console.log(`✅ ${emojisFilePath} başarıyla güncellendi! Toplam ${Object.keys(updatedEmojisMap).length} emoji kaydedildi.`);
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
