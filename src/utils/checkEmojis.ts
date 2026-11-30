import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
dotenv.config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildEmojisAndStickers] });

client.on('ready', async () => {
  console.log('BOT LOGGED IN AS:', client.user?.tag);
  if (client.application) {
    const appEmojis = await client.application.emojis.fetch();
    console.log('=== APPLICATION EMOJIS (COUNT: ' + appEmojis.size + ') ===');
    for (const [id, e] of appEmojis) {
      console.log(`APP: ${e.name} | ID: ${id} | URL: ${e.url}`);
    }
  }
  for (const guild of client.guilds.cache.values()) {
    console.log(`=== GUILD: ${guild.name} (${guild.id}) ===`);
    try {
      const guildEmojis = await guild.emojis.fetch();
      console.log(`GUILD EMOJIS COUNT: ${guildEmojis.size}`);
      for (const [id, e] of guildEmojis) {
        console.log(`GUILD EMOJI: ${e.name} | ID: ${id} | URL: ${e.url}`);
      }
    } catch (gErr: any) {
      console.log('Guild emoji fetch error:', gErr.message);
    }
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN).catch(err => {
  console.error('Login error:', err);
  process.exit(1);
});
