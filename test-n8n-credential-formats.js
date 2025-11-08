/**
 * Test script to find the correct n8n credential format
 * Run: node test-n8n-credential-formats.js
 */

const axios = require('axios');
require('dotenv').config();

const N8N_HOST = process.env.N8N_HOST || 'https://dev-n8n.dev.seliseblocks.com';
const N8N_API_KEY = process.env.N8N_API_KEY;

if (!N8N_API_KEY) {
  console.error('❌ N8N_API_KEY not found in .env file');
  process.exit(1);
}

const client = axios.create({
  baseURL: `${N8N_HOST}/api/v1`,
  headers: {
    'X-N8N-API-KEY': N8N_API_KEY,
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Different credential formats to try
const credentialFormats = [
  {
    name: 'Format 1: gmailOAuth2 with direct tokens',
    data: {
      name: 'Test Gmail Credential 1',
      type: 'gmailOAuth2',
      data: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
      },
    },
  },
  {
    name: 'Format 2: googleOAuth2',
    data: {
      name: 'Test Gmail Credential 2',
      type: 'googleOAuth2',
      data: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
      },
    },
  },
  {
    name: 'Format 3: gmailOAuth2Api',
    data: {
      name: 'Test Gmail Credential 3',
      type: 'gmailOAuth2Api',
      data: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        oauthTokenData: {
          access_token: 'test-access-token',
          refresh_token: 'test-refresh-token',
          token_type: 'Bearer',
          expiry_date: Date.now() + 3600000,
        },
      },
    },
  },
  {
    name: 'Format 4: google with full structure',
    data: {
      name: 'Test Gmail Credential 4',
      type: 'google',
      data: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        oauthTokenData: {
          access_token: 'test-access-token',
          refresh_token: 'test-refresh-token',
          scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
          token_type: 'Bearer',
          expiry_date: Date.now() + 3600000,
        },
      },
    },
  },
];

async function testCredentialFormat(format) {
  console.log(`\n🧪 Testing: ${format.name}`);
  console.log('─'.repeat(60));
  
  try {
    const response = await client.post('/credentials', format.data);
    console.log('✅ SUCCESS!');
    console.log('Credential ID:', response.data.id);
    console.log('This is the correct format to use!');
    
    // Clean up - delete the test credential
    try {
      await client.delete(`/credentials/${response.data.id}`);
      console.log('✓ Test credential cleaned up');
    } catch (e) {
      console.log('Note: Could not delete test credential');
    }
    
    return true;
  } catch (error) {
    console.log('❌ Failed');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data?.message || JSON.stringify(error.response.data));
    } else {
      console.log('Error:', error.message);
    }
    return false;
  }
}

async function main() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║     n8n Credential Format Testing                        ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('\nn8n Host:', N8N_HOST);
  console.log('API Key:', N8N_API_KEY ? '✓ Set' : '✗ Missing');
  
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.log('\n⚠️  Warning: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET not set');
    console.log('The tests will still run but may not be accurate');
  }
  
  console.log('\nTesting', credentialFormats.length, 'different formats...\n');
  
  let successFound = false;
  
  for (const format of credentialFormats) {
    const success = await testCredentialFormat(format);
    if (success) {
      successFound = true;
      console.log('\n🎉 FOUND THE CORRECT FORMAT!');
      console.log('\nUse this structure in your code:');
      console.log(JSON.stringify(format.data, null, 2));
      break;
    }
    // Wait a bit between attempts
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  if (!successFound) {
    console.log('\n❌ None of the formats worked.');
    console.log('\n📋 Next steps:');
    console.log('1. Check n8n UI for the exact credential type name');
    console.log('2. Try creating a credential manually in n8n');
    console.log('3. Use the manual credential ID approach');
  }
}

main().catch(error => {
  console.error('\n💥 Script error:', error.message);
  process.exit(1);
});







