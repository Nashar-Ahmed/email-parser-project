/**
 * Simplified n8n Workflow Template - Compatible with n8n v1.119.0
 * Gmail → Azure OpenAI → MongoDB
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
}

export const createSimpleGmailWorkflow = (config: WorkflowConfig) => ({
  name: `Gmail Parser - ${config.userEmail}`,
  nodes: [
    // Gmail Trigger
    {
      parameters: {
        pollTimes: {
          item: [{ mode: 'everyMinute' }],
        },
        filters: {},
        options: {},
      },
      id: 'gmail-trigger',
      name: 'Gmail Trigger',
      type: 'n8n-nodes-base.gmailTrigger',
      typeVersion: 1,
      position: [250, 300],
      credentials: {
        gmailOAuth2: {
          id: '{{GMAIL_CREDENTIAL_ID}}',
        },
      },
    },
    
    // Code: Extract Email Data
    {
      parameters: {
        jsCode: `const item = $input.item.json;
return {
  emailId: item.id,
  subject: item.subject || 'No Subject',
  from: item.from || 'Unknown',
  body: item.textPlain || item.snippet || '',
  receivedAt: new Date().toISOString(),
  userEmail: '${config.userEmail}'
};`,
      },
      id: 'extract-data',
      name: 'Extract Data',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [450, 300],
    },
    
    // HTTP Request to Azure OpenAI
    {
      parameters: {
        method: 'POST',
        url: config.azureOpenAIEndpoint,
        authentication: 'none',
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
        jsonBody: `{
  "messages": [
    {
      "role": "system",
      "content": "Analyze this email and categorize it. Respond with JSON: {\\"category\\": \\"..\\", \\"summary\\": \\"...\\"}"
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
      position: [650, 300],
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
      position: [850, 300],
    },
    
    // MongoDB: Insert
    {
      parameters: {
        operation: 'insert',
        collection: 'emaildatas',
        fields: 'json',
        options: {},
      },
      id: 'save-mongodb',
      name: 'Save to MongoDB',
      type: 'n8n-nodes-base.mongoDb',
      typeVersion: 1,
      position: [1050, 300],
      credentials: {
        mongoDb: {
          id: '{{MONGODB_CREDENTIAL_ID}}',
        },
      },
    },
  ],
  connections: {
    'Gmail Trigger': {
      main: [[{ node: 'Extract Data', type: 'main', index: 0 }]],
    },
    'Extract Data': {
      main: [[{ node: 'AI Analysis', type: 'main', index: 0 }]],
    },
    'AI Analysis': {
      main: [[{ node: 'Prepare Data', type: 'main', index: 0 }]],
    },
    'Prepare Data': {
      main: [[{ node: 'Save to MongoDB', type: 'main', index: 0 }]],
    },
  },
  settings: {
    executionOrder: 'v1',
  },
});

export default createSimpleGmailWorkflow;

