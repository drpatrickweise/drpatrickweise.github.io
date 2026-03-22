/**
 * Hilfsskript zum Generieren von bcrypt-Passwort-Hashes
 * für die GitHub Actions Secrets.
 *
 * Verwendung:
 *   node scripts/generate-hash.mjs
 *
 * Oder direkt mit Passwort-Argument:
 *   node scripts/generate-hash.mjs MeinGeheimesPasswort
 */

import bcrypt from 'bcryptjs';
import readline from 'readline';

async function generateHash(password) {
  const saltRounds = 12;
  const hash = await bcrypt.hash(password, saltRounds);
  console.log('\n✅ bcrypt Hash generiert (saltRounds=12):');
  console.log('━'.repeat(70));
  console.log(hash);
  console.log('━'.repeat(70));
  console.log('\nDiesen Hash in das GitHub Secret USER1_HASH oder USER2_HASH eintragen.\n');
  return hash;
}

async function main() {
  const argPassword = process.argv[2];

  if (argPassword) {
    await generateHash(argPassword);
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('Passwort eingeben: ', async password => {
    rl.close();
    if (!password || password.trim() === '') {
      console.error('❌ Fehler: Kein Passwort eingegeben.');
      process.exit(1);
    }
    await generateHash(password.trim());
  });
}

main().catch(err => {
  console.error('Fehler:', err);
  process.exit(1);
});
