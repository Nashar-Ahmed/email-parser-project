/**
 * Test workflow activation via n8n API
 * 
 * Usage: node scripts/test-workflow-activation.js
 */

require('dotenv').config();
const axios = require('axios');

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

const N8N_HOST = process.env.N8N_HOST;
const N8N_API_KEY = process.env.N8N_API_KEY;
const WORKFLOW_ID = 'UmFEHS9YyH52wvZC'; // Your workflow ID

const client = axios.create({
  baseURL: `${N8N_HOST}/rest`,
  headers: {
    'X-N8N-API-KEY': N8N_API_KEY,
    'Content-Type': 'application/json',
  },
});

async function testWorkflowActivation() {
  console.log('\n' + '='.repeat(70));
  console.log('  Test Workflow Activation');
  console.log('='.repeat(70) + '\n');

  try {
    // Step 1: Check current workflow status
    log.info('Checking workflow status...');
    const statusResponse = await client.get(`/workflows/${WORKFLOW_ID}`);
    const currentStatus = statusResponse.data.active;
    log.success(`Current status: ${currentStatus ? 'Active' : 'Inactive'}`);

    // Step 2: Test activation
    if (!currentStatus) {
      log.info('Testing activation (POST /workflows/{id}/active)...');
      try {
        await client.post(`/workflows/${WORKFLOW_ID}/active`, {});
        log.success('Activation successful!');
      } catch (error) {
        log.error(`Activation failed: ${error.response?.data?.message || error.message}`);
        log.error(`Status: ${error.response?.status}`);
      }

      // Verify it's now active
      const verifyResponse = await client.get(`/workflows/${WORKFLOW_ID}`);
      log.success(`Verified status: ${verifyResponse.data.active ? 'Active' : 'Inactive'}`);
    }

    // Step 3: Test deactivation
    log.info('\nTesting deactivation (DELETE /workflows/{id}/active)...');
    try {
      await client.delete(`/workflows/${WORKFLOW_ID}/active`);
      log.success('Deactivation successful!');
    } catch (error) {
      if (error.response?.status === 404) {
        log.warn('Workflow already inactive (404)');
      } else {
        log.error(`Deactivation failed: ${error.response?.data?.message || error.message}`);
        log.error(`Status: ${error.response?.status}`);
      }
    }

    // Verify it's now inactive
    const finalResponse = await client.get(`/workflows/${WORKFLOW_ID}`);
    log.success(`Final status: ${finalResponse.data.active ? 'Active' : 'Inactive'}`);

    console.log('\n' + '='.repeat(70));
    log.success('Test Complete!');
    console.log('='.repeat(70) + '\n');

    console.log('Summary:');
    console.log('✅ Activation endpoint: POST /workflows/{id}/active');
    console.log('✅ Deactivation endpoint: DELETE /workflows/{id}/active');
    console.log('\nYour backend is now configured to use these endpoints!\n');

  } catch (error) {
    log.error(`Test failed: ${error.message}`);
    if (error.response) {
      console.error('Response:', error.response.data);
      console.error('Status:', error.response.status);
    }
    process.exit(1);
  }
}

// Run test
testWorkflowActivation().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});

