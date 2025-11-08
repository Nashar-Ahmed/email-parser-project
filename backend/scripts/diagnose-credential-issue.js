/**
 * Complete Diagnostic for Credential Issue
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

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

async function diagnose() {
  console.log('\n' + '='.repeat(70));
  console.log('  🔍 COMPLETE DIAGNOSTIC');
  console.log('='.repeat(70) + '\n');

  // Check 1: .env file exists
  log.info('Step 1: Checking .env file...');
  const envPath = path.join(__dirname, '..', '.env');
  
  if (!fs.existsSync(envPath)) {
    log.error('.env file does NOT exist!');
    console.log('\n🔧 Fix: Run: node scripts/update-env-with-credentials.js\n');
    return;
  }
  log.success('.env file exists');

  // Check 2: Read .env file content
  log.info('Step 2: Reading .env file content...');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  const credentials = {
    'N8N_GMAIL_CREDENTIAL_ID': 'HiVCZ7G7uGjyZ6oI',
    'N8N_MONGODB_CREDENTIAL_ID': 'gt1ycbDaZZ1jOrMU',
    'N8N_AZURE_OPENAI_CREDENTIAL_ID': 'OHXuKPP7PfM1Ae4g',
  };

  let missingInFile = [];
  Object.entries(credentials).forEach(([key, expectedValue]) => {
    if (envContent.includes(`${key}=${expectedValue}`)) {
      log.success(`${key} is in .env file`);
    } else {
      log.error(`${key} is NOT in .env file`);
      missingInFile.push(key);
    }
  });

  if (missingInFile.length > 0) {
    console.log('\n🔧 Fix: Run: node scripts/update-env-with-credentials.js\n');
    return;
  }

  // Check 3: Environment variables loaded
  log.info('\nStep 3: Checking if environment variables are loaded...');
  let missingInEnv = [];
  Object.entries(credentials).forEach(([key, expectedValue]) => {
    if (process.env[key] === expectedValue) {
      log.success(`${key} is loaded`);
    } else {
      log.error(`${key} is NOT loaded (value: ${process.env[key] || 'undefined'})`);
      missingInEnv.push(key);
    }
  });

  // Check 4: Find running backend
  log.info('\nStep 4: Looking for running backend...');
  const portsToCheck = [3001, 5000, 3000];
  let backendFound = false;
  let backendPort = null;

  for (const port of portsToCheck) {
    try {
      const response = await axios.get(`http://localhost:${port}/health`, { timeout: 2000 });
      log.success(`Backend found on port ${port}`);
      backendFound = true;
      backendPort = port;
      break;
    } catch (error) {
      // Port not responding
    }
  }

  if (!backendFound) {
    log.error('Backend is NOT running on any common port!');
    console.log('\n🔧 Fix: Start the backend:');
    console.log('   cd backend');
    console.log('   npm run dev\n');
    return;
  }

  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('  📊 DIAGNOSIS SUMMARY');
  console.log('='.repeat(70) + '\n');

  if (missingInFile.length === 0 && missingInEnv.length === 0 && backendFound) {
    log.success('All credentials are in .env file');
    log.success('All credentials are loaded in environment');
    log.success(`Backend is running on port ${backendPort}`);
    
    console.log('\n⚠️  BUT you\'re still getting errors!\n');
    console.log('This means the BACKEND process hasn\'t loaded the new .env values.\n');
    console.log('🔄 SOLUTION: You MUST restart the backend:\n');
    console.log('1. Go to the terminal where "npm run dev" is running');
    console.log('2. Press Ctrl+C to stop it');
    console.log('3. Run: npm run dev');
    console.log('4. Watch for this line in startup logs:');
    console.log('   "✓ Using manual Gmail credential from .env: HiVCZ7G7uGjyZ6oI"');
    console.log('\n5. If you DON\'T see that line, the backend is STILL not reading .env\n');
    
    console.log('📋 To manually verify, check your backend terminal for:');
    console.log('   - "✓ Using manual Gmail credential" ← Should see this');
    console.log('   - "Creating new Gmail credential" ← Should NOT see this\n');
  } else {
    if (missingInFile.length > 0) {
      log.error('Credentials missing from .env file');
      console.log('\n🔧 Fix: node scripts/update-env-with-credentials.js\n');
    }
    if (missingInEnv.length > 0 && missingInFile.length === 0) {
      log.error('Credentials in file but not loaded');
      console.log('\n🔧 Fix: Restart this script or the backend\n');
    }
    if (!backendFound) {
      log.error('Backend not running');
      console.log('\n🔧 Fix: npm run dev\n');
    }
  }

  console.log('='.repeat(70) + '\n');
}

diagnose().catch(error => {
  console.error('Error:', error.message);
});


