# ✅ Gmail Automation Controls - User Guide

## 🎯 Overview

You now have full control over your Gmail automation with the ability to:
1. **Select which Gmail account** to use for automation
2. **Select which AI prompt** to apply for email processing
3. **Start automation** with selected settings
4. **Stop automation** when needed
5. **View real-time workflow status**

---

## 🖥️ User Interface Features

### 1. **Gmail Account Selector**
- **Dropdown menu** showing all your connected Gmail accounts
- **Active badge** indicates currently connected accounts
- **Auto-selects** the first account by default
- Switch between accounts anytime

### 2. **AI Prompt Selector**
- **Dropdown menu** showing all your saved AI prompts
- **Default badge** indicates your default prompt
- **Description displayed** for easy identification
- Create new prompts in the "AI Prompt Configuration" section above

### 3. **Workflow Status Badge**
- **Active (Green)**: Automation is running
- **Inactive (Gray)**: Automation is stopped
- Shows at the top-right of the "Run Automation" card

### 4. **Workflow Status Info Panel**
When a workflow exists, you'll see:
- **Status**: Running or Stopped
- **Email**: Which account is being monitored
- **Workflow ID**: Technical identifier for the n8n workflow

### 5. **Control Buttons**
- **Start Automation**: Begins email processing
  - Disabled when already running
  - Requires account and prompt selection
- **Stop Automation**: Stops email processing
  - Only visible when workflow exists
  - Disabled when workflow is already stopped

---

## 📋 Step-by-Step Usage

### **Starting Automation**

1. **Connect Gmail Account** (if not already done)
   - Go to "Connected Gmail Accounts" section
   - Click "Connect New Account"
   - Authorize Gmail access

2. **Create AI Prompt** (if not already done)
   - Go to "AI Prompt Configuration" section
   - Click "Add New Prompt"
   - Enter prompt name and instructions
   - Click "Save Prompt"

3. **Select Gmail Account**
   - In "Run Automation" section
   - Click "Select Gmail Account" dropdown
   - Choose the account you want to monitor

4. **Select AI Prompt**
   - Click "Select AI Prompt" dropdown
   - Choose the prompt you want to use for analysis

5. **Start Automation**
   - Click "Start Automation" button
   - Wait for success message
   - Workflow status will show "Active"

### **Stopping Automation**

1. **Stop the Workflow**
   - Click "Stop Automation" button
   - Wait for confirmation
   - Workflow status will show "Inactive"

2. **Workflow Deleted**
   - The n8n workflow is completely removed
   - All credentials are cleaned up
   - You can start a new automation anytime

---

## 🔄 Automation Workflow

When you **Start Automation**:

```
1. Backend validates account and prompt ✓
2. Creates Gmail OAuth2 credentials in n8n ✓
3. Creates MongoDB connection in n8n ✓
4. Generates workflow from template ✓
5. Injects your selected AI prompt ✓
6. Activates workflow in n8n ✓
7. Workflow starts monitoring Gmail ✓
```

**The workflow then:**
- ⏰ Checks for new emails **every minute**
- 📧 Extracts sender, subject, body, attachments
- 🤖 Analyzes with **Azure OpenAI GPT-4.1-mini**
- 📊 Categorizes and summarizes content
- 💾 Saves to **MongoDB** with all metadata
- ✅ Marks email as read in Gmail

When you **Stop Automation**:

```
1. Backend deactivates workflow ✓
2. Deletes workflow from n8n ✓
3. Removes Gmail credentials ✓
4. Removes MongoDB credentials ✓
5. Updates database status ✓
```

---

## 💡 Example Scenarios

### Scenario 1: Work Email Monitoring
```
Account: work@company.com
Prompt: "Work Email Categorizer"
- Categorizes: work/meeting/urgent/client
- Extracts action items and deadlines
- Identifies priority level
```

