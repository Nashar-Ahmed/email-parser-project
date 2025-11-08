/**
 * Check what the RUNNING backend sees
 * This makes an API call to check environment variables
 */

require('dotenv').config();
const axios = require('axios');

const BACKEND_URL = 'http://localhost:3001';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  blue: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
};

async function checkBackend() {
  console.log('\n' + '='.repeat(70));
  console.log('  Checking What Backend Can See');
  console.log('='.repeat(70) + '\n');

  try {
    // Check if backend is running
    log.info('Checking if backend is running...');
    const response = await axios.get(`${BACKEND_URL}/health`, { timeout: 3000 });
    log.success('Backend is running');
    console.log(`   Environment: ${response.data.environment || 'unknown'}\n`);

    // Show what THIS script sees
    console.log('📋 Environment variables this script sees:\n');
    console.log(`   N8N_GMAIL_CREDENTIAL_ID = ${process.env.N8N_GMAIL_CREDENTIAL_ID || 'NOT SET'}`);
    console.log(`   N8N_MONGODB_CREDENTIAL_ID = ${process.env.N8N_MONGODB_CREDENTIAL_ID || 'NOT SET'}`);
    console.log(`   N8N_AZURE_OPENAI_CREDENTIAL_ID = ${process.env.N8N_AZURE_OPENAI_CREDENTIAL_ID || 'NOT SET'}\n`);

    if (!process.env.N8N_GMAIL_CREDENTIAL_ID) {
      log.error('Credentials NOT in .env file!');
      console.log('\n🔧 Fix: Run this command:');
      console.log('   node scripts/update-env-with-credentials.js\n');
    } else {
      log.success('Credentials are in .env file');
      console.log('\n⚠️  But the BACKEND might not have loaded them yet!\n');
      console.log('🔄 To fix, you MUST restart the backend:\n');
      console.log('1. Find the terminal running your backend');
      console.log('2. Press Ctrl+C to stop it');
      console.log('3. Run: npm run dev');
      console.log('4. Look for "✓ Using manual Gmail credential" in the logs\n');
    }

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      log.error('Backend is NOT running!');
      console.log('\n🔧 Start the backend:');
      console.log('   cd backend');
      console.log('   npm run dev\n');
    } else {
      log.error(`Error: ${error.message}`);
    }
  }

  console.log('='.repeat(70));
  console.log('\n💡 How to verify backend is using credentials:\n');
  console.log('1. Look at your backend terminal (where npm run dev is running)');
  console.log('2. You should see these lines when it starts:');
  console.log('   ✓ Using manual Gmail credential from .env: HiVCZ7G7uGjyZ6oI');
  console.log('   ✓ Using manual MongoDB credential from .env: gt1ycbDaZZ1jOrMU');
  console.log('\n3. If you DON\'T see those lines, the backend needs to be restarted\n');
}

checkBackend();


