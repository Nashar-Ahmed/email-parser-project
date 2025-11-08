/**
 * n8n Workflow Template - Using Pre-configured Credentials
 * Gmail → Azure OpenAI (HTTP Request) → MongoDB
 * 
 * This template uses existing n8n credential for MongoDB
 * Azure OpenAI uses direct HTTP request with API key
 */

interface WorkflowConfig {
  userEmail: string;
  accessToken: string;
  refreshToken: string;
  aiPrompt?: string;
  azureOpenAIKey: string;
  azureOpenAIEndpoint: string;
  azureOpenAIModel: string;
  mongodbUri: string;
  mongoCredentialId: string;
  azureCredentialId?: string; // Optional, not used in this template
}

export const createWorkflowWithCredentials = (config: WorkflowConfig) => ({
  name: `Gmail Parser - ${config.userEmail}`,
  nodes: [
    // Gmail Trigger
    {
      parameters: {
        pollTimes: {
          item: [
            {
              mode: 'everyMinute',
            },
          ],
        },
        filters: {},
      },
      id: 'gmail-trigger',
      name: 'Gmail Trigger',
      type: 'n8n-nodes-base.gmailTrigger',
      typeVersion: 1,
      position: [256, 304],
      credentials: {
        gmailOAuth2: {
          id: '{{GMAIL_CREDENTIAL_ID}}',
          name: 'Gmail account',
        },
      },
    },
    
    // Code: Extract Email Data
    {
      parameters: {
        jsCode: `const item = $input.item.json;
return {
  emailId: item.id,
  subject: item.Subject || 'No Subject',
  from: item.From || 'Unknown',
  body: item.textPlain || item.snippet || '',
  receivedAt: new Date().toISOString(),
  userEmail: '${config.userEmail}'
};`,
      },
      id: 'extract-data',
      name: 'Extract Data',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [464, 304],
    },
    
    // HTTP Request to Azure OpenAI
    {
      parameters: {
        method: 'POST',
        url: config.azureOpenAIEndpoint,
        sendHeaders: true,
        headerParameters: {
          parameters: [
            {
              name: 'api-key',
              value: config.azureOpenAIKey,
            },
            {
              name: 'Content-Type',
              value: 'application/json',
            },
          ],
        },
        sendBody: true,
        specifyBody: 'json',
        jsonBody: `={
  "messages": [
    {
      "role": "system",
      "content": "${config.aiPrompt || 'Analyze this email and categorize it'} . Respond with JSON: {\\"category\\": \\"..\\\", \\"summary\\": \\"...\\"}"
    },
    {
      "role": "user",
      "content": "Subject: {{$json.subject}}\\nFrom: {{$json.from}}\\nBody: {{$json.body}}"
    }
  ],
  "max_tokens": 500,
  "temperature": 0.3
}`,
        options: {},
      },
      id: 'ai-analysis',
      name: 'AI Analysis',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 3,
      position: [656, 304],
    },
    
    // Code: Prepare MongoDB Data
    {
      parameters: {
        jsCode: `const emailData = $('Extract Data').item.json;
const aiResponse = $input.item.json;

let category = 'uncategorized';
let summary = emailData.body.substring(0, 200);

try {
  const content = aiResponse.choices?.[0]?.message?.content || '{}';
  const analysis = JSON.parse(content);
  category = analysis.category || category;
  summary = analysis.summary || summary;
} catch (error) {
  console.log('Using default values');
}

return {
  emailId: emailData.emailId,
  subject: emailData.subject,
  senderAddress: emailData.from,
  category: category,
  summarizedContent: summary,
  actualContent: emailData.body,
  userEmail: emailData.userEmail,
  receivedAt: emailData.receivedAt,
  processedAt: new Date().toISOString(),
  status: 'processed'
};`,
      },
      id: 'prepare-data',
      name: 'Prepare Data',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [864, 304],
    },
    
    // MongoDB: Insert
    {
      parameters: {
        operation: 'insert',
        collection: 'emaildatas',
        fields: 'emailId, subject, senderAddress, category, summarizedContent, actualContent, userEmail, receivedAt, processedAt, status',
        options: {},
      },
      id: 'save-mongodb',
      name: 'Save to MongoDB',
      type: 'n8n-nodes-base.mongoDb',
      typeVersion: 1,
      position: [1056, 304],
      credentials: {
        mongoDb: {
          id: config.mongoCredentialId,
          name: 'MongoDB account',
        },
      },
    },
  ],
  connections: {
    'Gmail Trigger': {
      main: [
        [
          {
            node: 'Extract Data',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Extract Data': {
      main: [
        [
          {
            node: 'AI Analysis',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'AI Analysis': {
      main: [
        [
          {
            node: 'Prepare Data',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Prepare Data': {
      main: [
        [
          {
            node: 'Save to MongoDB',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
  },
  settings: {
    executionOrder: 'v1',
  },
});

export default createWorkflowWithCredentials;