### Scenario 2: Personal Email Organizing
```
Account: personal@gmail.com
Prompt: "Personal Email Organizer"
- Categorizes: personal/bills/shopping/social
- Extracts important dates
- Identifies financial transactions
```

### Scenario 3: Multiple Account Management
```
Morning:
- Start automation for work@company.com
- Use "Work Email Categorizer" prompt

Afternoon:
- Stop work automation
- Start automation for personal@gmail.com
- Use "Personal Email Organizer" prompt
```

---

## 📊 Workflow Status Indicators

### **No Workflow**
- No status badge visible
- "Start Automation" button enabled
- "Stop Automation" button hidden

### **Workflow Active**
- **Green "Active" badge** at top-right
- Status panel shows: "Running"
- "Start Automation" shows "Already Running"
- "Stop Automation" button enabled

### **Workflow Inactive**
- **Gray "Inactive" badge** at top-right
- Status panel shows: "Stopped"
- This shouldn't normally happen (stopped workflows are deleted)
- Click "Stop Automation" to clean up

---

## 🎨 UI Improvements

### Selection Dropdowns
- **Clear labels** for account and prompt selection
- **Visual badges** for active accounts and default prompts
- **Helpful hints** when no items available
- **Disabled state** when loading

### Status Information
- **Real-time workflow status** displayed
- **Workflow details** in dedicated panel
- **Color-coded status** (green=running, gray=stopped)
- **Technical details** available (Workflow ID)

### Action Buttons
- **Start button** disabled when already running
- **Stop button** only shows when workflow exists
- **Loading states** during processing
- **Full-width buttons** for easy clicking

### Helpful Information
- **Quick tips** at the bottom
- **Error messages** are clear and actionable
- **Success notifications** confirm actions
- **Empty state messages** guide next steps

---

## 🔧 Technical Details

### API Endpoints Used

```http
# Start Workflow
POST /api/workflows/start
{
  "email": "selected-account@gmail.com",
  "aiPromptId": "prompt-id-123"
}

# Stop Workflow
POST /api/workflows/stop
{
  "email": "selected-account@gmail.com"
}

# Get Status
GET /api/workflows/status?email=selected-account@gmail.com
```

### Data Flow

```
Frontend Selection
    ↓
Backend Validation
    ↓
n8n Credential Creation
    ↓
n8n Workflow Generation
    ↓
Workflow Activation
    ↓
Gmail Monitoring Begins
    ↓
Email Processing
    ↓
MongoDB Storage
    ↓
Results Available in UI
```

---

## ⚡ Quick Reference

| Action | Steps |
|--------|-------|
| **Start** | Select account → Select prompt → Click "Start Automation" |
| **Stop** | Click "Stop Automation" → Confirm |
| **Switch Account** | Stop → Change selection → Start |
| **Change Prompt** | Stop → Change selection → Start |
| **View Status** | Look at badge or status panel |
| **Check Results** | Go to "Processed Emails" page |

---

## 🎯 Best Practices

1. **Create Multiple Prompts**
   - One for work emails
   - One for personal emails
   - One for newsletters/marketing
   - Specific prompts for different purposes

2. **Monitor Regularly**
   - Check workflow status badge
   - Review processed emails daily
   - Adjust prompts based on results

3. **Stop When Not Needed**
   - Save n8n resources
   - Only run when actively monitoring
   - Restart anytime instantly

4. **Use Descriptive Prompt Names**
   - "Work Task Extractor"
   - "Personal Bill Reminder"
   - "Meeting Scheduler"
   - Helps identify purpose quickly

---

## ✅ Summary

You now have **complete control** over your Gmail automation:

✅ **Select any connected Gmail account**  
✅ **Choose any saved AI prompt**  
✅ **Start automation with one click**  
✅ **Stop automation anytime**  
✅ **View real-time status**  
✅ **Switch configurations easily**  
✅ **Multiple workflows possible** (one per account)  

**The power is in your hands!** 🚀

