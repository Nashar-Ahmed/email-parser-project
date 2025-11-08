/**
 * Fetch Workflow from n8n
 * This script fetches a workflow from n8n to see what changes were made
 * 
 * Usage: node scripts/fetch-workflow-from-n8n.js <workflow-id>
 */

require('dotenv').config();
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const N8N_HOST = process.env.N8N_HOST || 'http://localhost:5678';
const N8N_API_KEY = process.env.N8N_API_KEY;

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

async function fetchWorkflow(workflowId) {
  console.log('\n' + '='.repeat(70));
  console.log('  Fetching Workflow from n8n');
  console.log('='.repeat(70) + '\n');

  try {
    log.info(`Fetching workflow: ${workflowId}`);
    log.info(`n8n Host: ${N8N_HOST}`);

    const response = await axios.get(
      `${N8N_HOST}/api/v1/workflows/${workflowId}`,
      {
        headers: {
          'X-N8N-API-KEY': N8N_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    const workflow = response.data;
    
    log.success('Workflow fetched successfully!');
    console.log('\n📋 Workflow Details:');
    console.log(`   Name: ${workflow.name}`);
    console.log(`   ID: ${workflow.id}`);
    console.log(`   Active: ${workflow.active}`);
    console.log(`   Nodes: ${workflow.nodes?.length || 0}`);
    console.log(`   Connections: ${Object.keys(workflow.connections || {}).length}`);

    console.log('\n🔧 Nodes in Workflow:');
    workflow.nodes?.forEach((node, index) => {
      console.log(`   ${index + 1}. ${node.name} (${node.type})`);
      if (node.credentials) {
        Object.entries(node.credentials).forEach(([type, cred]) => {
          console.log(`      Credential: ${type} → ${cred.id}`);
        });
      }
    });

    // Save to file
    const outputPath = path.join(__dirname, 'fetched-workflow.json');
    fs.writeFileSync(outputPath, JSON.stringify(workflow, null, 2));
    log.success(`Workflow saved to: ${outputPath}`);

    console.log('\n' + '='.repeat(70));
    log.info('Next Steps:');
    console.log('='.repeat(70));
    console.log('\n1. Review the workflow: scripts/fetched-workflow.json');
    console.log('2. Tell me what changes you made');
    console.log('3. I\'ll update the template accordingly\n');

    return workflow;
  } catch (error) {
    log.error(`Failed to fetch workflow: ${error.message}`);
    if (error.response?.data) {
      console.error('Error details:', JSON.stringify(error.response.data, null, 2));
    }
    if (error.response?.status === 401) {
      log.error('Authentication failed. Check N8N_API_KEY in .env');
    }
    if (error.response?.status === 404) {
      log.error('Workflow not found. Check the workflow ID');
    }
    process.exit(1);
  }
}

// Get workflow ID from command line
const workflowId = process.argv[2] || 'auWF7s7N69oxGhd6';

if (!N8N_API_KEY) {
  log.error('N8N_API_KEY not set in .env file');
  process.exit(1);
}

fetchWorkflow(workflowId);


