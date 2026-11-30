import { pregenerateAllBanners } from './bannerService';

async function main() {
  await pregenerateAllBanners();
  console.log('🎉 ALL BANNERS PREGENERATED SUCCESSFULLY!');
  process.exit(0);
}

main().catch(err => {
  console.error('Banners generation failed:', err);
  process.exit(1);
});
