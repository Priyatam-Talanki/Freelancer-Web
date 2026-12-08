import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { DB_PATH, hashPassword, readDb, writeDb } from './db.mjs';

async function main() {
  const rl = readline.createInterface({ input, output });

  try {
    console.log('\n=== Orion Local Admin Setup (server/db.json) ===\n');

    const rawEmail = await rl.question('Admin Email: ');
    const email = rawEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      console.error('Error: Please enter a valid email address.');
      process.exitCode = 1;
      return;
    }

    const nameInput = await rl.question('Admin Display Name [Orion Admin]: ');
    const name = nameInput.trim() || 'Orion Admin';

    const password = await rl.question('Admin Password (min 8 characters): ');
    if (password.length < 8) {
      console.error('Error: Password must be at least 8 characters long.');
      process.exitCode = 1;
      return;
    }

    const db = readDb();
    const passwordHash = hashPassword(password);
    const now = new Date().toISOString();

    const existingIdx = db.admins.findIndex((a) => a.email === email);
    if (existingIdx >= 0) {
      db.admins[existingIdx] = {
        ...db.admins[existingIdx],
        name,
        passwordHash,
        updatedAt: now,
      };
      console.log(`\nUpdated existing admin account: ${email}`);
    } else {
      db.admins.push({
        id: `admin_${Date.now()}`,
        name,
        email,
        role: 'admin',
        passwordHash,
        createdAt: now,
      });
      console.log(`\nCreated new admin account: ${email}`);
    }

    writeDb(db);
    console.log(`Saved securely (scrypt hashed) to: ${DB_PATH}`);
    console.log('\nNext steps:');
    console.log('  1. Start local backend DB server:  npm run server');
    console.log('  2. Start frontend dev server:      npm run dev');
    console.log('  3. Open http://localhost:3000/login and select the Admin tab.\n');
  } finally {
    rl.close();
  }
}

main();
