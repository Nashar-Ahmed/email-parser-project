/**
 * Activate an n8n Workflow
 * 
 * Usage: node scripts/activate-workflow.js <workflow-id>
 */

require('dotenv').config();
const axios = require('axios');

const N8N_HOST = process.env.N8N_HOST || 'http://localhost:5678';
const N8N_API_KEY = process.env.N8N_API_KEY;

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

async function activateWorkflow(workflowId) {
  try {
    log.info(`Activating workflow: ${workflowId}`);
    
    const response = await axios.patch(
      `${N8N_HOST}/api/v1/workflows/${workflowId}`,
      { active: true },
      {
        headers: {
          'X-N8N-API-KEY': N8N_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    log.success('Workflow activated successfully!');
    log.info(`Workflow: ${response.data.name}`);
    log.info(`Status: ${response.data.active ? 'Active' : 'Inactive'}`);
    log.info(`URL: ${N8N_HOST}/workflow/${workflowId}`);
    
    console.log('\n🎉 Your workflow is now running!');
    console.log('It will automatically process new Gmail messages.\n');
    
  } catch (error) {
    log.error(`Failed to activate workflow: ${error.message}`);
    if (error.response?.data) {
      console.error('Error details:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Get workflow ID from command line
const workflowId = process.argv[2];

if (!workflowId) {
  log.error('Please provide a workflow ID');
  console.log('\nUsage: node scripts/activate-workflow.js <workflow-id>');
  console.log('Example: node scripts/activate-workflow.js abc123xyz\n');
  process.exit(1);
}

if (!N8N_API_KEY) {
  log.error('N8N_API_KEY not set in .env file');
  process.exit(1);
}

activateWorkflow(workflowId);

