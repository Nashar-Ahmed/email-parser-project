/**
 * n8n Workflow Template for Gmail → AI Processing → MongoDB
 * 
 * This template creates a workflow that:
 * 1. Listens for new Gmail emails
 * 2. Processes email content with AI
 * 3. Stores results in MongoDB
 * 4. Handles attachments
 */

export const gmailWorkflowTemplate = {
  name: 'Gmail Automation Workflow',
  nodes: [
    {
      parameters: {
        authentication: 'oAuth2',
        resource: 'message',
        operation: 'getAll',
        options: {
          attachments: true,
          format: 'both',
          includeSpamTrash: false,
        },
        filters: {
          labelIds: ['INBOX'],
          q: 'is:unread',
        },
      },
      id: 'gmail-trigger',
      name: 'Gmail Trigger',
      type: 'n8n-nodes-base.gmailTrigger',
      typeVersion: 1,
      position: [250, 300],
      credentials: {
        gmailOAuth2: {
          id: 'placeholder',
          name: 'Gmail OAuth2',
        },
      },
    },
    {
      parameters: {
        jsCode: `
// Extract email data
const items = $input.all();

return items.map(item => {
  const data = item.json;
  
  return {
    json: {
      emailId: data.id,
      messageId: data.messageId,
      threadId: data.threadId,
      sender: data.from?.name || '',
      senderEmail: data.from?.address || '',
      subject: data.subject || 'No Subject',
      body: data.textPlain || '',
      bodyHtml: data.textHtml || '',
      snippet: data.snippet || '',
      labels: data.labelIds || [],
      attachments: (data.attachments || []).map(att => ({
        filename: att.filename,
        mimeType: att.mimeType,
        size: att.size,
        attachmentId: att.id,
      })),
      receivedAt: new Date(parseInt(data.internalDate)),
      userEmail: '{{$node["Gmail Trigger"].parameter["email"]}}',
    }
  };
});`,
      },
      id: 'parse-email',
      name: 'Parse Email Data',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [470, 300],
    },
    {
      parameters: {
        model: 'gpt-4',
        messages: {
          values: [
            {
              role: 'system',
              content: 'You are an email processing assistant. Analyze emails and extract key information.',
            },
            {
              role: 'user',
              content: `Analyze this email and provide a structured summary:

Subject: {{$json.subject}}
From: {{$json.sender}} <{{$json.senderEmail}}>
Body: {{$json.body}}

Extract:
1. Main topic/purpose
2. Action items
3. Key dates/deadlines
4. Sentiment (positive/neutral/negative)
5. Priority level (high/medium/low)
6. Category (work/personal/notification/marketing)`,
            },
          ],
        },
      },
      id: 'ai-processing',
      name: 'AI Email Processing',
      type: 'n8n-nodes-base.openAi',
      typeVersion: 1,
      position: [690, 300],
      credentials: {
        openAiApi: {
          id: 'openai-credentials',
          name: 'OpenAI',
        },
      },
    },
    {
      parameters: {
        jsCode: `
// Combine original email data with AI processing results
const emailData = $('Parse Email Data').item.json;
const aiResult = $input.item.json;

return {
  json: {
    ...emailData,
    processedResult: {
      analysis: aiResult.message?.content || aiResult.choices?.[0]?.message?.content,
      model: aiResult.model,
      timestamp: new Date().toISOString(),
    },
    processedAt: new Date(),
    status: 'completed',
  }
};`,
      },
      id: 'combine-data',
      name: 'Combine Data',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [910, 300],
    },
    {
      parameters: {
        operation: 'insert',
        collection: 'emaildatas',
        fields: 'json',
        options: {},
      },
      id: 'save-to-mongodb',
      name: 'Save to MongoDB',
      type: 'n8n-nodes-base.mongoDb',
      typeVersion: 1,
      position: [1130, 300],
      credentials: {
        mongoDb: {
          id: 'mongodb-credentials',
          name: 'MongoDB',
        },
      },
    },
    {
      parameters: {
        conditions: {
          boolean: [
            {
              value1: '={{$json.attachments && $json.attachments.length > 0}}',
              value2: true,
            },
          ],
        },
      },
      id: 'check-attachments',
      name: 'Has Attachments?',
      type: 'n8n-nodes-base.if',
      typeVersion: 1,
      position: [690, 500],
    },
    {
      parameters: {
        jsCode: `
// Process attachments - generate download URLs
const items = $input.all();

return items.flatMap(item => {
  const attachments = item.json.attachments || [];
  
  return attachments.map(att => ({
    json: {
      emailId: item.json.emailId,
      attachment: {
        ...att,
        downloadUrl: \`https://www.googleapis.com/gmail/v1/users/me/messages/\${item.json.emailId}/attachments/\${att.attachmentId}\`,
      }
    }
  }));
});`,
      },
      id: 'process-attachments',
      name: 'Process Attachments',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [910, 500],
    },
    {
      parameters: {
        operation: 'update',
        collection: 'emaildatas',
        updateKey: 'emailId',
        fields: 'json',
        upsert: false,
      },
      id: 'update-attachments',
      name: 'Update Attachment Info',
      type: 'n8n-nodes-base.mongoDb',
      typeVersion: 1,
      position: [1130, 500],
      credentials: {
        mongoDb: {
          id: 'mongodb-credentials',
          name: 'MongoDB',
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
            node: 'AI Email Processing',
            type: 'main',
            index: 0,
          },
          {
            node: 'Has Attachments?',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'AI Email Processing': {
      main: [
        [
          {
            node: 'Combine Data',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Combine Data': {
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
    'Has Attachments?': {
      main: [
        [
          {
            node: 'Process Attachments',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Process Attachments': {
      main: [
        [
          {
            node: 'Update Attachment Info',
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
  },
  versionId: '1',
  meta: {
    instanceId: '',
  },
  tags: [],
};

