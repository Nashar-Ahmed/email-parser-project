/**
 * Clear orphaned workflow IDs from database
 * Use this if you have workflow IDs in MongoDB that don't exist in n8n
 * 
 * Usage: node scripts/clear-workflow-ids.js [email]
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

const UserCredentialsSchema = new mongoose.Schema({
  email: String,
  workflowId: String,
  n8nCredentials: Object,
  isActive: Boolean,
}, { timestamps: true });

async function clearWorkflowIds() {
  console.log('\n' + '='.repeat(70));
  console.log('  Clear Orphaned Workflow IDs');
  console.log('='.repeat(70) + '\n');

  try {
    // Connect to MongoDB
    log.info('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    log.success('Connected to MongoDB\n');

    const UserCredentials = mongoose.models.UserCredentials || 
                            mongoose.model('UserCredentials', UserCredentialsSchema);

    // Get email from command line or clear all
    const targetEmail = process.argv[2];

    let query = { workflowId: { $exists: true, $ne: null } };
    if (targetEmail) {
      query.email = targetEmail;
      log.info(`Looking for workflow IDs for email: ${targetEmail}`);
    } else {
      log.info('Looking for all workflow IDs...');
    }

    // Find all users with workflow IDs
    const users = await UserCredentials.find(query);

    if (users.length === 0) {
      log.warn('No workflow IDs found in database');
      return;
    }

    log.info(`Found ${users.length} user(s) with workflow IDs:\n`);

    for (const user of users) {
      console.log(`   Email: ${user.email}`);
      console.log(`   Workflow ID: ${user.workflowId}`);
      console.log(`   Active: ${user.isActive}`);
      console.log();
    }

    // Clear workflow IDs
    log.warn('Clearing workflow IDs...\n');

    const result = await UserCredentials.updateMany(
      query,
      {
        $unset: {
          workflowId: '',
          n8nCredentials: '',
        },
      }
    );

    log.success(`Cleared ${result.modifiedCount} workflow ID(s)`);

    console.log('\n' + '='.repeat(70));
    log.success('Done!');
    console.log('='.repeat(70) + '\n');

    console.log('Next steps:');
    console.log('1. Go to Gmail Config page');
    console.log('2. Click "Start Automation"');
    console.log('3. A new workflow will be created\n');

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
clearWorkflowIds().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});

