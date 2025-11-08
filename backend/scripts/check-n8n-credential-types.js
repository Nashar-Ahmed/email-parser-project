/**
 * Check available credential types in n8n instance
 * Run with: node scripts/check-n8n-credential-types.js
 */

require('dotenv').config();
const axios = require('axios');

const N8N_HOST = process.env.N8N_HOST || 'http://localhost:5678';
const N8N_API_URL = process.env.N8N_API_URL || `${N8N_HOST}/api/v1`;
const N8N_API_KEY = process.env.N8N_API_KEY;

async function checkCredentialTypes() {
  console.log('\n=== N8N Credential Types Checker ===\n');
  console.log('N8N API URL:', N8N_API_URL);
  console.log('API Key:', N8N_API_KEY ? 'SET' : 'NOT SET');
  console.log('');

  if (!N8N_API_KEY) {
    console.error('❌ N8N_API_KEY is not set in environment variables');
    process.exit(1);
  }

  try {
    const client = axios.create({
      baseURL: N8N_API_URL,
      headers: {
        'X-N8N-API-KEY': N8N_API_KEY,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    console.log('📋 Fetching credential types from n8n...\n');
    
    const response = await client.get('/credential-types');
    const credentialTypes = response.data;

    if (!credentialTypes || credentialTypes.length === 0) {
      console.log('⚠️  No credential types found');
      return;
    }

    // Filter for Google/Gmail related types
    console.log('🔍 Searching for Google/Gmail credential types...\n');
    
    const googleTypes = credentialTypes.filter(type => 
      type.name?.toLowerCase().includes('google') || 
      type.name?.toLowerCase().includes('gmail') ||
      type.displayName?.toLowerCase().includes('google') ||
      type.displayName?.toLowerCase().includes('gmail')
    );

    if (googleTypes.length > 0) {
      console.log('✅ Found Google/Gmail credential types:\n');
      googleTypes.forEach(type => {
        console.log(`   📌 Name: ${type.name}`);
        console.log(`      Display Name: ${type.displayName || 'N/A'}`);
        console.log(`      Description: ${type.description || 'N/A'}`);
        console.log('');
      });

      console.log('\n💡 Recommended credential type to use: ' + googleTypes[0].name);
      console.log('\nTo create credential manually:');
      console.log('1. Go to: ' + process.env.N8N_HOST + '/home/credentials');
      console.log('2. Click "Add Credential"');
      console.log('3. Search for: ' + googleTypes[0].displayName || googleTypes[0].name);
      console.log('4. Configure and save');
      console.log('5. Copy the credential ID from URL');
      console.log('6. Add to .env: N8N_GMAIL_CREDENTIAL_ID=<credential-id>');
    } else {
      console.log('❌ No Google/Gmail credential types found in your n8n instance');
      console.log('\nAvailable credential types:');
      console.log('Total:', credentialTypes.length);
      
      // Show first 10 for reference
      console.log('\nFirst 10 credential types:');
      credentialTypes.slice(0, 10).forEach(type => {
        console.log(`   - ${type.name} (${type.displayName || 'no display name'})`);
      });
      
      console.log('\n💡 Your n8n instance may need the Gmail node installed.');
      console.log('   Check: ' + process.env.N8N_HOST + '/settings/community-nodes');
    }

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      console.error('\n🔒 Authentication failed. Check your N8N_API_KEY.');
    }
  }
}

checkCredentialTypes();
