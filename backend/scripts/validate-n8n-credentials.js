/**
 * Script to validate manual n8n credential IDs
 */

const axios = require('axios');
require('dotenv').config();

const N8N_HOST = process.env.N8N_HOST || 'https://dev-n8n.dev.seliseblocks.com';
const N8N_API_KEY = process.env.N8N_API_KEY;
const GMAIL_CRED_ID = process.env.N8N_GMAIL_CREDENTIAL_ID;
const MONGO_CRED_ID = process.env.N8N_MONGODB_CREDENTIAL_ID;

async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  Validating n8n Manual Credentials                        ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  console.log('📋 Configuration:');
  console.log('n8n Host:', N8N_HOST);
  console.log('n8n API Key:', N8N_API_KEY ? '✓ Set' : '❌ Missing');
  console.log('Gmail Credential ID:', GMAIL_CRED_ID ? '✓ Set' : '❌ Missing');
  console.log('MongoDB Credential ID:', MONGO_CRED_ID ? '✓ Set' : '❌ Missing');
  console.log('');
  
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
  
  let allValid = true;
  
  // Validate Gmail Credential
  if (GMAIL_CRED_ID) {
    try {
      console.log('🔍 Validating Gmail credential:', GMAIL_CRED_ID);
      const response = await client.get(`/credentials/${GMAIL_CRED_ID}`);
      console.log('✅ Gmail credential is valid!');
      console.log('   Name:', response.data.name);
      console.log('   Type:', response.data.type);
      console.log('');
    } catch (error) {
      console.error('❌ Gmail credential is INVALID or not found!');
      console.error('   Error:', error.response?.data?.message || error.message);
      console.error('   Please check the credential ID in .env\n');
      allValid = false;
    }
  } else {
    console.log('⚠️  N8N_GMAIL_CREDENTIAL_ID not set in .env\n');
    allValid = false;
  }
  
  // Validate MongoDB Credential
  if (MONGO_CRED_ID) {
    try {
      console.log('🔍 Validating MongoDB credential:', MONGO_CRED_ID);
      const response = await client.get(`/credentials/${MONGO_CRED_ID}`);
      console.log('✅ MongoDB credential is valid!');
      console.log('   Name:', response.data.name);
      console.log('   Type:', response.data.type);
      console.log('');
    } catch (error) {
      console.error('❌ MongoDB credential is INVALID or not found!');
      console.error('   Error:', error.response?.data?.message || error.message);
      console.error('   Please check the credential ID in .env\n');
      allValid = false;
    }
  } else {
    console.log('⚠️  N8N_MONGODB_CREDENTIAL_ID not set in .env\n');
    allValid = false;
  }
  
  console.log('═══════════════════════════════════════════════════════════');
  
  if (allValid) {
    console.log('✅ All credentials are valid! Ready to create workflows!');
    console.log('\n🚀 Next steps:');
    console.log('1. Make sure backend is running: npm run dev');
    console.log('2. Open frontend: http://localhost:3000/gmail-config');
    console.log('3. Click "Start Automation"');
    console.log('4. It should work! ✨');
  } else {
    console.log('❌ Some credentials are missing or invalid');
    console.log('\n📋 To fix:');
    console.log('1. Create credentials in n8n UI');
    console.log('2. Copy the credential IDs');
    console.log('3. Add to backend/.env:');
    console.log('   N8N_GMAIL_CREDENTIAL_ID=your-gmail-id');
    console.log('   N8N_MONGODB_CREDENTIAL_ID=your-mongo-id');
    console.log('4. Run this script again to validate');
  }
  
  console.log('═══════════════════════════════════════════════════════════\n');
  process.exit(allValid ? 0 : 1);
}

main().catch(error => {
  console.error('\n💥 Script error:', error.message);
  process.exit(1);
});







