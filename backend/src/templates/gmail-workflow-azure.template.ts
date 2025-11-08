/**
 * n8n Workflow Template for Gmail → Azure OpenAI Processing → MongoDB
 * 
 * This template creates a workflow that:
 * 1. Listens for new Gmail emails (trigger)
 * 2. Extracts email content and attachments
 * 3. Analyzes with Azure OpenAI GPT-4 based on user's AI prompt
 * 4. Categorizes and summarizes the email
 * 5. Stores results in MongoDB with:
 *    - Category
 *    - Sender address
 *    - Summarized content
 *    - Actual email content
 *    - Attachment links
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

export const createGmailAzureWorkflow = (config: WorkflowConfig) => ({
  name: `Gmail AI Automation - ${config.userEmail}`,
  nodes: [
    // Gmail Trigger Node
    {
      parameters: {
        pollTimes: {
          item: [
            {
              mode: 'everyMinute',
            },
          ],
        },
        simple: false,
        filters: {
          labelIds: ['INBOX', 'UNREAD'],
        },
        options: {
          attachments: true,
        },
      },
      id: '1',
      name: 'Gmail Trigger',
      type: 'n8n-nodes-base.gmailTrigger',
      typeVersion: 1.1,
      position: [250, 300],
      credentials: {
        gmailOAuth2: {
          id: '{{GMAIL_CREDENTIAL_ID}}',
          name: `Gmail - ${config.userEmail}`,
        },
      },
    },
    
    // Parse and Extract Email Data
    {
      parameters: {
        jsCode: `// Extract comprehensive email data
const items = $input.all();

return items.map(item => {
  const data = item.json;
  
  // Extract sender information
  const from = data.headers?.find(h => h.name?.toLowerCase() === 'from')?.value || 
               data.from || 
               'Unknown Sender';
  
  // Extract date
  const dateHeader = data.headers?.find(h => h.name?.toLowerCase() === 'date')?.value;
  const receivedDate = dateHeader ? new Date(dateHeader) : new Date();
  
  // Extract body (prefer plain text, fallback to HTML)
  let body = '';
  if (data.textPlain) {
    body = data.textPlain;
  } else if (data.textHtml) {
    // Basic HTML to text conversion
    body = data.textHtml
      .replace(/<style[^>]*>.*?<\\/style>/gi, '')
      .replace(/<script[^>]*>.*?<\\/script>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\\s+/g, ' ')
      .trim();
  } else {
    body = data.snippet || 'No content available';
  }
  
  // Process attachments
  const attachments = [];
  if (data.attachments && Array.isArray(data.attachments)) {
    data.attachments.forEach(att => {
      if (att.filename) {
        attachments.push({
          filename: att.filename,
          mimeType: att.mimeType || 'application/octet-stream',
          size: att.size || 0,
          attachmentId: att.id || att.attachmentId,
          downloadUrl: att.downloadUrl || \`https://www.googleapis.com/gmail/v1/users/me/messages/\${data.id}/attachments/\${att.id || att.attachmentId}\`
        });
      }
    });
  }
  
  return {
    json: {
      emailId: data.id || data.messageId,
      messageId: data.messageId || data.id,
      threadId: data.threadId,
      subject: data.subject || 'No Subject',
      sender: from,
      body: body,
      bodyHtml: data.textHtml || '',
      snippet: data.snippet || body.substring(0, 200),
      labels: data.labelIds || [],
      attachments: attachments,
      receivedAt: receivedDate.toISOString(),
      userEmail: '${config.userEmail}',
      rawData: data
    }
  };
});`,
      },
      id: '2',
      name: 'Parse Email Data',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [450, 300],
    },
    
    // HTTP Request to Azure OpenAI
    {
      parameters: {
        method: 'POST',
        url: '${config.azureOpenAIEndpoint}',
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        sendHeaders: true,
        headerParameters: {
          parameters: [
            {
              name: 'api-key',
              value: '${config.azureOpenAIKey}',
            },
            {
              name: 'Content-Type',
              value: 'application/json',
            },
          ],
        },
        sendBody: true,
        bodyParameters: {
          parameters: [],
        },
        specifyBody: 'json',
        jsonBody: '={ "messages": [{ "role": "system", "content": "You are an intelligent email categorization and analysis assistant. Analyze emails and provide structured JSON output." }, { "role": "user", "content": "' + (config.aiPrompt || 'Analyze this email and categorize it. Extract: category, priority, sentiment, summary, and key action items.') + '\\n\\nEmail Details:\\nSubject: {{$json.subject}}\\nFrom: {{$json.sender}}\\nContent: {{$json.body}}\\n\\nPlease respond with ONLY a valid JSON object in this exact format:\\n{ \\"category\\": \\"work/personal/notification/marketing/spam\\", \\"priority\\": \\"high/medium/low\\", \\"sentiment\\": \\"positive/neutral/negative\\", \\"summary\\": \\"Brief 2-3 sentence summary\\", \\"actionItems\\": [\\"list\\", \\"of\\", \\"action\\", \\"items\\"], \\"keyDates\\": [\\"any dates or deadlines mentioned\\"], \\"tags\\": [\\"relevant\\", \\"tags\\"] }" }], "max_tokens": 800, "temperature": 0.3 }',
        options: {
          timeout: 30000,
        },
      },
      id: '3',
      name: 'Azure OpenAI Analysis',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.1,
      position: [650, 300],
    },
    
    // Parse AI Response and Combine with Email Data
    {
      parameters: {
        jsCode: `// Parse AI response and combine with email data
const emailData = $('Parse Email Data').item.json;
const aiResponse = $input.item.json;

// Extract AI analysis from response
let aiAnalysis = {};
try {
  const content = aiResponse.choices?.[0]?.message?.content || '{}';
  // Try to extract JSON from the response (sometimes wrapped in markdown)
  const jsonMatch = content.match(/\\{[\\s\\S]*\\}/);
  if (jsonMatch) {
    aiAnalysis = JSON.parse(jsonMatch[0]);
  } else {
    aiAnalysis = JSON.parse(content);
  }
} catch (error) {
  console.error('Failed to parse AI response:', error);
  aiAnalysis = {
    category: 'uncategorized',
    priority: 'medium',
    sentiment: 'neutral',
    summary: emailData.snippet,
    actionItems: [],
    keyDates: [],
    tags: []
  };
}

// Prepare attachment links
const attachmentLinks = emailData.attachments?.map(att => ({
  filename: att.filename,
  mimeType: att.mimeType,
  size: att.size,
  url: att.downloadUrl
})) || [];

// Combine everything
return {
  json: {
    // Original email data
    emailId: emailData.emailId,
    messageId: emailData.messageId,
    threadId: emailData.threadId,
    subject: emailData.subject,
    senderAddress: emailData.sender,
    
    // AI Analysis
    category: aiAnalysis.category || 'uncategorized',
    priority: aiAnalysis.priority || 'medium',
    sentiment: aiAnalysis.sentiment || 'neutral',
    
    // Content
    summarizedContent: aiAnalysis.summary || emailData.snippet,
    actualContent: emailData.body,
    contentHtml: emailData.bodyHtml,
    
    // Additional AI insights
    actionItems: aiAnalysis.actionItems || [],
    keyDates: aiAnalysis.keyDates || [],
    tags: aiAnalysis.tags || [],
    
    // Attachments
    attachments: attachmentLinks,
    hasAttachments: attachmentLinks.length > 0,
    attachmentCount: attachmentLinks.length,
    
    // Metadata
    userEmail: emailData.userEmail,
    receivedAt: emailData.receivedAt,
    processedAt: new Date().toISOString(),
    status: 'processed',
    
    // AI metadata
    aiModel: '${config.azureOpenAIModel}',
    aiProcessedBy: 'Azure OpenAI',
  }
};
`,
      },
      id: '4',
      name: 'Combine Results',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [850, 300],
    },
    
    // Save to MongoDB
    {
      parameters: {
        operation: 'insert',
        collection: 'emaildatas',
        fields: 'json',
        options: {},
      },
      id: '5',
      name: 'Save to MongoDB',
      type: 'n8n-nodes-base.mongoDb',
      typeVersion: 1,
      position: [1050, 300],
      credentials: {
        mongoDb: {
          id: '{{MONGODB_CREDENTIAL_ID}}',
          name: 'MongoDB Email Parser',
        },
      },
    },
    
    // Mark Email as Read (optional)
    {
      parameters: {
        operation: 'addLabels',
        messageId: '={{$json.messageId}}',
        labelIds: ['UNREAD'],
        removeLabelIds: true,
      },
      id: '6',
      name: 'Mark as Read',
      type: 'n8n-nodes-base.gmail',
      typeVersion: 2.1,
      position: [1050, 480],
      credentials: {
        gmailOAuth2: {
          id: '{{GMAIL_CREDENTIAL_ID}}',
          name: `Gmail - ${config.userEmail}`,
        },
      },
    },
  ],
  connections: {
    'Gmail Trigger': {
      main: [
        [
          {
            node: 'Parse Email Data',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Parse Email Data': {
      main: [
        [
          {
            node: 'Azure OpenAI Analysis',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Azure OpenAI Analysis': {
      main: [
        [
          {
            node: 'Combine Results',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Combine Results': {
      main: [
        [
          {
            node: 'Save to MongoDB',
            type: 'main',
            index: 0,
          },
          {
            node: 'Mark as Read',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
  },
  active: false,
  settings: {
    executionOrder: 'v1',
    saveManualExecutions: true,
    callerPolicy: 'workflowsFromSameOwner',
    errorWorkflow: '',
    timezone: 'America/New_York',
    saveExecutionProgress: true,
    saveDataErrorExecution: 'all',
    saveDataSuccessExecution: 'all',
  },
  staticData: null,
  tags: [],
  triggerCount: 1,
  updatedAt: new Date().toISOString(),
  versionId: '',
});

export default createGmailAzureWorkflow;

