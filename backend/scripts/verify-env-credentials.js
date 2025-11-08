/**
 * Verify that credential IDs are loaded in environment
 * 
 * Usage: node scripts/verify-env-credentials.js
 */

require('dotenv').config();

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
};

console.log('\n' + '='.repeat(70));
console.log('  Verifying Environment Variables');
console.log('='.repeat(70) + '\n');

const requiredCredentials = {
  'N8N_GMAIL_CREDENTIAL_ID': 'HiVCZ7G7uGjyZ6oI',
  'N8N_MONGODB_CREDENTIAL_ID': 'gt1ycbDaZZ1jOrMU',
  'N8N_AZURE_OPENAI_CREDENTIAL_ID': 'OHXuKPP7PfM1Ae4g',
};

let allGood = true;

console.log('📋 Checking credential IDs in environment:\n');

Object.entries(requiredCredentials).forEach(([key, expectedValue]) => {
  const actualValue = process.env[key];
  
  if (!actualValue) {
    log.error(`${key}: NOT SET`);
    console.log(`   Expected: ${expectedValue}`);
    console.log(`   Actual: undefined\n`);
    allGood = false;
  } else if (actualValue === expectedValue) {
    log.success(`${key}: ${actualValue}`);
  } else {
    log.warn(`${key}: ${actualValue}`);
    console.log(`   Expected: ${expectedValue}\n`);
  }
});

console.log('\n' + '='.repeat(70));

if (allGood) {
  log.success('All credential IDs are loaded correctly!');
  console.log('='.repeat(70) + '\n');
  console.log('✅ Your .env is configured correctly');
  console.log('✅ Backend should use your existing credentials\n');
  console.log('If you\'re still getting errors:');
  console.log('1. Make sure you RESTARTED the backend after updating .env');
  console.log('2. Stop backend (Ctrl+C) and run: npm run dev\n');
} else {
  log.error('Some credential IDs are missing or incorrect!');
  console.log('='.repeat(70) + '\n');
  console.log('🔧 To fix this, run:');
  console.log('   node scripts/update-env-with-credentials.js\n');
  console.log('Then RESTART your backend:');
  console.log('   1. Stop backend (Ctrl+C)');
  console.log('   2. Run: npm run dev\n');
}

