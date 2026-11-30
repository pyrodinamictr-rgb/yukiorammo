import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');

const REMAINING_TO_REPLACE = [
  'vael_demir',
  'vael_golge',
  'vael_altin',
  'vael_aether',
  'vael_dex',
  'vael_crit',
  'vael_hp',
  'vael_savasci',
  'vael_buyucu',
  'vael_paladin',
  'vael_suikastci',
  'vael_warlock',
  'vael_okcu'
];

client.on('clientReady', async () => {
  console.log('🔄 Kalan kare/tofu emojiler siliniyor ve temiz çizimler yükleniyor...');

  try {
    const existing = await client.application!.emojis.fetch();

    for (const [id, emoji] of existing) {
      if (emoji.name && REMAINING_TO_REPLACE.includes(emoji.name)) {
        console.log(`🗑️ Siliniyor: ${emoji.name} (${id})...`);
        await emoji.delete();
      }
    }

    console.log('📤 Yeni temiz RPG ikonları yükleniyor...');
    for (const name of REMAINING_TO_REPLACE) {
      const filePath = path.join(emojisDir, `${name}.png`);
      if (fs.existsSync(filePath)) {
        console.log(`✨ Yükleniyor: ${name}...`);
        const created = await client.application!.emojis.create({
          attachment: filePath,
          name: name
        });
        console.log(`✅ Yüklendi: ${created.name} -> <:${created.name}:${created.id}>`);
      }
    }

    console.log('🎉 TÜM KARELER TEMİZLENDİ VE HEPSİ GERÇEK İKONLAR OLDU!');
    process.exit(0);
  } catch (err) {
    console.error('Hata:', err);
    process.exit(1);
  }
});

client.login(process.env.DISCORD_TOKEN);
