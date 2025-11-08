import { Request, Response } from 'express';
import n8nService from '../services/n8n.service';
import N8nCredentials from '../models/N8nCredentials';

/**
 * Controller for managing n8n credentials stored in MongoDB
 */
export class CredentialController {
  /**
   * Create a MongoDB credential in n8n and save to MongoDB
   * POST /api/credentials/mongodb
   * 
   * Body: {
   *   mongodbUri: string (required),
   *   credentialName?: string,
   *   metadata?: any
   * }
   */
  async createMongoDBCredential(req: Request, res: Response): Promise<void> {
    try {
      const { mongodbUri, credentialName, metadata } = req.body;

      if (!mongodbUri) {
        res.status(400).json({
          success: false,
          error: 'mongodbUri is required',
        });
        return;
      }

      console.log('📝 Creating MongoDB credential via API...');
      const result = await n8nService.createMongoDBCredentialAndStore(
        mongodbUri,
        credentialName,
        metadata
      );

      res.status(201).json({
        success: true,
        message: 'MongoDB credential created and saved successfully',
        data: result,
      });
    } catch (error: any) {
      console.error('Error in createMongoDBCredential:', error.message);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create MongoDB credential',
      });
    }
  }

  /**
   * Get a specific credential from MongoDB storage
   * GET /api/credentials/:credentialType
   * 
   * Query params:
   *   - name: Optional credential name to search for
   */
  async getCredential(req: Request, res: Response): Promise<void> {
    try {
      const { credentialType } = req.params;
      const { name } = req.query;

      console.log(`🔍 Fetching ${credentialType} credential...`);
      const credential = await n8nService.getCredentialFromMongoDB(
        credentialType,
        name as string | undefined
      );

      if (!credential) {
        res.status(404).json({
          success: false,
          error: `No ${credentialType} credential found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          credentialId: credential.credentialId,
          credentialName: credential.credentialName,
          credentialType: credential.credentialType,
          description: credential.description,
          metadata: credential.metadata,
          isActive: credential.isActive,
          usageCount: credential.usageCount,
          lastUsed: credential.lastUsed,
          createdAt: credential.createdAt,
        },
      });
    } catch (error: any) {
      console.error('Error in getCredential:', error.message);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve credential',
      });
    }
  }

  /**
   * Get all credentials from MongoDB storage
   * GET /api/credentials
   * 
   * Query params:
   *   - type: Optional credential type filter
   *   - active: Optional active status filter (true/false)
   */
  async getAllCredentials(req: Request, res: Response): Promise<void> {
    try {
      const { type, active } = req.query;

      const filters: any = {};
      if (type) filters.credentialType = type as string;
      if (active !== undefined) filters.isActive = active === 'true';

      console.log('📋 Fetching all credentials with filters:', filters);
      const credentials = await n8nService.getAllCredentialsFromMongoDB(filters);

      res.status(200).json({
        success: true,
        count: credentials.length,
        data: credentials.map(cred => ({
          credentialId: cred.credentialId,
          credentialName: cred.credentialName,
          credentialType: cred.credentialType,
          description: cred.description,
          metadata: cred.metadata,
          isActive: cred.isActive,
          usageCount: cred.usageCount,
          lastUsed: cred.lastUsed,
          createdAt: cred.createdAt,
        })),
      });
    } catch (error: any) {
      console.error('Error in getAllCredentials:', error.message);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve credentials',
      });
    }
  }

  /**
   * Deactivate a credential in MongoDB storage
   * PATCH /api/credentials/:credentialId/deactivate
   */
  async deactivateCredential(req: Request, res: Response): Promise<void> {
    try {
      const { credentialId } = req.params;

      console.log('⏸️  Deactivating credential:', credentialId);
      await n8nService.deactivateCredentialInMongoDB(credentialId);

      res.status(200).json({
        success: true,
        message: 'Credential deactivated successfully',
      });
    } catch (error: any) {
      console.error('Error in deactivateCredential:', error.message);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to deactivate credential',
      });
    }
  }

  /**
   * Test workflow creation with stored credentials
   * POST /api/credentials/test-workflow
   * 
   * Body: {
   *   userEmail: string,
   *   accessToken: string,
   *   refreshToken: string,
   *   azureOpenAIKey: string,
   *   azureOpenAIEndpoint: string,
   *   azureOpenAIModel: string,
   *   mongodbUri: string,
   *   aiPrompt?: string
   * }
   */
  async testWorkflowWithStoredCredentials(req: Request, res: Response): Promise<void> {
    try {
      const config = req.body;

      // Validate required fields
      const requiredFields = [
        'userEmail',
        'accessToken',
        'refreshToken',
        'azureOpenAIKey',
        'azureOpenAIEndpoint',
        'azureOpenAIModel',
        'mongodbUri',
      ];

      const missingFields = requiredFields.filter(field => !config[field]);
      if (missingFields.length > 0) {
        res.status(400).json({
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`,
        });
        return;
      }

      console.log('🧪 Testing workflow creation with stored credentials...');
      const result = await n8nService.createWorkflowWithStoredCredentials(config);

      res.status(201).json({
        success: true,
        message: 'Workflow created successfully using stored credentials',
        data: result,
      });
    } catch (error: any) {
      console.error('Error in testWorkflowWithStoredCredentials:', error.message);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create workflow',
      });
    }
  }

  /**
   * Get credential usage statistics
   * GET /api/credentials/stats
   */
  async getCredentialStats(req: Request, res: Response): Promise<void> {
    try {
      const allCredentials = await N8nCredentials.find({});

      const stats = {
        total: allCredentials.length,
        active: allCredentials.filter(c => c.isActive).length,
        inactive: allCredentials.filter(c => !c.isActive).length,
        byType: {} as Record<string, number>,
        totalUsage: allCredentials.reduce((sum, c) => sum + c.usageCount, 0),
        mostUsed: allCredentials
          .sort((a, b) => b.usageCount - a.usageCount)
          .slice(0, 5)
          .map(c => ({
            credentialName: c.credentialName,
            credentialType: c.credentialType,
            usageCount: c.usageCount,
            lastUsed: c.lastUsed,
          })),
      };

      // Count by type
      allCredentials.forEach(cred => {
        stats.byType[cred.credentialType] = (stats.byType[cred.credentialType] || 0) + 1;
      });

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      console.error('Error in getCredentialStats:', error.message);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve credential stats',
      });
    }
  }
}

export default new CredentialController();

