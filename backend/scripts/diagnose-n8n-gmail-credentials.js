/**
 * Enhanced N8N Gmail Credential Diagnostic Tool
 * 
 * This script discovers the correct credential schema for your n8n instance
 * Run with: node scripts/diagnose-n8n-gmail-credentials.js
 */

require('dotenv').config();
const axios = require('axios');

const N8N_HOST = process.env.N8N_HOST || 'http://localhost:5678';
// Ensure N8N_API_URL uses the correct host
const N8N_API_URL = `${N8N_HOST}/api/v1`;
const N8N_API_KEY = process.env.N8N_API_KEY;

async function diagnoseGmailCredentials() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  N8N Gmail Credential Schema Diagnostic Tool              ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  console.log('Configuration:');
  console.log('  N8N Host:', N8N_HOST);
  console.log('  API URL:', N8N_API_URL);
  console.log('  API Key:', N8N_API_KEY ? '✅ SET' : '❌ NOT SET');
  console.log('');

  if (!N8N_API_KEY) {
    console.error('❌ N8N_API_KEY is not set in environment variables');
    console.error('   Please add it to backend/.env file\n');
    process.exit(1);
  }

  const client = axios.create({
    baseURL: N8N_API_URL,
    headers: {
      'X-N8N-API-KEY': N8N_API_KEY,
      'Content-Type': 'application/json',
    },
    timeout: 30000,
  });

  try {
    // Step 1: Fetch all credential types
    console.log('📋 Step 1: Fetching all credential types from n8n...\n');
    
    const response = await client.get('/credential-types');
    const credentialTypes = response.data;

    if (!credentialTypes || credentialTypes.length === 0) {
      console.log('⚠️  No credential types found in your n8n instance\n');
      return;
    }

    console.log(`✅ Found ${credentialTypes.length} credential types\n`);

    // Step 2: Filter for Google/Gmail types
    console.log('🔍 Step 2: Filtering for Google/Gmail credential types...\n');
    
    const googleTypes = credentialTypes.filter(type => {
      const name = (type.name || '').toLowerCase();
      const displayName = (type.displayName || '').toLowerCase();
      return name.includes('google') || name.includes('gmail') ||
             displayName.includes('google') || displayName.includes('gmail');
    });

    if (googleTypes.length === 0) {
      console.log('❌ No Google/Gmail credential types found!\n');
      console.log('Available credential types (first 20):');
      credentialTypes.slice(0, 20).forEach(type => {
        console.log(`   - ${type.name} (${type.displayName || 'N/A'})`);
      });
      console.log('\n💡 Your n8n may need Gmail/Google nodes installed');
      return;
    }

    console.log(`✅ Found ${googleTypes.length} Google/Gmail credential type(s):\n`);
    
    googleTypes.forEach((type, index) => {
      console.log(`${index + 1}. Name: ${type.name}`);
      console.log(`   Display Name: ${type.displayName || 'N/A'}`);
      console.log(`   Description: ${type.description || 'N/A'}`);
      console.log('');
    });

    // Step 3: Get detailed schema for each Gmail type
    console.log('📖 Step 3: Fetching detailed schemas...\n');

    for (const type of googleTypes) {
      console.log('─'.repeat(60));
      console.log(`\n🔧 Credential Type: ${type.name}`);
      console.log(`   Display Name: ${type.displayName}\n`);

      try {
        // Some n8n versions support getting schema details
        const schemaResponse = await client.get(`/credential-types/${type.name}`);
        const schema = schemaResponse.data;

        if (schema.properties) {
          console.log('📝 Required Fields:');
          const required = schema.required || [];
          const properties = schema.properties || {};

          Object.keys(properties).forEach(fieldName => {
            const field = properties[fieldName];
            const isRequired = required.includes(fieldName);
            const requiredMark = isRequired ? '* REQUIRED' : '  optional';
            
            console.log(`   ${requiredMark} - ${fieldName}`);
            console.log(`              Type: ${field.type || 'unknown'}`);
            if (field.description) {
              console.log(`              Description: ${field.description}`);
            }
            if (field.default !== undefined) {
              console.log(`              Default: ${field.default}`);
            }
            console.log('');
          });
        } else {
          console.log('⚠️  Detailed schema not available via API');
        }

      } catch (schemaError) {
        // Schema endpoint might not be available
        console.log('ℹ️  Detailed schema not available (this is normal for some n8n versions)');
      }

      // Step 4: Generate example payload
      console.log('\n💡 Example Credential Creation Payload:\n');
      
      const examplePayload = {
        name: `Gmail - user@example.com`,
        type: type.name,
        data: {
          clientId: 'YOUR_GOOGLE_CLIENT_ID',
          clientSecret: 'YOUR_GOOGLE_CLIENT_SECRET',
        }
      };

      // Add common OAuth fields based on type name
      if (type.name.includes('OAuth') || type.name.includes('oauth')) {
        examplePayload.data.oauthTokenData = {
          access_token: 'ya29.xxx',
          refresh_token: '1//xxx',
          scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
          token_type: 'Bearer',
          expiry_date: Date.now() + 3600000,
        };
      }

      console.log(JSON.stringify(examplePayload, null, 2));
      console.log('');
    }

    // Step 5: Test existing credentials
    console.log('\n─'.repeat(60));
    console.log('\n🔍 Step 4: Checking existing credentials in n8n...\n');

    try {
      const credsResponse = await client.get('/credentials');
      const credentials = credsResponse.data.data || credsResponse.data || [];

      const gmailCreds = credentials.filter(cred => {
        const name = (cred.name || '').toLowerCase();
        const type = (cred.type || '').toLowerCase();
        return name.includes('gmail') || name.includes('google') ||
               type.includes('gmail') || type.includes('google');
      });

      if (gmailCreds.length > 0) {
        console.log(`✅ Found ${gmailCreds.length} existing Gmail/Google credential(s):\n`);
        
        gmailCreds.forEach(cred => {
          console.log(`   📌 Name: ${cred.name}`);
          console.log(`      ID: ${cred.id}`);
          console.log(`      Type: ${cred.type}`);
          console.log('');
        });
      } else {
        console.log('ℹ️  No existing Gmail/Google credentials found\n');
      }
    } catch (credsError) {
      console.log('⚠️  Could not fetch existing credentials:', credsError.message);
    }

    // Step 6: Provide recommendations
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  RECOMMENDATIONS                                           ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('✨ Recommended Credential Type: ' + googleTypes[0].name);
    console.log('');
    console.log('📋 Next Steps:');
    console.log('');
    console.log('1. Update backend/src/services/n8n.service.ts');
    console.log('   Add a new format in createGmailCredentials() method:');
    console.log('');
    console.log('   {');
    console.log(`     name: '${googleTypes[0].name}',`);
    console.log('     data: {');
    console.log(`       name: credentialName,`);
    console.log(`       type: '${googleTypes[0].name}',`);
    console.log('       data: {');
    console.log('         clientId: process.env.GOOGLE_CLIENT_ID,');
    console.log('         clientSecret: process.env.GOOGLE_CLIENT_SECRET,');
    console.log('         oauthTokenData: { /* token data */ }');
    console.log('       }');
    console.log('     }');
    console.log('   }');
    console.log('');
    console.log('2. Test credential creation manually via curl:');
    console.log('');
    console.log(`   curl -X POST ${N8N_API_URL}/credentials \\`);
    console.log(`     -H "X-N8N-API-KEY: ${N8N_API_KEY}" \\`);
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -d \'{ "name": "Test Gmail", "type": "' + googleTypes[0].name + '", "data": {...} }\'');
    console.log('');
    console.log('3. If manual creation works, update the backend code');
    console.log('');
    console.log('4. Set N8N_AUTO_CREATE_GMAIL_CREDENTIALS=true in .env');
    console.log('');
    console.log('5. Restart backend and test OAuth flow');
    console.log('');

  } catch (error) {
    console.error('\n❌ Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      console.error('\n🔒 Authentication failed');
      console.error('   Check your N8N_API_KEY in backend/.env');
    } else if (error.response?.status === 404) {
      console.error('\n🔍 Endpoint not found');
      console.error('   Your n8n version may not support the /credential-types API');
      console.error('   Try checking the n8n UI directly at:');
      console.error('   ' + N8N_HOST + '/home/credentials');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n🔌 Connection refused');
      console.error('   Make sure n8n is running at: ' + N8N_HOST);
    }
    
    console.log('');
    process.exit(1);
  }
}

diagnoseGmailCredentials();

