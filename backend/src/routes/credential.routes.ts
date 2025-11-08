import { Router } from 'express';
import credentialController from '../controllers/credential.controller';

const router = Router();

/**
 * Credential Management Routes
 * Base path: /api/credentials
 */

// Create MongoDB credential in n8n and save to MongoDB
router.post('/mongodb', credentialController.createMongoDBCredential.bind(credentialController));

// Get all credentials with optional filters
router.get('/', credentialController.getAllCredentials.bind(credentialController));

// Get credential usage statistics
router.get('/stats', credentialController.getCredentialStats.bind(credentialController));

// Get a specific credential by type
router.get('/:credentialType', credentialController.getCredential.bind(credentialController));

// Deactivate a credential
router.patch('/:credentialId/deactivate', credentialController.deactivateCredential.bind(credentialController));

// Test workflow creation with stored credentials
router.post('/test-workflow', credentialController.testWorkflowWithStoredCredentials.bind(credentialController));

export default router;

