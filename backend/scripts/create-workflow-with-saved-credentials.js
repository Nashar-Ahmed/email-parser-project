/**
 * Create n8n Workflow Using Saved Credentials
 * 
 * This script creates a workflow in n8n using the credentials
 * you've saved to MongoDB.
 * 
 * Usage: node scripts/create-workflow-with-saved-credentials.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');

const MONGODB_URI = process.env.MONGODB_URI;
const N8N_HOST = process.env.N8N_HOST || 'http://localhost:5678';
const N8N_API_KEY = process.env.N8N_API_KEY;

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
  step: (msg) => console.log(`${colors.blue}\n📌 ${msg}${colors.reset}`),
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

async function getCredentialFromMongoDB(credentialType) {
  const N8nCredentials = mongoose.models.N8nCredentials || 
                         mongoose.model('N8nCredentials', N8nCredentialsSchema);
  
  const credential = await N8nCredentials.findOne({
    credentialType,
    isActive: true,
  }).sort({ createdAt: -1 });

  if (credential) {
    // Update usage count
    credential.usageCount += 1;
    credential.lastUsed = new Date();
    await credential.save();
  }

  return credential;
}

async function createWorkflow(gmailCredId, mongoCredId, azureCredId) {
  log.step('Creating Workflow in n8n');

  const workflowData = {
    name: `Email Parser - ${new Date().toISOString().split('T')[0]}`,
    nodes: [
      {
        parameters: {
          pollTimes: {
            item: [
              {
                mode: 'everyMinute',
              },
            ],
          },
          filters: {},
          options: {
            attachments: false,
          },
        },
        id: 'gmail-trigger-node',
        name: 'Gmail Trigger',
        type: 'n8n-nodes-base.gmailTrigger',
        typeVersion: 1,
        position: [250, 300],
        credentials: {
          gmailOAuth2: {
            id: gmailCredId,
            name: 'Gmail account',
          },
        },
      },
      {
        parameters: {
          resource: 'chat',
          operation: 'create',
          modelId: process.env.AZURE_OPENAI_MODEL || 'gpt-4',
          messages: {
            values: [
              {
                role: 'system',
                content: 'Extract key information from the following email and return it as JSON.',
              },
              {
                role: 'user',
                content: '={{ $json.snippet }}',
              },
            ],
          },
        },
        id: 'azure-openai-node',
        name: 'Azure OpenAI',
        type: '@n8n/n8n-nodes-langchain.openAi',
        typeVersion: 1.3,
        position: [470, 300],
        credentials: {
          openAiApi: {
            id: azureCredId,
            name: 'Azure Open AI account',
          },
        },
      },
      {
        parameters: {
          operation: 'insertOne',
          collection: 'processed_emails',
          fields: 'json',
          options: {},
        },
        id: 'mongodb-node',
        name: 'Save to MongoDB',
        type: 'n8n-nodes-base.mongoDb',
        typeVersion: 1.1,
        position: [690, 300],
        credentials: {
          mongoDb: {
            id: mongoCredId,
            name: 'MongoDB account',
          },
        },
      },
    ],
    connections: {
      'Gmail Trigger': {
        main: [
          [
            {
              node: 'Azure OpenAI',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
      'Azure OpenAI': {
        main: [
          [
            {
              node: 'Save to MongoDB',
              type: 'main',
              index: 0,
            },
          ],
        ],
      },
    },
    active: false,
    settings: {
      executionOrder: 'v1',
    },
  };

  try {
    log.info('Sending workflow to n8n...');
    const response = await axios.post(
      `${N8N_HOST}/api/v1/workflows`,
      workflowData,
      {
        headers: {
          'X-N8N-API-KEY': N8N_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    log.success('Workflow created in n8n!');
    log.info(`Workflow ID: ${response.data.id}`);
    log.info(`Workflow Name: ${response.data.name}`);
    
    return response.data;
  } catch (error) {
    log.error(`Failed to create workflow: ${error.message}`);
    if (error.response?.data) {
      console.error('n8n Error:', JSON.stringify(error.response.data, null, 2));
    }
    throw error;
  }
}

async function activateWorkflow(workflowId) {
  log.step('Activating Workflow');

  try {
    await axios.patch(
      `${N8N_HOST}/api/v1/workflows/${workflowId}`,
      { active: true },
      {
        headers: {
          'X-N8N-API-KEY': N8N_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    log.success('Workflow activated!');
    log.info('The workflow will now monitor your Gmail inbox');
  } catch (error) {
    log.error(`Failed to activate workflow: ${error.message}`);
    throw error;
  }
}

async function main() {
  console.log('\n' + '='.repeat(70));
  console.log('  Create Workflow Using Saved Credentials');
  console.log('='.repeat(70) + '\n');

  try {
    // Validate configuration
    log.step('Validating Configuration');
    
    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI not set in .env');
    }
    if (!N8N_API_KEY) {
      throw new Error('N8N_API_KEY not set in .env');
    }
    
    log.success('Configuration valid');

    // Connect to MongoDB
    log.step('Connecting to MongoDB');
    await mongoose.connect(MONGODB_URI);
    log.success('Connected to MongoDB');

    // Get credentials from MongoDB
    log.step('Retrieving Credentials from MongoDB');
    
    const gmailCred = await getCredentialFromMongoDB('gmailOAuth2');
    const mongoCred = await getCredentialFromMongoDB('mongoDb');
    const azureCred = await getCredentialFromMongoDB('azureOpenAI');

    if (!gmailCred) {
      throw new Error('Gmail credential not found in MongoDB');
    }
    if (!mongoCred) {
      throw new Error('MongoDB credential not found in MongoDB');
    }
    if (!azureCred) {
      throw new Error('Azure OpenAI credential not found in MongoDB');
    }

    log.success(`Gmail: ${gmailCred.credentialName} (${gmailCred.credentialId})`);
    log.success(`MongoDB: ${mongoCred.credentialName} (${mongoCred.credentialId})`);
    log.success(`Azure OpenAI: ${azureCred.credentialName} (${azureCred.credentialId})`);

    // Create workflow
    const workflow = await createWorkflow(
      gmailCred.credentialId,
      mongoCred.credentialId,
      azureCred.credentialId
    );

    // Ask if user wants to activate
    console.log('\n' + '='.repeat(70));
    log.info('Workflow created but not activated');
    console.log('='.repeat(70));
    
    console.log('\nTo activate the workflow:');
    console.log('1. Go to n8n: ' + N8N_HOST + '/workflow/' + workflow.id);
    console.log('2. Review the workflow');
    console.log('3. Click "Active" toggle in the top right\n');

    console.log('Or activate it now by running:');
    console.log(`node scripts/activate-workflow.js ${workflow.id}\n`);

    // Success summary
    console.log('='.repeat(70));
    log.success('Workflow Creation Complete!');
    console.log('='.repeat(70) + '\n');

    console.log('📊 Workflow Details:');
    console.log(`   ID: ${workflow.id}`);
    console.log(`   Name: ${workflow.name}`);
    console.log(`   Status: Inactive (ready to activate)`);
    console.log(`   URL: ${N8N_HOST}/workflow/${workflow.id}\n`);

    console.log('🔗 Credentials Used:');
    console.log(`   Gmail: ${gmailCred.credentialName}`);
    console.log(`   MongoDB: ${mongoCred.credentialName}`);
    console.log(`   Azure OpenAI: ${azureCred.credentialName}\n`);

    console.log('📈 Next Steps:');
    console.log('1. Open the workflow in n8n UI');
    console.log('2. Test the workflow manually (click "Test Workflow")');
    console.log('3. Activate the workflow to start monitoring Gmail');
    console.log('4. Check MongoDB for processed emails\n');

  } catch (error) {
    log.error(`Error: ${error.message}`);
    console.error('\nFull error:', error);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      log.info('MongoDB connection closed\n');
    }
  }
}

// Run the script
main().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});

