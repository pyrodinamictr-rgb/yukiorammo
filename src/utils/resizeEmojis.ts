import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const emojisDir = path.join(__dirname, '..', '..', 'assets', 'emojis');

async function resizeImage(fileName: string) {
  const filePath = path.join(emojisDir, fileName);
  if (!fs.existsSync(filePath)) return;

  try {
    const img = await loadImage(filePath);
    const canvas = createCanvas(128, 128);
    const ctx = canvas.getContext('2d');

    // 128x128'e pürüzsüz ölçekle
    ctx.drawImage(img, 0, 0, 128, 128);
    const buf = canvas.toBuffer('image/png');
    fs.writeFileSync(filePath, buf);
    console.log(`✨ Optimize edildi: ${fileName} (${Math.round(buf.length / 1024)} KB)`);
  } catch (err) {
    console.error(`Hata (${fileName}):`, err);
  }
}

async function run() {
  const files = fs.readdirSync(emojisDir).filter(f => f.endsWith('.png'));
  for (const f of files) {
    await resizeImage(f);
  }
}

run();
