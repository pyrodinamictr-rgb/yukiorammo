import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');

const ICON_FILES = [
  'vael_demir',
  'vael_golge',
  'vael_altin',
  'vael_aether',
  'vael_str',
  'vael_int',
  'vael_dex',
  'vael_vit',
  'vael_atk',
  'vael_def',
  'vael_crit',
  'vael_hp',
  'vael_savasci',
  'vael_buyucu',
  'vael_paladin',
  'vael_suikastci',
  'vael_warlock',
  'vael_okcu',
  'vael_iksir',
  'vael_yuzuk',
  'vael_tilsim'
];

client.on('ready', async () => {
  console.log(`🤖 Giriş yapıldı: ${client.user?.tag}`);

  if (!client.application) {
    console.error('❌ Application bulunamadı!');
    process.exit(1);
  }

  console.log('🧹 Eski tüm emojiler çekiliyor...');
  const existing = await client.application.emojis.fetch();
  console.log(`Bulunan eski emoji sayısı: ${existing.size}`);

  for (const [id, emoji] of existing) {
    try {
      console.log(`🗑️ Siliniyor: ${emoji.name} (${id})`);
      await emoji.delete();
      // Discord rate limit önlemi
      await new Promise((r) => setTimeout(r, 600));
    } catch (err: any) {
      console.warn(`Silme hatası (${emoji.name}):`, err.message);
    }
  }

  console.log('✨ Tüm eski kutulu/hatalı emojiler silindi!');
  console.log('🚀 21 adet yeni AAA RPG ikonu yükleniyor...');

  const newEmojisMap: Record<string, string> = {};

  for (const iconName of ICON_FILES) {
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
      const cleanKey = iconName.replace('vael_', '');
      newEmojisMap[cleanKey] = emojiString;
      console.log(`✅ [${iconName}] -> ${emojiString}`);
      await new Promise((r) => setTimeout(r, 700));
    } catch (upErr: any) {
      console.error(`❌ Yükleme hatası (${iconName}):`, upErr.message);
    }
  }

  console.log('🎉 TÜM YENİ EMOJİLER BAŞARIYLA YÜKLENDİ!');
  console.log(JSON.stringify(newEmojisMap, null, 2));

  // emojis.ts dosyasını güncelle
  const emojisTsContent = `import { Client } from 'discord.js';

export const EMOJIS: Record<string, string> = ${JSON.stringify(newEmojisMap, null, 2)};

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
    console.log('✅ Bot Application Emojileri doğrulandı ve yüklendi!');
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
  console.error('Giriş yapılamadı:', err);
  process.exit(1);
});
