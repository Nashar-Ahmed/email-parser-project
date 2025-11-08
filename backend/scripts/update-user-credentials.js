/**
 * Update user's n8n credential IDs in MongoDB
 * 
 * Usage: node scripts/update-user-credentials.js <email>
 */

require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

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
  gmailCredentialId: 'NuMaJSidMlSFq64n',
  mongoCredentialId: 'T72A7tOVv5zpLPUh',
};

const UserCredentialsSchema = new mongoose.Schema({
  email: String,
  accessToken: String,
  refreshToken: String,
  tokenExpiry: Date,
  scopes: [String],
  isActive: Boolean,
  workflowId: String,
  n8nCredentials: {
    gmailCredentialId: String,
    mongoCredentialId: String,
  },
}, { timestamps: true });

async function updateUserCredentials() {
  const userEmail = process.argv[2] || 'bijoy.ruet.cse13@gmail.com';

  console.log('\n' + '='.repeat(70));
  console.log('  Update User n8n Credentials in MongoDB');
  console.log('='.repeat(70) + '\n');

  log.info(`User Email: ${userEmail}`);
  console.log();

  try {
    // Connect to MongoDB
    log.info('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    log.success('Connected to MongoDB');
    console.log();

    const UserCredentials = mongoose.models.UserCredentials || 
                            mongoose.model('UserCredentials', UserCredentialsSchema);

    // Find user
    log.info('Finding user credentials...');
    const userCreds = await UserCredentials.findOne({ email: userEmail });

    if (!userCreds) {
      log.error(`No credentials found for ${userEmail}`);
      log.info('Please authenticate first via the frontend');
      process.exit(1);
    }

    log.success('User found!');
    console.log();

    // Show current credentials
    log.info('Current n8n Credentials:');
    if (userCreds.n8nCredentials) {
      console.log(`  Gmail:   ${userCreds.n8nCredentials.gmailCredentialId || 'Not set'}`);
      console.log(`  MongoDB: ${userCreds.n8nCredentials.mongoCredentialId || 'Not set'}`);
    } else {
      console.log('  None set');
    }
    console.log();

    // Update credentials
    log.info('Updating n8n credentials...');
    userCreds.n8nCredentials = NEW_CREDENTIALS;
    await userCreds.save();
    log.success('Credentials updated!');
    console.log();

    // Show new credentials
    log.success('New n8n Credentials:');
    console.log(`  Gmail:   ${userCreds.n8nCredentials.gmailCredentialId}`);
    console.log(`  MongoDB: ${userCreds.n8nCredentials.mongoCredentialId}`);
    console.log();

    console.log('='.repeat(70));
    log.success('Complete!');
    console.log('='.repeat(70) + '\n');

    console.log('Next steps:');
    console.log('  1. Credentials are updated in database');
    console.log('  2. When you create workflows, these credentials will be used');
    console.log('  3. Restart your backend to load new .env values');
    console.log();

  } catch (error) {
    log.error(`Error: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      log.info('MongoDB connection closed');
    }
  }
}

// Run
updateUserCredentials().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});





