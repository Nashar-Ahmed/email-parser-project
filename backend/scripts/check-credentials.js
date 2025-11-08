/**
 * Check Credentials in MongoDB
 * 
 * This script shows all credentials stored in MongoDB
 * 
 * Usage: node scripts/check-credentials.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  gray: '\x1b[90m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  detail: (msg) => console.log(`${colors.gray}   ${msg}${colors.reset}`),
};

// N8nCredentials Schema
const N8nCredentialsSchema = new mongoose.Schema({
  credentialId: String,
  credentialName: String,
  credentialType: String,
  description: String,
  metadata: mongoose.Schema.Types.Mixed,
  isActive: Boolean,
  lastUsed: Date,
  usageCount: Number,
}, { timestamps: true });

async function checkCredentials() {
  console.log('\n' + '='.repeat(70));
  console.log('  Credentials Stored in MongoDB');
  console.log('='.repeat(70) + '\n');

  try {
    // Connect to MongoDB
    log.info('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    log.success('Connected to MongoDB\n');

    // Get the model
    const N8nCredentials = mongoose.models.N8nCredentials || 
                           mongoose.model('N8nCredentials', N8nCredentialsSchema);

    // Get all credentials
    const credentials = await N8nCredentials.find({}).sort({ createdAt: -1 });

    if (credentials.length === 0) {
      log.error('No credentials found in MongoDB');
      console.log('\nTo save your credentials, run:');
      console.log('node scripts/save-existing-credentials.js\n');
      return;
    }

    log.success(`Found ${credentials.length} credential(s)\n`);

    // Display each credential
    credentials.forEach((cred, index) => {
      console.log('─'.repeat(70));
      console.log(`\n${index + 1}. ${colors.blue}${cred.credentialName}${colors.reset}`);
      console.log(`   Type: ${cred.credentialType}`);
      console.log(`   ID: ${colors.yellow}${cred.credentialId}${colors.reset}`);
      console.log(`   Status: ${cred.isActive ? colors.green + '● Active' + colors.reset : colors.red + '○ Inactive' + colors.reset}`);
      console.log(`   Usage: ${cred.usageCount} times`);
      
      if (cred.lastUsed) {
        console.log(`   Last Used: ${new Date(cred.lastUsed).toLocaleString()}`);
      } else {
        console.log(`   Last Used: Never`);
      }
      
      console.log(`   Created: ${new Date(cred.createdAt).toLocaleString()}`);
      
      if (cred.description) {
        console.log(`   Description: ${cred.description}`);
      }
      
      if (cred.metadata?.email) {
        console.log(`   Email: ${cred.metadata.email}`);
      }
      
      if (cred.metadata?.environment) {
        console.log(`   Environment: ${cred.metadata.environment}`);
      }
      
      console.log();
    });

    console.log('═'.repeat(70));

    // Calculate stats
    const active = credentials.filter(c => c.isActive).length;
    const inactive = credentials.filter(c => !c.isActive).length;
    const totalUsage = credentials.reduce((sum, c) => sum + c.usageCount, 0);
    
    const byType = {};
    credentials.forEach(cred => {
      byType[cred.credentialType] = (byType[cred.credentialType] || 0) + 1;
    });

    console.log('\n📊 Statistics:');
    console.log(`   Total: ${credentials.length}`);
    console.log(`   Active: ${colors.green}${active}${colors.reset}`);
    console.log(`   Inactive: ${colors.red}${inactive}${colors.reset}`);
    console.log(`   Total Usage: ${totalUsage}`);
    
    console.log('\n📋 By Type:');
    Object.entries(byType).forEach(([type, count]) => {
      console.log(`   ${type}: ${count}`);
    });

    // Most used
    const mostUsed = credentials
      .filter(c => c.usageCount > 0)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 3);

    if (mostUsed.length > 0) {
      console.log('\n🏆 Most Used:');
      mostUsed.forEach((cred, index) => {
        console.log(`   ${index + 1}. ${cred.credentialName} (${cred.usageCount} times)`);
      });
    }

    console.log('\n' + '═'.repeat(70));
    console.log('\n🔗 Next Steps:');
    console.log('   • Create workflow: node scripts/create-workflow-with-saved-credentials.js');
    console.log('   • View in n8n: ' + (process.env.N8N_HOST || 'http://localhost:5678') + '/credentials');
    console.log('   • Get stats via API: curl http://localhost:3001/api/credentials/stats');
    console.log();

  } catch (error) {
    log.error(`Error: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}

// Run the script
checkCredentials().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});

