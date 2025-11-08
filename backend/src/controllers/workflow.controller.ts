import { Request, Response, NextFunction } from 'express';
import n8nService from '../services/n8n.service';
import googleAuthService from '../services/googleAuth.service';
import UserCredentials from '../models/UserCredentials';
import AIPrompt from '../models/AIPrompt';

export class WorkflowController {
  /**
   * Start workflow for a user
   */
  async startWorkflow(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, aiPromptId } = req.body;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      // Get user credentials
      const userCreds = await UserCredentials.findOne({ email, isActive: true });
      
      if (!userCreds) {
        return res.status(404).json({
          success: false,
          message: 'User credentials not found. Please authenticate first.',
        });
      }

      // Check if workflow already exists
      if (userCreds.workflowId) {
        try {
          // Check if workflow exists in n8n
          const workflowStatus = await n8nService.getWorkflowStatus(userCreds.workflowId);
          
          // If workflow exists but is inactive, activate it
          if (!workflowStatus.active) {
            await n8nService.activateWorkflow(userCreds.workflowId);
            return res.json({
              success: true,
              message: 'Existing workflow activated successfully',
              data: {
                workflowId: userCreds.workflowId,
                email,
              },
            });
          }
          
          // If workflow is already active
          return res.status(400).json({
            success: false,
            message: 'Workflow is already active for this user',
            data: {
              workflowId: userCreds.workflowId,
              active: true,
            },
          });
        } catch (error) {
          // If workflow doesn't exist in n8n but ID is in database, clear it and create new one
          console.log('Workflow not found in n8n, will create new one');
          userCreds.workflowId = undefined;
          userCreds.n8nCredentials = undefined;
          await userCreds.save();
          // Continue to create new workflow
        }
      }

      // Get AI prompt if specified
      let aiPrompt: string | undefined;
      if (aiPromptId) {
        const promptDoc = await AIPrompt.findOne({ _id: aiPromptId, userEmail: email });
        if (promptDoc) {
          aiPrompt = promptDoc.prompt;
        }
      } else {
        // Get default prompt
        const defaultPrompt = await AIPrompt.findOne({ userEmail: email, isDefault: true });
        if (defaultPrompt) {
          aiPrompt = defaultPrompt.prompt;
        }
      }

      // Get valid access token
      const accessToken = await googleAuthService.instance.getValidAccessToken(email);

      // Create workflow with Azure OpenAI integration
      // Pass existing credentials if available for reuse
      const { workflowId, gmailCredentialId, mongoCredentialId } = await n8nService.createWorkflow(
        {
          userEmail: email,
          accessToken,
          refreshToken: userCreds.refreshToken,
          aiPrompt: aiPrompt || 'Analyze this email and categorize it. Extract: category, priority, sentiment, summary, and key action items.',
          azureOpenAIKey: process.env.AZURE_OPENAI_API_KEY || '',
          azureOpenAIEndpoint: process.env.AZURE_OPENAI_ENDPOINT || '',
          azureOpenAIModel: process.env.AZURE_OPENAI_MODEL || 'gpt-4.1-mini',
          mongodbUri: process.env.MONGODB_URI || '',
        },
        userCreds.n8nCredentials // Reuse existing credentials if available
      );

      // Update user credentials with workflow ID and credential IDs BEFORE activation
      userCreds.workflowId = workflowId;
      userCreds.n8nCredentials = {
        gmailCredentialId,
        mongoCredentialId,
      };
      await userCreds.save();

      // Try to activate workflow (non-blocking)
      try {
        await n8nService.activateWorkflow(workflowId);
        res.json({
          success: true,
          message: 'Workflow created and activated successfully',
          data: {
            workflowId,
            email,
            activated: true,
          },
        });
      } catch (activationError) {
        // Workflow created but not activated - still return success
        console.log('Workflow created but not activated automatically');
        res.json({
          success: true,
          message: 'Workflow created successfully. Please activate it manually in n8n UI.',
          data: {
            workflowId,
            email,
            activated: false,
            activationUrl: `${process.env.N8N_HOST}/workflow/${workflowId}`,
          },
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * Stop workflow for a user
   */
  async stopWorkflow(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      // Get user credentials
      const userCreds = await UserCredentials.findOne({ email, isActive: true });
      
      if (!userCreds || !userCreds.workflowId) {
        return res.status(404).json({
          success: false,
          message: 'No active workflow found for this user',
        });
      }

      // Deactivate and delete workflow
      await n8nService.deactivateWorkflow(userCreds.workflowId);
      await n8nService.deleteWorkflow(userCreds.workflowId);

      // DO NOT delete credentials from n8n - they can be reused
      // Credentials (Gmail OAuth and MongoDB) are preserved for future workflows
      console.log('✓ Preserving n8n credentials for reuse');
      console.log('  - Gmail credential:', userCreds.n8nCredentials?.gmailCredentialId);
      console.log('  - MongoDB credential:', userCreds.n8nCredentials?.mongoCredentialId);

      // Remove workflow ID from user record but keep credentials for reuse
      userCreds.workflowId = undefined;
      // Keep n8nCredentials so they can be reused in future workflows
      await userCreds.save();

      res.json({
        success: true,
        message: 'Workflow stopped and deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get workflow status
   */
  async getWorkflowStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.query;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email parameter is required',
        });
      }

      // Get user credentials
      const userCreds = await UserCredentials.findOne({ 
        email: email as string, 
        isActive: true 
      });
      
      if (!userCreds || !userCreds.workflowId) {
        return res.json({
          success: true,
          data: {
            hasWorkflow: false,
            email,
          },
        });
      }

      // Get workflow status from n8n
      const workflowStatus = await n8nService.getWorkflowStatus(userCreds.workflowId);

      res.json({
        success: true,
        data: {
          hasWorkflow: true,
          workflowId: userCreds.workflowId,
          email,
          active: workflowStatus.active,
          name: workflowStatus.name,
          createdAt: workflowStatus.createdAt,
          updatedAt: workflowStatus.updatedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get workflow executions
   */
  async getWorkflowExecutions(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, limit = 10 } = req.query;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email parameter is required',
        });
      }

      // Get user credentials
      const userCreds = await UserCredentials.findOne({ 
        email: email as string, 
        isActive: true 
      });
      
      if (!userCreds || !userCreds.workflowId) {
        return res.status(404).json({
          success: false,
          message: 'No active workflow found for this user',
        });
      }

      // Get workflow executions from n8n
      const executions = await n8nService.getWorkflowExecutions(
        userCreds.workflowId,
        parseInt(limit as string)
      );

      res.json({
        success: true,
        data: executions,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Restart workflow (stop and start)
   */
  async restartWorkflow(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, aiPromptId } = req.body;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      // Stop existing workflow
      await this.stopWorkflow(req, res, next);

      // Start new workflow
      await this.startWorkflow(req, res, next);
    } catch (error) {
      next(error);
    }
  }
}

export default new WorkflowController();

