import { execSync } from 'child_process';
import path from 'path';

console.log(`
================================================================================
🛡️ YUKIORA MMO — SENIOR QA AUDITOR SUITE
Tüm Birim, Entegrasyon, Güvenlik, Performans ve UI Testleri Çalıştırılıyor...
================================================================================
`);

const tests = [
  { name: '1. Birim (Unit) Testleri', file: 'unit.test.ts' },
  { name: '2. Entegrasyon (Integration) Testleri', file: 'integration.test.ts' },
  { name: '3. Güvenlik & Concurrency Testleri', file: 'security_concurrency.test.ts' },
  { name: '4. Profil Kartı Canvas Testi', file: 'profile_card.test.ts' }
];

let totalPassedSuites = 0;

for (const t of tests) {
  console.log(`\n▶️  ÇALIŞTIRILIYOR: ${t.name} (${t.file})...`);
  try {
    const output = execSync(`npx tsx tests/${t.file}`, {
      cwd: path.join(__dirname, '..'),
      encoding: 'utf-8'
    });
    console.log(output);
    totalPassedSuites++;
  } catch (err: any) {
    console.error(`❌ ${t.name} BAŞARISIZ OLDU!`);
    if (err.stdout) console.log(err.stdout);
    if (err.stderr) console.error(err.stderr);
    process.exit(1);
  }
}

console.log(`
================================================================================
🏆 TÜM QA DENETİM TESTLERİ %100 BAŞARIYLA GEÇTİ! (${totalPassedSuites}/${tests.length} Test Paketi)
================================================================================
`);
