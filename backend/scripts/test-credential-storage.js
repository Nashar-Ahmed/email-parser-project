/**
 * Test Script: MongoDB Credential Storage
 * 
 * This script demonstrates creating a MongoDB credential in n8n
 * and storing its details in MongoDB for future retrieval.
 * 
 * Usage:
 *   node scripts/test-credential-storage.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;
const N8N_HOST = process.env.N8N_HOST || 'http://localhost:5678';
const N8N_API_KEY = process.env.N8N_API_KEY;
const BACKEND_URL = 'http://localhost:3001';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  gray: '\x1b[90m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  step: (msg) => console.log(`${colors.blue}\n📌 ${msg}${colors.reset}`),
  detail: (msg) => console.log(`${colors.gray}   ${msg}${colors.reset}`),
};

// Test configuration validation
function validateConfig() {
  log.step('Validating Configuration');
  
  const required = {
    'MONGODB_URI': MONGODB_URI,
    'N8N_HOST': N8N_HOST,
    'N8N_API_KEY': N8N_API_KEY,
  };

  let allValid = true;
  for (const [key, value] of Object.entries(required)) {
    if (value) {
      log.success(`${key}: Configured`);
    } else {
      log.error(`${key}: Missing from .env`);
      allValid = false;
    }
  }

  if (!allValid) {
    throw new Error('Missing required environment variables');
  }

  return true;
}

// Test 1: Direct n8n API - Create MongoDB Credential
async function testDirectN8nCredentialCreation() {
  log.step('Test 1: Creating MongoDB Credential Directly in n8n');
  
  try {
    const credentialName = `MongoDB-Test-${Date.now()}`;
    log.info(`Creating credential: ${credentialName}`);
    
    const response = await axios.post(
      `${N8N_HOST}/api/v1/credentials`,
      {
        name: credentialName,
        type: 'mongoDb',
        data: {
          connectionString: MONGODB_URI,
        },
      },
      {
        headers: {
          'X-N8N-API-KEY': N8N_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    const credentialId = response.data.id;
    log.success(`Credential created in n8n`);
    log.detail(`Credential ID: ${credentialId}`);
    log.detail(`Credential Name: ${credentialName}`);

    return { credentialId, credentialName };
  } catch (error) {
    log.error(`Failed to create credential in n8n: ${error.message}`);
    if (error.response?.data) {
      log.detail(`n8n Error: ${JSON.stringify(error.response.data, null, 2)}`);
    }
    throw error;
  }
}

// Test 2: Save Credential Info to MongoDB
async function testSaveCredentialToMongoDB(credentialId, credentialName) {
  log.step('Test 2: Saving Credential Info to MongoDB');
  
  try {
    await mongoose.connect(MONGODB_URI);
    log.success('Connected to MongoDB');

    // Create the credential document
    const N8nCredentials = mongoose.model('N8nCredentials', new mongoose.Schema({
      credentialId: { type: String, required: true, unique: true },
      credentialName: { type: String, required: true },
      credentialType: { type: String, required: true },
      description: String,
      metadata: mongoose.Schema.Types.Mixed,
      isActive: { type: Boolean, default: true },
      lastUsed: Date,
      usageCount: { type: Number, default: 0 },
    }, { timestamps: true }));

    // Save credential info
    const credentialDoc = new N8nCredentials({
      credentialId,
      credentialName,
      credentialType: 'mongoDb',
      description: 'Test MongoDB credential created via script',
      metadata: {
        environment: 'test',
        createdBy: 'test-script',
        connectionString: 'mongodb://****@****', // Masked
      },
      isActive: true,
      usageCount: 0,
    });

    await credentialDoc.save();
    log.success('Credential info saved to MongoDB');
    log.detail(`Document ID: ${credentialDoc._id}`);

    return credentialDoc;
  } catch (error) {
    log.error(`Failed to save to MongoDB: ${error.message}`);
    throw error;
  }
}

// Test 3: Retrieve Credential from MongoDB
async function testRetrieveCredentialFromMongoDB() {
  log.step('Test 3: Retrieving Credential from MongoDB');
  
  try {
    const N8nCredentials = mongoose.model('N8nCredentials');
    
    const credential = await N8nCredentials.findOne({
      credentialType: 'mongoDb',
      isActive: true,
    }).sort({ createdAt: -1 });

    if (credential) {
      log.success('Credential found in MongoDB');
      log.detail(`Credential ID: ${credential.credentialId}`);
      log.detail(`Credential Name: ${credential.credentialName}`);
      log.detail(`Usage Count: ${credential.usageCount}`);
      log.detail(`Created: ${credential.createdAt}`);
      
      return credential;
    } else {
      log.warn('No credential found in MongoDB');
      return null;
    }
  } catch (error) {
    log.error(`Failed to retrieve from MongoDB: ${error.message}`);
    throw error;
  }
}

// Test 4: Use Backend API to Create and Store Credential
async function testBackendAPICredentialCreation() {
  log.step('Test 4: Using Backend API to Create and Store Credential');
  
  try {
    log.info('Sending request to backend API...');
    
    const response = await axios.post(
      `${BACKEND_URL}/api/credentials/mongodb`,
      {
        mongodbUri: MONGODB_URI,
        credentialName: `MongoDB-API-Test-${Date.now()}`,
        metadata: {
          testMode: true,
          createdBy: 'test-script',
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.success) {
      log.success('Credential created via backend API');
      log.detail(`Credential ID: ${response.data.data.credentialId}`);
      log.detail(`Credential Name: ${response.data.data.credentialName}`);
      log.detail(`Saved to MongoDB: ${response.data.data.savedToMongoDB}`);
      
      return response.data.data;
    } else {
      log.error('Backend API returned failure');
      return null;
    }
  } catch (error) {
    log.error(`Backend API request failed: ${error.message}`);
    if (error.response?.data) {
      log.detail(`API Error: ${JSON.stringify(error.response.data, null, 2)}`);
    }
    throw error;
  }
}

// Test 5: Get All Credentials via Backend API
async function testGetAllCredentials() {
  log.step('Test 5: Retrieving All Credentials via Backend API');
  
  try {
    const response = await axios.get(
      `${BACKEND_URL}/api/credentials`,
      {
        params: { type: 'mongoDb', active: 'true' },
      }
    );

    if (response.data.success) {
      log.success(`Found ${response.data.count} credentials`);
      
      response.data.data.forEach((cred, index) => {
        log.detail(`\n  ${index + 1}. ${cred.credentialName}`);
        log.detail(`     ID: ${cred.credentialId}`);
        log.detail(`     Type: ${cred.credentialType}`);
        log.detail(`     Usage: ${cred.usageCount} times`);
        log.detail(`     Created: ${new Date(cred.createdAt).toLocaleString()}`);
      });
      
      return response.data.data;
    } else {
      log.warn('No credentials found');
      return [];
    }
  } catch (error) {
    log.error(`Failed to retrieve credentials: ${error.message}`);
    throw error;
  }
}

// Test 6: Get Credential Stats
async function testGetCredentialStats() {
  log.step('Test 6: Getting Credential Statistics');
  
  try {
    const response = await axios.get(`${BACKEND_URL}/api/credentials/stats`);

    if (response.data.success) {
      const stats = response.data.data;
      log.success('Credential statistics retrieved');
      log.detail(`Total Credentials: ${stats.total}`);
      log.detail(`Active: ${stats.active}`);
      log.detail(`Inactive: ${stats.inactive}`);
      log.detail(`Total Usage: ${stats.totalUsage}`);
      
      if (stats.byType) {
        log.info('\nCredentials by Type:');
        Object.entries(stats.byType).forEach(([type, count]) => {
          log.detail(`  ${type}: ${count}`);
        });
      }
      
      if (stats.mostUsed && stats.mostUsed.length > 0) {
        log.info('\nMost Used Credentials:');
        stats.mostUsed.forEach((cred, index) => {
          log.detail(`  ${index + 1}. ${cred.credentialName} (${cred.usageCount} uses)`);
        });
      }
      
      return stats;
    }
  } catch (error) {
    log.error(`Failed to get stats: ${error.message}`);
    throw error;
  }
}

// Main test execution
async function runTests() {
  console.log('\n' + '='.repeat(70));
  console.log('  MongoDB Credential Storage Test Suite');
  console.log('='.repeat(70) + '\n');

  try {
    // Validate configuration
    validateConfig();

    // Test Mode Selection
    log.info('\nSelect test mode:');
    log.detail('1. Quick Test (Backend API only)');
    log.detail('2. Full Test (All tests)');
    log.detail('3. Direct n8n + MongoDB Test');
    
    // For automation, run Quick Test by default
    const testMode = process.argv[2] || '1';
    
    if (testMode === '1' || testMode === 'quick') {
      log.info('\n🚀 Running Quick Test (Backend API)\n');
      
      // Test 4: Backend API
      const apiResult = await testBackendAPICredentialCreation();
      
      // Wait a moment for data to be saved
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Test 5: Get all credentials
      await testGetAllCredentials();
      
      // Test 6: Get stats
      await testGetCredentialStats();
      
    } else if (testMode === '2' || testMode === 'full') {
      log.info('\n🚀 Running Full Test Suite\n');
      
      // Test 1-3: Direct n8n and MongoDB
      const { credentialId, credentialName } = await testDirectN8nCredentialCreation();
      await testSaveCredentialToMongoDB(credentialId, credentialName);
      await testRetrieveCredentialFromMongoDB();
      
      // Test 4-6: Backend API
      await testBackendAPICredentialCreation();
      await testGetAllCredentials();
      await testGetCredentialStats();
      
    } else if (testMode === '3' || testMode === 'direct') {
      log.info('\n🚀 Running Direct n8n + MongoDB Test\n');
      
      const { credentialId, credentialName } = await testDirectN8nCredentialCreation();
      await testSaveCredentialToMongoDB(credentialId, credentialName);
      await testRetrieveCredentialFromMongoDB();
    }

    // Success summary
    console.log('\n' + '='.repeat(70));
    log.success('All tests completed successfully!');
    console.log('='.repeat(70) + '\n');
    
    log.info('Next Steps:');
    log.detail('1. Check n8n credentials: ' + N8N_HOST + '/credentials');
    log.detail('2. Check MongoDB collection: N8nCredentials');
    log.detail('3. Use stored credentials in workflows');
    log.detail('4. View stats at: ' + BACKEND_URL + '/api/credentials/stats');
    
  } catch (error) {
    console.log('\n' + '='.repeat(70));
    log.error('Test suite failed!');
    console.log('='.repeat(70) + '\n');
    log.error(`Error: ${error.message}`);
    process.exit(1);
  } finally {
    // Cleanup
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      log.info('\nMongoDB connection closed');
    }
  }
}

// Run tests
if (require.main === module) {
  runTests().catch(error => {
    log.error(`Unhandled error: ${error.message}`);
    process.exit(1);
  });
}

module.exports = { runTests };

