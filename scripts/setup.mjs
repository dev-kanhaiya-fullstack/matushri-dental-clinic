import { randomBytes, scryptSync } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const password = randomBytes(18).toString('base64url');
const salt = randomBytes(16).toString('hex');
const hash = scryptSync(password, salt, 64).toString('hex');
try {
  writeFileSync(new URL('../.env', import.meta.url), [
    'PORT=3000',
    'SITE_URL=http://localhost:3000',
    'ADMIN_USERNAME=clinic-admin',
    `ADMIN_PASSWORD_HASH=${salt}:${hash}`,
    `DATA_KEY=${randomBytes(32).toString('hex')}`,
    '# Optional, clinic-verified numbers in international format, e.g. +91 followed by the local number.',
    '# ASHIYANA_PHONE=',
    '# ASHIYANA_WHATSAPP=',
    '# ASHIYANA_HOURS=',
    '# ALAMBAGH_PHONE=',
    '# ALAMBAGH_WHATSAPP=',
    '# ALAMBAGH_HOURS=',
    ''
  ].join('\n'), { flag: 'wx', mode: 0o600 });
  console.log(`Local setup complete. Save these credentials privately.\nUsername: clinic-admin\nPassword: ${password}\nRun npm start, then open http://localhost:3000/admin.`);
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.error('An existing .env was left in place. See README.md for resetting the staff password.');
  process.exitCode = 1;
}
