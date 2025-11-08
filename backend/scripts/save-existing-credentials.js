/**
 * Save Existing n8n Credentials to MongoDB
 * 
 * This script saves your manually created n8n credentials to MongoDB
 * so they can be retrieved for future workflow executions.
 * 
 * Usage: node scripts/save-existing-credentials.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

// Your manually created credentials
const credentials = [
  {
    credentialId: 'gt1ycbDaZZ1jOrMU',
    credentialName: 'MongoDB account',
    credentialType: 'mongoDb',
    description: 'MongoDB credential for email parser workflows',
    metadata: {
      environment: process.env.NODE_ENV || 'development',
      createdBy: 'manual-setup',
      createdVia: 'n8n-ui',
    },
  },
  {
    credentialId: 'OHXuKPP7PfM1Ae4g',
    credentialName: 'Azure Open AI account',
    credentialType: 'azureOpenAI',
    description: 'Azure OpenAI credential for AI-powered email processing',
    metadata: {
      environment: process.env.NODE_ENV || 'development',
      createdBy: 'manual-setup',
      createdVia: 'n8n-ui',
    },
  },
  {
    credentialId: 'HiVCZ7G7uGjyZ6oI',
    credentialName: 'Gmail account',
    credentialType: 'gmailOAuth2',
    description: 'Gmail OAuth2 credential for bijoy.ruet.cse13@gmail.com',
    metadata: {
      environment: process.env.NODE_ENV || 'development',
      createdBy: 'manual-setup',
      createdVia: 'n8n-ui',
      email: 'bijoy.ruet.cse13@gmail.com',
    },
  },
];

// Colors for console output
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

// N8nCredentials Schema
const N8nCredentialsSchema = new mongoose.Schema({
  credentialId: { type: String, required: true, unique: true },
  credentialName: { type: String, required: true },
  credentialType: { type: String, required: true },
  description: String,
  metadata: mongoose.Schema.Types.Mixed,
  isActive: { type: Boolean, default: true },
  lastUsed: Date,
  usageCount: { type: Number, default: 0 },
}, { timestamps: true });

async function saveCredentials() {
  console.log('\n' + '='.repeat(70));
  console.log('  Saving Existing n8n Credentials to MongoDB');
  console.log('='.repeat(70) + '\n');

  try {
    // Connect to MongoDB
    log.info('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    log.success('Connected to MongoDB');

    // Get or create the model
    const N8nCredentials = mongoose.models.N8nCredentials || 
                           mongoose.model('N8nCredentials', N8nCredentialsSchema);

    let savedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    // Save each credential
    for (const cred of credentials) {
      try {
        // Check if credential already exists
        const existing = await N8nCredentials.findOne({ 
          credentialId: cred.credentialId 
        });

        if (existing) {
          // Update existing credential
          existing.credentialName = cred.credentialName;
          existing.credentialType = cred.credentialType;
          existing.description = cred.description;
          existing.metadata = { ...existing.metadata, ...cred.metadata };
          existing.isActive = true;
          await existing.save();
          
          log.warn(`Updated existing: ${cred.credentialName} (${cred.credentialId})`);
          updatedCount++;
        } else {
          // Create new credential document
          const credentialDoc = new N8nCredentials({
            ...cred,
            isActive: true,
            usageCount: 0,
          });
          await credentialDoc.save();
          
          log.success(`Saved: ${cred.credentialName} (${cred.credentialId})`);
          savedCount++;
        }
      } catch (error) {
        if (error.code === 11000) {
          log.warn(`Skipped duplicate: ${cred.credentialName}`);
          skippedCount++;
        } else {
          log.error(`Failed to save ${cred.credentialName}: ${error.message}`);
        }
      }
    }

    // Summary
    console.log('\n' + '='.repeat(70));
    log.success('Credentials saved to MongoDB!');
    console.log('='.repeat(70));
    console.log(`\n📊 Summary:`);
    console.log(`   New credentials saved: ${savedCount}`);
    console.log(`   Existing credentials updated: ${updatedCount}`);
    console.log(`   Skipped: ${skippedCount}`);
    console.log(`   Total processed: ${credentials.length}\n`);

    // Show all credentials in MongoDB
    log.info('All credentials in MongoDB:');
    const allCreds = await N8nCredentials.find({}).sort({ createdAt: -1 });
    
    allCreds.forEach((cred, index) => {
      console.log(`\n${index + 1}. ${cred.credentialName}`);
      console.log(`   Type: ${cred.credentialType}`);
      console.log(`   ID: ${cred.credentialId}`);
      console.log(`   Status: ${cred.isActive ? 'Active' : 'Inactive'}`);
      console.log(`   Usage: ${cred.usageCount} times`);
      if (cred.metadata?.email) {
        console.log(`   Email: ${cred.metadata.email}`);
      }
    });

    console.log('\n' + '='.repeat(70));
    log.success('Next Steps:');
    console.log('='.repeat(70));
    console.log('\n1. View credentials in n8n:');
    console.log(`   ${process.env.N8N_HOST || 'http://localhost:5678'}/credentials\n`);
    console.log('2. Create a workflow using these credentials:');
    console.log('   npm run create-workflow\n');
    console.log('3. Or use the test workflow script:');
    console.log('   node scripts/test-workflow-with-credentials.js\n');

  } catch (error) {
    log.error(`Error: ${error.message}`);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      log.info('MongoDB connection closed\n');
    }
  }
}

// Run the script
saveCredentials().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});

