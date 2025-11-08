import axios, { AxiosInstance } from 'axios';
import createGmailAzureWorkflow from '../templates/gmail-workflow-azure.template';
import createSimpleGmailWorkflow from '../templates/gmail-workflow-simple.template';
import createWorkflowWithCredentials from '../templates/gmail-workflow-with-credentials.template';
import N8nCredentials, { IN8nCredentials } from '../models/N8nCredentials';
import { getMongoDBCredentialId, getAzureOpenAICredentialId } from '../config/defaultCredentials';

export interface WorkflowConfig {
  userEmail: string;
  accessToken: string;
  refreshToken: string;
  aiPrompt?: string;
  azureOpenAIKey: string;
  azureOpenAIEndpoint: string;
  azureOpenAIModel: string;
  mongodbUri: string;
}

export interface CreateCredentialResult {
  credentialId: string;
  credentialName: string;
  credentialType: string;
  savedToMongoDB: boolean;
}

export class N8nService {
  private client: AxiosInstance;
  private webClient: AxiosInstance; // For cookie-based web requests
  private baseUrl: string;
  private sessionCookie: string | null = null;

  constructor() {
    this.baseUrl = process.env.N8N_HOST || 'http://localhost:5678';
    
    // Validate n8n configuration
    if (!process.env.N8N_API_KEY) {
      console.error('⚠️  WARNING: N8N_API_KEY is not set in environment variables!');
    } else {
      console.log('✓ N8N_API_KEY is configured');
    }
    
    console.log('✓ n8n Host:', this.baseUrl);
    console.log('✓ n8n API Base:', `${this.baseUrl}/api/v1`);
    
    // API client with API key
    this.client = axios.create({
      baseURL: `${this.baseUrl}/api/v1`,
      headers: {
        'X-N8N-API-KEY': process.env.N8N_API_KEY || '',
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 seconds timeout
    });

    // Web client for cookie-based authentication
    this.webClient = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      timeout: 30000,
      withCredentials: true, // Important for cookies
      maxRedirects: 5,
      validateStatus: (status) => status >= 200 && status < 300, // Only accept 2xx responses
    });
  }

  /**
   * Login to n8n using username/password and store session cookie
   */
  async loginWithCredentials(email: string, password: string): Promise<boolean> {
    try {
      console.log('🔐 Logging in to n8n with credentials...');
      
      const loginData = {
        emailOrLdapLoginId: email,
        password: password,
      };
      
      const response = await this.webClient.post('/rest/login', loginData);

      // Extract cookies from response - try multiple ways
      let cookies = response.headers['set-cookie'];
      
      // If set-cookie is not found, try uppercase
      if (!cookies) {
        cookies = response.headers['Set-Cookie'];
      }
      
      // Also check raw headers if available
      if (!cookies && (response as any).rawHeaders) {
        const rawHeaders = (response as any).rawHeaders;
        for (let i = 0; i < rawHeaders.length; i += 2) {
          if (rawHeaders[i].toLowerCase() === 'set-cookie') {
            cookies = [rawHeaders[i + 1]];
            break;
          }
        }
      }

      if (cookies && cookies.length > 0) {
        this.sessionCookie = cookies.join('; ');
        console.log('✅ Logged in successfully, session cookie stored');
        return true;
      }

      console.error('❌ No session cookie received in response headers');
      return false;
    } catch (error: any) {
      console.error('❌ Login request failed:', error.response?.data?.message || error.message);
      return false;
    }
  }

  /**
   * Check if we have a valid session
   */
  private async ensureSession(): Promise<boolean> {
    if (this.sessionCookie) {
      return true;
    }

    // Try to login with credentials from environment
    const email = process.env.N8N_USERNAME || process.env.N8N_EMAIL;
    const password = process.env.N8N_PASSWORD;

    if (email && password) {
      return await this.loginWithCredentials(email, password);
    }

    console.warn('⚠️  No session cookie and no N8N_USERNAME/N8N_PASSWORD in environment');
    return false;
  }

  /**
   * Create a new workflow in n8n with Azure OpenAI
   * Automatically creates or reuses credentials for the user's email
   */
  async createWorkflow(config: WorkflowConfig, existingCredentials?: { gmailCredentialId?: string; mongoCredentialId?: string }): Promise<{ workflowId: string; gmailCredentialId: string; mongoCredentialId: string }> {
    let finalWorkflow: any = null;
    
    try {
      let gmailCredentialId: string;
      let mongoCredentialId: string;
      
      // Priority 1: Check environment variables for manual credential IDs
      const manualGmailCredId = process.env.N8N_GMAIL_CREDENTIAL_ID;
      const manualMongoCredId = process.env.N8N_MONGODB_CREDENTIAL_ID;
      
      // Step 1: Get or create Gmail OAuth2 credentials
      if (manualGmailCredId) {
        console.log('✓ Using manual Gmail credential from .env:', manualGmailCredId);
        gmailCredentialId = manualGmailCredId;
      } else if (existingCredentials?.gmailCredentialId) {
        console.log(`✓ Reusing existing Gmail credential for ${config.userEmail}:`, existingCredentials.gmailCredentialId);
        gmailCredentialId = existingCredentials.gmailCredentialId;
      } else {
        console.log(`Creating new Gmail credential for ${config.userEmail}...`);
        gmailCredentialId = await this.createOrFindGmailCredentials(config);
      }
      
      // Step 2: Always use default MongoDB credentials
      mongoCredentialId = getMongoDBCredentialId();
      console.log('✓ Using default MongoDB credential:', mongoCredentialId);
      
      // Step 3: Generate workflow from template with credentials
      console.log('Generating workflow from template...');
      const workflowData = createWorkflowWithCredentials({
        ...config,
        mongoCredentialId,
      });
      
      // Step 4: Replace placeholder Gmail credential ID
      const workflowJson = JSON.stringify(workflowData)
        .replace(/\{\{GMAIL_CREDENTIAL_ID\}\}/g, gmailCredentialId);
      
      finalWorkflow = JSON.parse(workflowJson);
      
      // Step 6: Create workflow in n8n
      console.log('Creating workflow in n8n...');
      console.log('Workflow payload:', JSON.stringify(finalWorkflow, null, 2));
      const response = await this.client.post('/workflows', finalWorkflow);
      console.log('✅ Workflow created with ID:', response.data.id);
      
      return {
        workflowId: response.data.id,
        gmailCredentialId,
        mongoCredentialId,
      };
    } catch (error: any) {
      console.error('❌ Error creating n8n workflow:');
      console.error('Status:', error.response?.status);
      console.error('Status Text:', error.response?.statusText);
      console.error('n8n Error Response:', JSON.stringify(error.response?.data, null, 2));
      if (finalWorkflow) {
        console.error('Request payload was:', JSON.stringify(finalWorkflow, null, 2));
      }
      throw new Error(`Failed to create n8n workflow: ${error.response?.data?.message || error.message}`);
    }
  }
  
  /**
   * Create or find existing Gmail credentials for a user
   */
  private async createOrFindGmailCredentials(config: WorkflowConfig): Promise<string> {
    // Try to find existing credential by listing all credentials
    try {
      const existingCred = await this.findCredentialByName(`Gmail - ${config.userEmail}`);
      if (existingCred) {
        console.log('✓ Found existing Gmail credential:', existingCred.id);
        return existingCred.id;
      }
    } catch (error) {
      console.log('No existing Gmail credential found, will create new one');
    }
    
    // Create new credential
    return await this.createGmailCredentials(config);
  }

  /**
   * Create Gmail credential in n8n and store in MongoDB
   * Public method for use after OAuth callback
   * 
   * Strategy:
   * 1. Check MongoDB for existing credential
   * 2. Check for manually created credential in n8n by name pattern
   * 3. If found, link it; if not, try to create (may fail)
   * 4. Fall back to default credential from env
   * 
   * @param email - User's email address
   * @param accessToken - Google OAuth access token
   * @param refreshToken - Google OAuth refresh token
   * @param expiryDate - Token expiry timestamp
   * @returns Object with credential ID and creation status
   */
  async createGmailCredentialAndStore(
    email: string,
    accessToken: string,
    refreshToken: string,
    expiryDate?: number
  ): Promise<CreateCredentialResult & { wasReused: boolean; wasManual?: boolean }> {
    const credentialName = `Gmail - ${email}`;
    
    try {
      console.log(`🔍 Checking for existing Gmail credential for ${email}...`);
      
      // Step 1: Check if we have this credential in MongoDB
      const existingInMongo = await N8nCredentials.findOne({
        credentialName,
        credentialType: { $in: ['gmailOAuth2', 'googleOAuth2Api', 'google'] },
        isActive: true,
      }).sort({ createdAt: -1 });

      if (existingInMongo) {
        console.log(`📋 Found credential in MongoDB: ${existingInMongo.credentialId}`);
        
        // Verify it still exists in n8n
        const existsInN8n = await this.verifyCredentialExists(existingInMongo.credentialId);
        
        if (existsInN8n) {
          console.log(`✅ Credential is valid in n8n, reusing: ${existingInMongo.credentialId}`);
          // Update usage
          existingInMongo.usageCount += 1;
          existingInMongo.lastUsed = new Date();
          await existingInMongo.save();
          
          return {
            credentialId: existingInMongo.credentialId,
            credentialName: existingInMongo.credentialName,
            credentialType: existingInMongo.credentialType,
            savedToMongoDB: true,
            wasReused: true,
          };
        } else {
          console.log(`⚠️  Credential not found in n8n, will search for manual credential`);
          // Mark old one as inactive
          existingInMongo.isActive = false;
          await existingInMongo.save();
        }
      }

      // Step 2: Search for manually created credential in n8n
      console.log(`🔍 Searching for manually created credential in n8n...`);
      const manualCred = await this.findCredentialByName(credentialName);
      
      if (manualCred && manualCred.id) {
        console.log(`✅ Found manually created credential: ${manualCred.id}`);
        
        // Verify it exists
        const existsInN8n = await this.verifyCredentialExists(manualCred.id);
        
        if (existsInN8n) {
          console.log(`💾 Linking manual credential to user in MongoDB...`);
          
          // Save to MongoDB
          const credentialDoc = new N8nCredentials({
            credentialId: manualCred.id,
            credentialName: manualCred.name || credentialName,
            credentialType: manualCred.type || 'manual',
            description: `Manually created Gmail credential for ${email}`,
            metadata: {
              email,
              environment: process.env.NODE_ENV || 'development',
              createdBy: 'manual-link',
              linkedAt: new Date().toISOString(),
            },
            isActive: true,
            usageCount: 0,
          });

          await credentialDoc.save();
          console.log(`✅ Manual credential linked and saved to MongoDB`);

          return {
            credentialId: manualCred.id,
            credentialName: manualCred.name || credentialName,
            credentialType: manualCred.type || 'manual',
            savedToMongoDB: true,
            wasReused: true,
            wasManual: true,
          };
        }
      }

      // Step 3: Try to create new credential in n8n
      console.log(`📝 Attempting to create new Gmail credential in n8n for ${email}...`);
      
      try {
        const config: WorkflowConfig = {
          userEmail: email,
          accessToken,
          refreshToken,
          aiPrompt: '',
          azureOpenAIKey: process.env.AZURE_OPENAI_KEY || '',
          azureOpenAIEndpoint: process.env.AZURE_OPENAI_ENDPOINT || '',
          azureOpenAIModel: process.env.AZURE_OPENAI_MODEL || 'gpt-4',
          mongodbUri: process.env.MONGODB_URI || '',
        };

        let credentialId: string;
        let credentialType = 'gmailOAuth2';

        // Try new REST API method first (cookie-based, matches n8n UI)
        try {
          console.log('🆕 Trying new REST API method (cookie-based)...');
          credentialId = await this.createGmailCredentialsViaREST(config);
          console.log(`✅ Gmail credential created via REST API: ${credentialId}`);
        } catch (restError: any) {
          console.log(`⚠️  REST API method failed: ${restError.message}`);
          console.log('🔄 Falling back to legacy API method...');
          
          // Fall back to old API method
          credentialId = await this.createGmailCredentials(config);
          console.log(`✅ Gmail credential created via legacy API: ${credentialId}`);
          
          // Determine the credential type that worked
          const credentialInN8n = await this.findCredentialByName(credentialName);
          credentialType = credentialInN8n?.type || 'googleOAuth2Api';
        }

        // Save to MongoDB
        console.log(`💾 Saving credential info to MongoDB...`);
        const credentialDoc = new N8nCredentials({
          credentialId,
          credentialName,
          credentialType,
          description: `Gmail OAuth2 credential for ${email}`,
          metadata: {
            email,
            environment: process.env.NODE_ENV || 'development',
            createdBy: 'oauth-callback-automatic',
          },
          isActive: true,
          usageCount: 0,
        });

        await credentialDoc.save();
        console.log(`✅ Credential info saved to MongoDB`);

        return {
          credentialId,
          credentialName,
          credentialType,
          savedToMongoDB: true,
          wasReused: false,
        };
      } catch (createError: any) {
        console.log(`⚠️  Could not create credential: ${createError.message}`);
        
        // Step 4: Fall back to default credential from env
        const defaultCredId = process.env.N8N_GMAIL_CREDENTIAL_ID;
        
        if (defaultCredId) {
          console.log(`ℹ️  Using default Gmail credential from env: ${defaultCredId}`);
          
          return {
            credentialId: defaultCredId,
            credentialName: 'Default Gmail Credential',
            credentialType: 'default',
            savedToMongoDB: false,
            wasReused: true,
            wasManual: true,
          };
        }
        
        throw createError;
      }
    } catch (error: any) {
      console.error('❌ Error managing Gmail credential:', error.message);
      throw new Error(
        `Failed to create or link Gmail credential: ${error.message}`
      );
    }
  }
  
  /**
   * Create or find existing MongoDB credentials
   */
  private async createOrFindMongoDBCredentials(config: WorkflowConfig): Promise<string> {
    // Try to find existing MongoDB credential
    try {
      const existingCred = await this.findCredentialByName('MongoDB - Email Parser');
      if (existingCred) {
        console.log('✓ Found existing MongoDB credential:', existingCred);
        return existingCred;
      }
    } catch (error) {
      console.log('No existing MongoDB credential found, will create new one');
    }
    
    // Create new credential
    return await this.createMongoDBCredentials(config);
  }
  
  /**
   * Find credential by name - returns full credential object
   */
  async findCredentialByName(name: string): Promise<any | null> {
    try {
      const response = await this.client.get('/credentials');
      const credentials = response.data.data || response.data;
      
      if (Array.isArray(credentials)) {
        const found = credentials.find((cred: any) => cred.name?.includes(name));
        return found || null;
      }
      return null;
    } catch (error) {
      console.error('Error finding credential by name:', error);
      return null;
    }
  }

  /**
   * Verify if a credential exists and is valid in n8n
   */
  async verifyCredentialExists(credentialId: string): Promise<boolean> {
    try {
      const response = await this.client.get(`/credentials/${credentialId}`);
      return response.status === 200 && response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return false;
      }
      console.error('Error verifying credential:', error.message);
      return false;
    }
  }

  /**
   * List all available credential types in n8n
   */
  async listCredentialTypes(): Promise<any[]> {
    try {
      const response = await this.client.get('/credential-types');
      return response.data || [];
    } catch (error: any) {
      console.error('Error listing credential types:', error.message);
      return [];
    }
  }

  /**
   * Get the current project ID from n8n
   * This is required for creating credentials via REST API
   */
  async getProjectId(): Promise<string | null> {
    try {
      // Try to get current user/project info
      const response = await this.webClient.get('/rest/settings', {
        headers: {
          'Cookie': this.sessionCookie || '',
        },
      });
      
      // Project ID might be in settings or we can use a default
      const projectId = response.data?.projectId || response.data?.defaultProjectId;
      
      if (projectId) {
        console.log('📋 Found project ID:', projectId);
        return projectId;
      }
      
      // If not available, try to get it from workflows endpoint
      const workflowsResponse = await this.webClient.get('/rest/workflows', {
        headers: {
          'Cookie': this.sessionCookie || '',
        },
      });
      
      if (workflowsResponse.data?.data?.[0]?.projectId) {
        const workflowProjectId = workflowsResponse.data.data[0].projectId;
        console.log('📋 Found project ID from workflow:', workflowProjectId);
        return workflowProjectId;
      }
      
      console.warn('⚠️  Could not determine project ID, using default');
      return null;
    } catch (error: any) {
      console.error('Error getting project ID:', error.message);
      return null;
    }
  }

  /**
   * Activate a workflow using cookie-based authentication (Web API)
   */
  private async activateWorkflowWithCookie(workflowId: string): Promise<void> {
    console.log('🍪 Attempting cookie-based activation...');
    
    // Ensure we have a session
    const hasSession = await this.ensureSession();
    if (!hasSession) {
      throw new Error('Could not establish authenticated session');
    }

    // Get the workflow using REST API
    const workflowResponse = await this.webClient.get(`/rest/workflows/${workflowId}`, {
      headers: {
        'Cookie': this.sessionCookie!,
      },
    });

    const workflow = workflowResponse.data?.data || workflowResponse.data;
    
    if (!workflow || !workflow.versionId) {
      throw new Error('Could not retrieve workflow versionId');
    }

    console.log(`Workflow versionId: ${workflow.versionId}`);

    // Activate using REST API PATCH endpoint
    await this.webClient.patch(
      `/rest/workflows/${workflowId}`,
      {
        versionId: workflow.versionId,
        active: true,
      },
      {
        headers: {
          'Cookie': this.sessionCookie!,
        },
      }
    );

    console.log('✅ Workflow activated successfully via cookie authentication');
  }

  /**
   * Activate a workflow
   * Tries cookie-based authentication first, falls back to API key if needed
   */
  async activateWorkflow(workflowId: string): Promise<void> {
    console.log('Activating workflow...');
    console.log('Workflow ID:', workflowId);
    
    // Try cookie-based activation first
    try {
      await this.activateWorkflowWithCookie(workflowId);
      return; // Success!
    } catch (cookieError: any) {
      console.log('Cookie-based activation failed, trying API key method...');
      console.log('Cookie error:', cookieError.message);
    }

    // Fallback to API key method
    try {
      console.log('Fetching workflow details via API...');
      const workflowResponse = await this.client.get(`/workflows/${workflowId}`);
      console.log('Workflow response status:', workflowResponse.status);
      
      const workflow = workflowResponse.data?.data || workflowResponse.data;
      console.log('Workflow data keys:', Object.keys(workflow || {}));
      console.log('Workflow versionId:', workflow?.versionId);
      
      if (!workflow || !workflow.versionId) {
        console.error('Workflow object:', JSON.stringify(workflow, null, 2));
        throw new Error('Could not retrieve workflow versionId');
      }
      
      console.log(`Using versionId: ${workflow.versionId}`);
      
      // Clean workflow object - remove read-only fields that n8n doesn't accept in PUT
      const cleanedWorkflow = {
        name: workflow.name,
        nodes: workflow.nodes,
        connections: workflow.connections,
        settings: workflow.settings,
        active: true, // Activate the workflow
        versionId: workflow.versionId, // Required for version control
      };
      
      console.log('Activating workflow with PUT method...');
      console.log('Cleaned workflow keys:', Object.keys(cleanedWorkflow));
      
      const activateResponse = await this.client.put(`/workflows/${workflowId}`, cleanedWorkflow);
      console.log('Activation response status:', activateResponse.status);
      console.log('✅ Workflow activated successfully via API key');
    } catch (error: any) {
      console.error('❌ Error activating workflow');
      console.error('Error message:', error.message);
      console.error('Response status:', error.response?.status);
      console.error('Response data:', JSON.stringify(error.response?.data, null, 2));
      console.error('Request config:', {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data,
      });
      console.warn('\n⚠️  Workflow created but could not be auto-activated.');
      console.warn('Please activate it manually in n8n UI:');
      console.warn(`   ${this.baseUrl}/workflow/${workflowId}`);
      console.warn('   Click the "Active" toggle in the top right\n');
      
      // Throw so controller knows activation failed
      throw error;
    }
  }

  /**
   * Deactivate a workflow
   */
  async deactivateWorkflow(workflowId: string): Promise<void> {
    try {
      // First check if workflow exists and is active
      const status = await this.getWorkflowStatus(workflowId);
      
      if (!status || !status.hasWorkflow) {
        console.log('⚠️  Workflow not found, nothing to deactivate');
        return;
      }
      
      if (!status.active) {
        console.log('ℹ️  Workflow is already inactive');
        return;
      }
      
      console.log('Deactivating workflow...');
      
      // Get the workflow to retrieve its current state
      const workflowResponse = await this.client.get(`/workflows/${workflowId}`);
      const workflow = workflowResponse.data?.data || workflowResponse.data;
      
      if (!workflow || !workflow.versionId) {
        throw new Error('Could not retrieve workflow versionId');
      }
      
      // Clean workflow object - remove read-only fields that n8n doesn't accept in PUT
      const cleanedWorkflow = {
        name: workflow.name,
        nodes: workflow.nodes,
        connections: workflow.connections,
        settings: workflow.settings,
        active: false, // Deactivate the workflow
        versionId: workflow.versionId, // Required for version control
      };
      
      await this.client.put(`/workflows/${workflowId}`, cleanedWorkflow);
      
      console.log('✅ Workflow deactivated successfully');
    } catch (error: any) {
      // If 404, workflow might already be inactive - don't throw error
      if (error.response?.status === 404) {
        console.log('ℹ️  Workflow already inactive (404 response)');
        return;
      }
      
      console.error('❌ Error deactivating workflow:', error.response?.data || error.message);
      console.error('Status:', error.response?.status);
      throw new Error(`Failed to deactivate workflow: ${error.message}`);
    }
  }

  /**
   * Delete a workflow
   */
  async deleteWorkflow(workflowId: string): Promise<void> {
    try {
      await this.client.delete(`/workflows/${workflowId}`);
    } catch (error: any) {
      console.error('Error deleting workflow:', error.response?.data || error.message);
      throw new Error(`Failed to delete workflow: ${error.message}`);
    }
  }

  /**
   * Get workflow status
   */
  async getWorkflowStatus(workflowId: string): Promise<any> {
    try {
      const response = await this.client.get(`/workflows/${workflowId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error getting workflow status:', error.response?.data || error.message);
      throw new Error(`Failed to get workflow status: ${error.message}`);
    }
  }

  /**
   * Get workflow executions
   */
  async getWorkflowExecutions(workflowId: string, limit = 10): Promise<any> {
    try {
      const response = await this.client.get('/executions', {
        params: {
          workflowId,
          limit,
        },
      });
      return response.data;
    } catch (error: any) {
      console.error('Error getting workflow executions:', error.response?.data || error.message);
      throw new Error(`Failed to get workflow executions: ${error.message}`);
    }
  }

  /**
   * Create Gmail credential via REST API (Cookie-based, two-step process)
   * Step 1: Create credential with client ID/Secret
   * Step 2: Update with OAuth tokens
   * This matches exactly what the n8n UI does
   */
  private async createGmailCredentialsViaREST(config: WorkflowConfig): Promise<string> {
    const credentialName = `Gmail - ${config.userEmail}`;
    
    try {
      console.log('🔐 Creating Gmail credential via REST API (cookie-based)...');
      
      // Ensure we have a session
      const hasSession = await this.ensureSession();
      if (!hasSession) {
        throw new Error('No authenticated session available');
      }

      // Get project ID
      const projectId = await this.getProjectId();
      if (!projectId) {
        console.warn('⚠️  No project ID found, credential creation may fail');
      }

      // Step 1: Create credential without OAuth tokens
      console.log('📝 Step 1: Creating credential structure...');
      
      // Ensure all values are proper types
      const createPayload = {
        name: String(credentialName),
        type: String('gmailOAuth2'),
        data: {
          clientId: String(process.env.GOOGLE_CLIENT_ID || ''),
          clientSecret: String(process.env.GOOGLE_CLIENT_SECRET || ''),
        },
        uiContext: 'credentials_list',
        ...(projectId && { projectId: String(projectId) }),
      };

      console.log('📤 Request payload:', JSON.stringify({
        name: createPayload.name,
        type: createPayload.type,
        projectId: createPayload.projectId || 'none',
      }));

      const createResponse = await this.webClient.post('/rest/credentials', createPayload, {
        headers: {
          'Cookie': this.sessionCookie!,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      const credentialId = createResponse.data.id || createResponse.data.data?.id;
      
      if (!credentialId) {
        throw new Error('No credential ID returned from creation');
      }

      console.log('✅ Step 1 Complete: Credential created with ID:', credentialId);

      // Step 2: Update credential with OAuth tokens
      console.log('📝 Step 2: Updating credential with OAuth tokens...');
      const updatePayload = {
        name: String(credentialName),
        type: String('gmailOAuth2'),
        data: {
          clientId: String(process.env.GOOGLE_CLIENT_ID || ''),
          clientSecret: String(process.env.GOOGLE_CLIENT_SECRET || ''),
          oauthTokenData: {
            access_token: String(config.accessToken),
            refresh_token: String(config.refreshToken),
            scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
            token_type: 'Bearer',
            expiry_date: Date.now() + 3600 * 1000,
          },
        },
      };

      await this.webClient.patch(`/rest/credentials/${credentialId}`, updatePayload, {
        headers: {
          'Cookie': this.sessionCookie!,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      console.log('✅ Step 2 Complete: OAuth tokens added to credential');
      console.log('🎉 Gmail credential created successfully via REST API!');

      return credentialId;
    } catch (error: any) {
      console.error('❌ Error creating Gmail credential via REST API:');
      console.error('Status:', error.response?.status);
      console.error('Response:', JSON.stringify(error.response?.data, null, 2));
      throw error;
    }
  }

  /**
   * Create Gmail OAuth2 credentials in n8n (Legacy API method - fallback)
   * Tries multiple formats to find the one that works
   * Optimized for n8n v1.119.0
   */
  private async createGmailCredentials(config: WorkflowConfig): Promise<string> {
    const credentialName = `Gmail - ${config.userEmail}`;
    
    // Formats optimized for n8n v1.119.0
    const formats = [
      // Format 1: Standard Google OAuth2 API (most common in v1.119.0)
      {
        name: 'googleOAuth2Api',
        data: {
          name: credentialName,
          type: 'googleOAuth2Api',
          data: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            oauthTokenData: JSON.stringify({
              access_token: config.accessToken,
              refresh_token: config.refreshToken,
              scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
              token_type: 'Bearer',
              expiry_date: Date.now() + 3600 * 1000,
            }),
          },
        },
      },
      // Format 2: Gmail OAuth2 with string token data
      {
        name: 'gmailOAuth2',
        data: {
          name: credentialName,
          type: 'gmailOAuth2',
          data: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            oauthTokenData: JSON.stringify({
              access_token: config.accessToken,
              refresh_token: config.refreshToken,
              scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
              token_type: 'Bearer',
              expiry_date: Date.now() + 3600 * 1000,
            }),
          },
        },
      },
      // Format 3: Google OAuth2 API with object token data
      {
        name: 'googleOAuth2Api-object',
        data: {
          name: credentialName,
          type: 'googleOAuth2Api',
          data: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            oauthTokenData: {
              access_token: config.accessToken,
              refresh_token: config.refreshToken,
              scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
              token_type: 'Bearer',
              expiry_date: Date.now() + 3600 * 1000,
            },
          },
        },
      },
      // Format 4: Gmail OAuth2 with object token data
      {
        name: 'gmailOAuth2-object',
        data: {
          name: credentialName,
          type: 'gmailOAuth2',
          data: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            oauthTokenData: {
              access_token: config.accessToken,
              refresh_token: config.refreshToken,
              scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
              token_type: 'Bearer',
              expiry_date: Date.now() + 3600 * 1000,
            },
          },
        },
      },
      // Format 5: Generic Google (fallback)
      {
        name: 'google',
        data: {
          name: credentialName,
          type: 'google',
          data: {
            email: config.userEmail,
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            oauthTokenData: {
              access_token: config.accessToken,
              refresh_token: config.refreshToken,
              scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify',
              token_type: 'Bearer',
              expiry_date: Date.now() + 3600 * 1000,
            },
          },
        },
      },
    ];

    let lastError: any = null;
    
    for (const format of formats) {
      try {
        console.log(`\n🔧 Trying credential format: ${format.name}`);
        console.log('Creating Gmail credentials in n8n for:', config.userEmail);
        
        const response = await this.client.post('/credentials', format.data);
        console.log('✅ Gmail credentials created successfully with format:', format.name);
        console.log('Credential ID:', response.data.id);
        return response.data.id;
      } catch (error: any) {
        console.log(`❌ Format '${format.name}' failed:`, error.response?.data?.message || error.message);
        lastError = error;
        // Continue trying next format
      }
    }
    
    // All formats failed
    console.error('\n❌ All credential formats failed!');
    console.error('Last error details:');
    console.error('Status:', lastError.response?.status);
    console.error('n8n Response:', JSON.stringify(lastError.response?.data, null, 2));
    
    console.error('\n╔════════════════════════════════════════════════════════════╗');
    console.error('║  CREDENTIAL TYPE NOT RECOGNIZED BY YOUR N8N               ║');
    console.error('╚════════════════════════════════════════════════════════════╝');
    console.error('\n📋 SOLUTION - Create credentials manually in n8n UI:');
    console.error('\n1. Go to: https://dev-n8n.dev.seliseblocks.com/credentials');
    console.error('2. Click "+ Add Credential"');
    console.error('3. Search for "Gmail" and select it');
    console.error('4. Fill in your Google credentials and authorize');
    console.error('5. Copy the credential ID from the URL or list');
    console.error('6. Add to backend/.env:');
    console.error('   N8N_GMAIL_CREDENTIAL_ID=your-credential-id-here');
    console.error('\n7. Do the same for MongoDB:');
    console.error('   - Create MongoDB credential in n8n UI');
    console.error('   - Add to .env: N8N_MONGODB_CREDENTIAL_ID=your-credential-id-here');
    console.error('\n8. Restart backend: npm run dev');
    console.error('\n📖 See FIND_N8N_CREDENTIAL_TYPE.md for detailed guide\n');
    
    throw new Error(
      `Failed to create Gmail credentials: ${lastError.response?.data?.message || lastError.message}. ` +
      `Please create credentials manually in n8n UI and add N8N_GMAIL_CREDENTIAL_ID to .env`
    );
  }

  /**
   * Create MongoDB credentials in n8n
   */
  private async createMongoDBCredentials(config: WorkflowConfig): Promise<string> {
    const credentialName = 'MongoDB - Email Parser';
    
    const credentialsData = {
      name: credentialName,
      type: 'mongoDb',
      data: {
        connectionString: config.mongodbUri,
      },
    };

    try {
      console.log('Creating MongoDB credentials in n8n...');
      console.log('Credential type:', credentialsData.type);
      
      const response = await this.client.post('/credentials', credentialsData);
      console.log('✅ MongoDB credentials created successfully:', response.data.id);
      return response.data.id;
    } catch (error: any) {
      console.error('\n❌ Error creating MongoDB credentials:');
      console.error('Status:', error.response?.status);
      console.error('Status Text:', error.response?.statusText);
      console.error('n8n Response:', JSON.stringify(error.response?.data, null, 2));
      console.error('Request sent:', JSON.stringify(credentialsData, null, 2));
      console.error('Full error:', error.message);
      throw new Error(
        `Failed to create MongoDB credentials: ${error.response?.data?.message || error.message}. ` +
        `Please create credentials manually in n8n UI and add N8N_MONGODB_CREDENTIAL_ID to .env`
      );
    }
  }

  /**
   * Delete credentials from n8n
   */
  async deleteCredentials(credentialId: string): Promise<void> {
    try {
      await this.client.delete(`/credentials/${credentialId}`);
    } catch (error: any) {
      console.error('Error deleting credentials:', error.response?.data || error.message);
      // Don't throw - credentials might already be deleted
    }
  }

  // ============================================================================
  // CREDENTIAL MANAGEMENT WITH MONGODB STORAGE
  // ============================================================================

  /**
   * Create MongoDB credential in n8n WITHOUT using MongoDB URL
   * and save the credential details to MongoDB for future use
   * 
   * @param mongodbUri - MongoDB connection string (won't be stored in MongoDB, only in n8n)
   * @param credentialName - Optional custom name for the credential
   * @param metadata - Optional metadata to store with the credential
   * @returns Credential info including ID and confirmation of MongoDB storage
   */
  async createMongoDBCredentialAndStore(
    mongodbUri: string,
    credentialName?: string,
    metadata?: any
  ): Promise<CreateCredentialResult> {
    const name = credentialName || `MongoDB - ${new Date().toISOString().split('T')[0]}`;
    
    try {
      // Step 1: Create credential in n8n
      console.log('📝 Creating MongoDB credential in n8n...');
      const credentialsData = {
        name,
        type: 'mongoDb',
        data: {
          connectionString: mongodbUri,
        },
      };

      const response = await this.client.post('/credentials', credentialsData);
      const credentialId = response.data.id;
      
      console.log('✅ MongoDB credential created in n8n:', credentialId);

      // Step 2: Save credential info to MongoDB (not the connection string itself)
      console.log('💾 Saving credential info to MongoDB...');
      
      // Mask the connection string for storage
      const maskedConnectionString = this.maskMongoDBUri(mongodbUri);
      
      const credentialDoc = new N8nCredentials({
        credentialId,
        credentialName: name,
        credentialType: 'mongoDb',
        description: 'MongoDB credential for email parser workflows',
        metadata: {
          ...metadata,
          connectionString: maskedConnectionString,
          environment: process.env.NODE_ENV || 'development',
          createdBy: 'n8n-service',
        },
        isActive: true,
        usageCount: 0,
      });

      await credentialDoc.save();
      console.log('✅ Credential info saved to MongoDB');

      return {
        credentialId,
        credentialName: name,
        credentialType: 'mongoDb',
        savedToMongoDB: true,
      };
    } catch (error: any) {
      console.error('❌ Error creating MongoDB credential:', error.response?.data || error.message);
      throw new Error(
        `Failed to create MongoDB credential: ${error.response?.data?.message || error.message}`
      );
    }
  }

  /**
   * Retrieve MongoDB credential from MongoDB storage
   * 
   * @param credentialType - Type of credential to retrieve (default: 'mongoDb')
   * @param credentialName - Optional specific credential name to find
   * @returns Credential document from MongoDB
   */
  async getCredentialFromMongoDB(
    credentialType: string = 'mongoDb',
    credentialName?: string
  ): Promise<IN8nCredentials | null> {
    try {
      console.log(`🔍 Searching for ${credentialType} credential in MongoDB...`);
      
      const query: any = {
        credentialType,
        isActive: true,
      };

      if (credentialName) {
        query.credentialName = credentialName;
      }

      const credential = await N8nCredentials.findOne(query).sort({ createdAt: -1 });

      if (credential) {
        console.log('✅ Found credential:', credential.credentialName);
        // Record usage
        credential.usageCount += 1;
        credential.lastUsed = new Date();
        await credential.save();
        return credential;
      }

      console.log('⚠️  No credential found in MongoDB');
      return null;
    } catch (error: any) {
      console.error('❌ Error retrieving credential from MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Get all credentials from MongoDB storage
   * 
   * @param filters - Optional filters (credentialType, isActive)
   * @returns Array of credential documents
   */
  async getAllCredentialsFromMongoDB(filters?: {
    credentialType?: string;
    isActive?: boolean;
  }): Promise<IN8nCredentials[]> {
    try {
      const query: any = {};
      
      if (filters?.credentialType) {
        query.credentialType = filters.credentialType;
      }
      
      if (filters?.isActive !== undefined) {
        query.isActive = filters.isActive;
      }

      const credentials = await N8nCredentials.find(query).sort({ createdAt: -1 });
      console.log(`📋 Found ${credentials.length} credentials in MongoDB`);
      
      return credentials;
    } catch (error: any) {
      console.error('❌ Error retrieving credentials from MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Create workflow using credentials stored in MongoDB
   * This retrieves the credential ID from MongoDB and uses it in the workflow
   * 
   * @param config - Workflow configuration
   * @returns Workflow creation result
   */
  async createWorkflowWithStoredCredentials(config: WorkflowConfig): Promise<{
    workflowId: string;
    gmailCredentialId: string;
    mongoCredentialId: string;
    credentialsSource: string;
  }> {
    try {
      let gmailCredentialId: string;
      let credentialsSource = 'default-credentials';

      // Always use default MongoDB credentials
      const mongoCredentialId = getMongoDBCredentialId();
      console.log('✅ Using default MongoDB credential:', mongoCredentialId);

      // Handle Gmail credentials (existing logic)
      const manualGmailCredId = process.env.N8N_GMAIL_CREDENTIAL_ID;
      
      if (manualGmailCredId) {
        console.log('✓ Using manual Gmail credential from .env:', manualGmailCredId);
        gmailCredentialId = manualGmailCredId;
      } else {
        console.log(`Creating new Gmail credential for ${config.userEmail}...`);
        gmailCredentialId = await this.createOrFindGmailCredentials(config);
      }

      // Generate workflow from template with credentials
      console.log('🔧 Generating workflow from template...');
      const workflowData = createWorkflowWithCredentials({
        ...config,
        mongoCredentialId,
      });
      
      // Replace placeholder Gmail credential ID
      const workflowJson = JSON.stringify(workflowData)
        .replace(/\{\{GMAIL_CREDENTIAL_ID\}\}/g, gmailCredentialId);
      
      const finalWorkflow = JSON.parse(workflowJson);
      
      // Create workflow in n8n
      console.log('🚀 Creating workflow in n8n...');
      const response = await this.client.post('/workflows', finalWorkflow);
      console.log('✅ Workflow created with ID:', response.data.id);
      
      return {
        workflowId: response.data.id,
        gmailCredentialId,
        mongoCredentialId,
        credentialsSource,
      };
    } catch (error: any) {
      console.error('Error creating workflow with stored credentials:', error.message);
      throw new Error(`Failed to create workflow: ${error.message}`);
    }
  }

  /**
   * Deactivate a credential in MongoDB storage
   * (Doesn't delete from n8n, just marks as inactive in MongoDB)
   * 
   * @param credentialId - The n8n credential ID
   */
  async deactivateCredentialInMongoDB(credentialId: string): Promise<void> {
    try {
      const credential = await N8nCredentials.findOne({ credentialId });
      
      if (credential) {
        credential.isActive = false;
        await credential.save();
        console.log('✅ Credential deactivated in MongoDB:', credentialId);
      } else {
        console.log('⚠️  Credential not found in MongoDB:', credentialId);
      }
    } catch (error: any) {
      console.error('❌ Error deactivating credential:', error.message);
      throw error;
    }
  }

  /**
   * Mask MongoDB connection string for storage
   * Keeps only the database name and host (hides password)
   * 
   * @param mongoUri - Full MongoDB connection string
   * @returns Masked connection string
   */
  private maskMongoDBUri(mongoUri: string): string {
    try {
      const urlPattern = /mongodb(?:\+srv)?:\/\/([^:]+):([^@]+)@([^/]+)(\/[^?]+)?/;
      const match = mongoUri.match(urlPattern);
      
      if (match) {
        const [, username, , host, dbPath] = match;
        return `mongodb://${username}:****@${host}${dbPath || ''}`;
      }
      
      return 'mongodb://***masked***';
    } catch (error) {
      return 'mongodb://***masked***';
    }
  }
}

export default new N8nService();

