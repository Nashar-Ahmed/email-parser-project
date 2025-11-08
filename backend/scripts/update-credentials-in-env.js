/**
 * Update n8n credential IDs in .env file
 * 
 * Usage: node scripts/update-credentials-in-env.js
 */

const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  blue: '\x1b[36m',
  yellow: '\x1b[33m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
};

// New credential IDs
const NEW_CREDENTIALS = {
  N8N_MONGODB_CREDENTIAL_ID: 'T72A7tOVv5zpLPUh',
  N8N_GMAIL_CREDENTIAL_ID: 'NuMaJSidMlSFq64n',
};

function updateEnvFile() {
  console.log('\n' + '='.repeat(70));
  console.log('  Update n8n Credentials in .env');
  console.log('='.repeat(70) + '\n');

  const envPath = path.join(__dirname, '..', '.env');

  try {
    // Check if .env exists
    if (!fs.existsSync(envPath)) {
      log.error('.env file not found!');
      log.info(`Expected path: ${envPath}`);
      process.exit(1);
    }

    // Read .env file
    log.info('Reading .env file...');
    let envContent = fs.readFileSync(envPath, 'utf8');
    const originalContent = envContent;

    log.info('Updating credential IDs...');
    console.log();

    // Update each credential
    Object.entries(NEW_CREDENTIALS).forEach(([key, value]) => {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      
      if (regex.test(envContent)) {
        // Replace existing value
        const oldMatch = envContent.match(regex);
        envContent = envContent.replace(regex, `${key}=${value}`);
        log.success(`Updated ${key}`);
        log.info(`  Old: ${oldMatch[0]}`);
        log.info(`  New: ${key}=${value}`);
      } else {
        // Add new line
        envContent += `\n${key}=${value}`;
        log.success(`Added ${key}=${value}`);
      }
      console.log();
    });

    // Write updated content
    if (envContent !== originalContent) {
      log.info('Writing updated .env file...');
      fs.writeFileSync(envPath, envContent, 'utf8');
      log.success('.env file updated successfully!');
    } else {
      log.info('No changes needed - credentials already up to date');
    }

    console.log();
    console.log('='.repeat(70));
    log.success('Complete!');
    console.log('='.repeat(70) + '\n');

    console.log('New Credential IDs:');
    console.log(`  MongoDB: ${NEW_CREDENTIALS.N8N_MONGODB_CREDENTIAL_ID}`);
    console.log(`  Gmail:   ${NEW_CREDENTIALS.N8N_GMAIL_CREDENTIAL_ID}`);
    console.log();

    log.warn('⚠️  Important: Please restart your backend server!');
    console.log('  Press Ctrl+C in backend terminal, then run: npm run dev');
    console.log();

  } catch (error) {
    log.error(`Error: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

// Run
updateEnvFile();





