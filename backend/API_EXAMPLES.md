# API Examples

This document provides practical examples for using the Gmail + n8n Automation Backend API.

## Base URL

```
http://localhost:3000
```

## Authentication Flow

### 1. Start OAuth Flow

**Request:**
```bash
curl -X GET http://localhost:3000/auth/google
```

**Response:**
```json
{
  "success": true,
  "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?access_type=offline&scope=...",
  "message": "Please visit the URL to authorize the application"
}
```

**Action:** Open the `authUrl` in your browser and complete the authorization.

### 2. OAuth Callback (Automatic)

After authorization, Google redirects to:
```
http://localhost:3000/auth/google/callback?code=AUTHORIZATION_CODE
```

**Response:**
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "email": "user@gmail.com",
    "scopes": [
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/gmail.modify",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile"
    ],
    "isActive": true
  }
}
```

### 3. Check Credentials Status

**Request:**
```bash
curl -X GET "http://localhost:3000/auth/status?email=user@gmail.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "email": "user@gmail.com",
    "isActive": true,
    "hasRefreshToken": true,
    "workflowId": null,
    "createdAt": "2025-01-05T10:00:00.000Z",
    "updatedAt": "2025-01-05T10:00:00.000Z"
  }
}
```

## AI Prompt Management

### 1. Create AI Prompt

**Request:**
```bash
curl -X POST http://localhost:3000/prompts \
  -H "Content-Type: application/json" \
  -d '{
    "userEmail": "user@gmail.com",
    "name": "Invoice Processor",
    "prompt": "Analyze this email for invoice information. Extract: invoice number, amount, due date, vendor name, and payment status. Format as JSON.",
    "description": "Extracts structured data from invoice emails",
    "isDefault": true
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "AI prompt created successfully",
  "data": {
    "_id": "prompt_123",
    "userEmail": "user@gmail.com",
    "name": "Invoice Processor",
    "prompt": "Analyze this email for...",
    "description": "Extracts structured data from invoice emails",
    "isDefault": true,
    "isActive": true,
    "createdAt": "2025-01-05T10:00:00.000Z",
    "updatedAt": "2025-01-05T10:00:00.000Z"
  }
}
```

### 2. Get All Prompts

**Request:**
```bash
curl -X GET "http://localhost:3000/prompts?userEmail=user@gmail.com"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "prompt_123",
      "userEmail": "user@gmail.com",
      "name": "Invoice Processor",
      "prompt": "Analyze this email for...",
      "isDefault": true,
      "isActive": true
    },
    {
      "_id": "prompt_456",
      "userEmail": "user@gmail.com",
      "name": "Meeting Scheduler",
      "prompt": "Extract meeting details...",
      "isDefault": false,
      "isActive": true
    }
  ]
}
```

## Workflow Management

### 1. Start Workflow

**Request:**
```bash
curl -X POST http://localhost:3000/workflow/start \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@gmail.com",
    "aiPromptId": "prompt_123"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow started successfully",
  "data": {
    "workflowId": "workflow_789",
    "email": "user@gmail.com"
  }
}
```

### 2. Get Workflow Status

**Request:**
```bash
curl -X GET "http://localhost:3000/workflow/status?email=user@gmail.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hasWorkflow": true,
    "workflowId": "workflow_789",
    "email": "user@gmail.com",
    "active": true,
    "name": "Gmail Automation - user@gmail.com",
    "createdAt": "2025-01-05T10:00:00.000Z",
    "updatedAt": "2025-01-05T10:00:00.000Z"
  }
}
```

### 3. Stop Workflow

**Request:**
```bash
curl -X POST http://localhost:3000/workflow/stop \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@gmail.com"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow stopped and deleted successfully"
}
```

### 4. Restart Workflow

**Request:**
```bash
curl -X POST http://localhost:3000/workflow/restart \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@gmail.com",
    "aiPromptId": "prompt_456"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow restarted successfully",
  "data": {
    "workflowId": "workflow_new",
    "email": "user@gmail.com"
  }
}
```

## Email Data Retrieval

### 1. Get Processed Emails

**Request:**
```bash
curl -X GET "http://localhost:3000/emails?email=user@gmail.com&page=1&limit=20"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "emails": [
      {
        "_id": "email_123",
        "userEmail": "user@gmail.com",
        "emailId": "gmail_msg_123",
        "messageId": "<message@gmail.com>",
        "sender": "John Doe",
        "senderEmail": "john@example.com",
        "subject": "Invoice #INV-2025-001",
        "body": "Please find attached the invoice...",
        "processedResult": {
          "analysis": {
            "invoiceNumber": "INV-2025-001",
            "amount": 1500.00,
            "dueDate": "2025-02-01",
            "vendorName": "John Doe",
            "paymentStatus": "pending"
          },
          "model": "gpt-4",
          "timestamp": "2025-01-05T10:05:00.000Z"
        },
        "attachments": [
          {
            "filename": "invoice.pdf",
            "mimeType": "application/pdf",
            "size": 524288,
            "downloadUrl": "https://www.googleapis.com/gmail/v1/users/me/messages/gmail_msg_123/attachments/att_123"
          }
        ],
        "receivedAt": "2025-01-05T10:00:00.000Z",
        "processedAt": "2025-01-05T10:05:00.000Z",
        "status": "completed"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

### 2. Get Single Email

**Request:**
```bash
curl -X GET "http://localhost:3000/emails/email_123?email=user@gmail.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "email_123",
    "userEmail": "user@gmail.com",
    "emailId": "gmail_msg_123",
    "sender": "John Doe",
    "senderEmail": "john@example.com",
    "subject": "Invoice #INV-2025-001",
    "body": "Full email body text...",
    "bodyHtml": "<html>Full HTML body...</html>",
    "processedResult": {
      "analysis": { ... },
      "model": "gpt-4",
      "timestamp": "2025-01-05T10:05:00.000Z"
    },
    "attachments": [],
    "status": "completed"
  }
}
```

### 3. Filter Emails by Status

**Request:**
```bash
curl -X GET "http://localhost:3000/emails?email=user@gmail.com&status=completed&page=1&limit=20"
```

### 4. Filter by Sender

**Request:**
```bash
curl -X GET "http://localhost:3000/emails?email=user@gmail.com&senderEmail=john@example.com"
```

### 5. Search Emails

**Request:**
```bash
curl -X GET "http://localhost:3000/emails/search/query?email=user@gmail.com&query=invoice&page=1&limit=20"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "emails": [
      { ... emails matching "invoice" ... }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

### 6. Get Email Statistics

**Request:**
```bash
curl -X GET "http://localhost:3000/emails/stats/summary?email=user@gmail.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "byStatus": {
      "completed": 120,
      "pending": 20,
      "processing": 5,
      "failed": 5
    },
    "lastProcessed": {
      "processedAt": "2025-01-05T10:30:00.000Z",
      "subject": "Invoice #INV-2025-001"
    }
  }
}
```

## Complete Workflow Example

Here's a complete example flow:

```bash
#!/bin/bash

