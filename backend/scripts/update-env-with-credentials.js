/**
 * Update .env file with manually created credential IDs
 * 
 * This adds your n8n credential IDs to the .env file
 * so the backend uses them instead of trying to create new ones
 * 
 * Usage: node scripts/update-env-with-credentials.js
 */

const fs = require('fs');
const path = require('path');

// Your manually created credential IDs
const credentials = {
  N8N_MONGODB_CREDENTIAL_ID: 'gt1ycbDaZZ1jOrMU',
  N8N_AZURE_OPENAI_CREDENTIAL_ID: 'OHXuKPP7PfM1Ae4g',
  N8N_GMAIL_CREDENTIAL_ID: 'HiVCZ7G7uGjyZ6oI',
};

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

function updateEnvFile() {
  console.log('\n' + '='.repeat(70));
  console.log('  Updating .env with Credential IDs');
  console.log('='.repeat(70) + '\n');

  try {
    const envPath = path.join(__dirname, '..', '.env');
    
    // Check if .env exists
    if (!fs.existsSync(envPath)) {
      log.error('.env file not found!');
      console.log('\nCreating .env file from setup-env.js...\n');
      
      // Run setup-env.js first
      require('../setup-env.js');
      
      if (!fs.existsSync(envPath)) {
        log.error('Failed to create .env file');
        process.exit(1);
      }
    }

    // Read current .env content
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    log.info('Current .env file found');
    
    // Check if credentials section exists
    let hasCredentialsSection = envContent.includes('# Manual n8n Credentials');
    
    // Update or add each credential
    let updated = false;
    
    Object.entries(credentials).forEach(([key, value]) => {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      
      if (regex.test(envContent)) {
        // Update existing
        envContent = envContent.replace(regex, `${key}=${value}`);
        log.warn(`Updated: ${key}`);
        updated = true;
      } else {
        // Add new
        if (!hasCredentialsSection) {
          envContent += '\n# Manual n8n Credentials\n';
          hasCredentialsSection = true;
        }
        envContent += `${key}=${value}\n`;
        log.success(`Added: ${key}`);
        updated = true;
      }
    });

    if (updated) {
      // Write back to .env
      fs.writeFileSync(envPath, envContent);
      log.success('.env file updated successfully!');
    } else {
      log.info('All credentials already in .env (no changes needed)');
    }

    // Show what's in the .env now
    console.log('\n' + '─'.repeat(70));
    console.log('\n📋 Credential IDs in .env:\n');
    
    Object.entries(credentials).forEach(([key, value]) => {
      console.log(`   ${key}=${value}`);
    });

    console.log('\n' + '═'.repeat(70));
    log.success('Configuration Complete!');
    console.log('═'.repeat(70));

    console.log('\n🎯 Next Steps:\n');
    console.log('1. Restart your backend server:');
    console.log('   • Stop current backend (Ctrl+C)');
    console.log('   • Run: npm run dev\n');
    console.log('2. Test the workflow creation:');
    console.log('   • Go to: http://localhost:3000/gmail-config');
    console.log('   • Click "Start Automation"\n');
    console.log('3. The backend will now use your existing credentials!');
    console.log('   • No more "credential type not found" errors');
    console.log('   • Workflows will use your manually created credentials\n');

  } catch (error) {
    log.error(`Error updating .env: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

// Run the script
updateEnvFile();

