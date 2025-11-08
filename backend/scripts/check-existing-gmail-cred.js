/**
 * Check existing Gmail credentials in n8n to discover the correct type
 * Run with: node scripts/check-existing-gmail-cred.js
 */

require('dotenv').config();
const axios = require('axios');

const N8N_HOST = process.env.N8N_HOST || 'http://localhost:5678';
const N8N_API_URL = `${N8N_HOST}/api/v1`;
const N8N_API_KEY = process.env.N8N_API_KEY;
const MANUAL_CRED_ID = process.env.N8N_GMAIL_CREDENTIAL_ID;

async function checkExistingCredential() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  Check Existing Gmail Credential                          ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  console.log('Configuration:');
  console.log('  N8N API URL:', N8N_API_URL);
  console.log('  Manual Credential ID:', MANUAL_CRED_ID || 'NOT SET');
  console.log('');

  if (!N8N_API_KEY) {
    console.error('❌ N8N_API_KEY is not set');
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
    // Check the manual credential
    if (MANUAL_CRED_ID) {
      console.log(`🔍 Checking manual credential: ${MANUAL_CRED_ID}\n`);
      
      try {
        const response = await client.get(`/credentials/${MANUAL_CRED_ID}`);
        const cred = response.data.data || response.data;
        
        console.log('✅ Found manual credential:\n');
        console.log('  📌 ID:', cred.id);
        console.log('  📌 Name:', cred.name);
        console.log('  📌 Type:', cred.type);
        console.log('  📌 Created:', cred.createdAt || 'N/A');
        console.log('  📌 Updated:', cred.updatedAt || 'N/A');
        console.log('');
        
        if (cred.data) {
          console.log('  📋 Data fields present:');
          Object.keys(cred.data).forEach(key => {
            const value = cred.data[key];
            const type = typeof value;
            console.log(`     - ${key}: ${type}`);
          });
          console.log('');
        }

        console.log('\n💡 RECOMMENDATION:');
        console.log(`   Use credential type: "${cred.type}"`);
        console.log('   This is the type your n8n instance expects for Gmail credentials');
        console.log('');

      } catch (error) {
        console.error('❌ Could not fetch manual credential:', error.response?.data?.message || error.message);
      }
    }

    // List all credentials to find Gmail ones
    console.log('📋 Fetching all credentials...\n');
    
    const listResponse = await client.get('/credentials');
    const credentials = listResponse.data.data || listResponse.data || [];
    
    console.log(`Found ${credentials.length} total credentials\n`);

    const gmailCreds = credentials.filter(cred => {
      const name = (cred.name || '').toLowerCase();
      const type = (cred.type || '').toLowerCase();
      return name.includes('gmail') || name.includes('google') ||
             type.includes('gmail') || type.includes('google');
    });

    if (gmailCreds.length > 0) {
      console.log(`✅ Found ${gmailCreds.length} Gmail/Google credential(s):\n`);
      
      gmailCreds.forEach((cred, index) => {
        console.log(`${index + 1}. Name: ${cred.name}`);
        console.log(`   ID: ${cred.id}`);
        console.log(`   Type: ${cred.type}`);
        console.log('');
      });

      // Show unique types
      const uniqueTypes = [...new Set(gmailCreds.map(c => c.type))];
      console.log('📊 Unique Gmail credential types in use:');
      uniqueTypes.forEach(type => {
        console.log(`   - ${type}`);
      });
      console.log('');

    } else {
      console.log('⚠️  No Gmail/Google credentials found');
      console.log('   Create one manually first in n8n UI');
      console.log('');
    }

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  NEXT STEPS                                                ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
    
    if (gmailCreds.length > 0) {
      const mainType = gmailCreds[0].type;
      console.log(`1. Update backend/src/services/n8n.service.ts`);
      console.log(`   Use credential type: "${mainType}"`);
      console.log('');
      console.log(`2. Add this format to the formats array:`);
      console.log('   {');
      console.log(`     name: '${mainType}-discovered',`);
      console.log('     data: {');
      console.log('       name: credentialName,');
      console.log(`       type: '${mainType}',`);
      console.log('       data: {');
      console.log('         clientId: process.env.GOOGLE_CLIENT_ID,');
      console.log('         clientSecret: process.env.GOOGLE_CLIENT_SECRET,');
      console.log('         oauthTokenData: { /* your token data */ }');
      console.log('       }');
      console.log('     }');
      console.log('   }');
      console.log('');
    } else {
      console.log('1. Create a Gmail OAuth2 credential manually in n8n');
      console.log('2. Run this script again to see the credential type');
      console.log('3. Update the backend code with that type');
      console.log('');
    }

  } catch (error) {
    console.error('\n❌ Error:', error.response?.data || error.message);
    console.error('');
    process.exit(1);
  }
}

checkExistingCredential();