EMAIL="user@gmail.com"

# Step 1: Get OAuth URL
echo "Step 1: Getting OAuth URL..."
AUTH_RESPONSE=$(curl -s http://localhost:3000/auth/google)
AUTH_URL=$(echo $AUTH_RESPONSE | jq -r '.authUrl')
echo "Please authorize at: $AUTH_URL"
echo "Press Enter after authorization..."
read

# Step 2: Check credentials
echo "Step 2: Checking credentials..."
curl -s "http://localhost:3000/auth/status?email=$EMAIL" | jq

# Step 3: Create AI prompt
echo "Step 3: Creating AI prompt..."
PROMPT_RESPONSE=$(curl -s -X POST http://localhost:3000/prompts \
  -H "Content-Type: application/json" \
  -d "{
    \"userEmail\": \"$EMAIL\",
    \"name\": \"Email Analyzer\",
    \"prompt\": \"Analyze this email and categorize it as: work, personal, marketing, or notification. Extract key action items.\",
    \"isDefault\": true
  }")
PROMPT_ID=$(echo $PROMPT_RESPONSE | jq -r '.data._id')
echo "Prompt created: $PROMPT_ID"

# Step 4: Start workflow
echo "Step 4: Starting workflow..."
WORKFLOW_RESPONSE=$(curl -s -X POST http://localhost:3000/workflow/start \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"aiPromptId\": \"$PROMPT_ID\"
  }")
WORKFLOW_ID=$(echo $WORKFLOW_RESPONSE | jq -r '.data.workflowId')
echo "Workflow started: $WORKFLOW_ID"

# Step 5: Wait for emails to be processed
echo "Step 5: Waiting 30 seconds for email processing..."
sleep 30

# Step 6: Check processed emails
echo "Step 6: Checking processed emails..."
curl -s "http://localhost:3000/emails?email=$EMAIL&limit=5" | jq

# Step 7: Get statistics
echo "Step 7: Getting statistics..."
curl -s "http://localhost:3000/emails/stats/summary?email=$EMAIL" | jq

echo "Complete!"
```

## Error Handling Examples

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "stack": "Stack trace (development only)"
}
```

### Common Error Codes

- `400` - Bad Request (missing parameters)
- `401` - Unauthorized (invalid credentials)
- `404` - Not Found (resource doesn't exist)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

### Example Error Responses

**Missing Email Parameter:**
```json
{
  "success": false,
  "message": "Email parameter is required"
}
```

**Workflow Already Exists:**
```json
{
  "success": false,
  "message": "Workflow already exists for this user",
  "data": {
    "workflowId": "existing_workflow_123"
  }
}
```

**Rate Limit Exceeded:**
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

## Testing with Postman

Import this collection URL into Postman:
```
https://www.postman.com/collections/your-collection-id
```

Or manually create requests using the examples above.

## Next Steps

1. Integrate these APIs into your frontend application
2. Set up webhooks for real-time updates
3. Implement error handling and retry logic
4. Add authentication/authorization as needed
5. Monitor API usage and performance

