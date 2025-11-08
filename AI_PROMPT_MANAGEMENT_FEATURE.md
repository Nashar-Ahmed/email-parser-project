# ✨ AI Prompt Management Feature

## 🎯 Overview

The Gmail Configuration page now has a complete AI Prompt management system that allows users to:
- Create multiple AI prompts
- Save them to MongoDB
- View all saved prompts in a list
- Select prompts to use for automation
- Delete prompts they no longer need

---

## 📊 Features

### 1. **Create Multiple Prompts**
- Click "Add New Prompt" button to create a new prompt
- Enter a name/description for easy identification
- Write detailed AI instructions
- Save to MongoDB linked to your Gmail account

### 2. **View Saved Prompts List**
- See all your saved prompts in an organized list
- Each prompt shows:
  - Name/Description
  - Preview of the AI instructions (first 2 lines)
  - Default badge (if set as default)
  - Delete button
  - Checkmark when selected

### 3. **Select & Use Prompts**
- Click on any prompt to select it
- Selected prompt appears in the "Active Prompt" display
- Use the selected prompt for email automation

### 4. **Delete Prompts**
- Click the trash icon on any prompt to delete it
- Soft delete (sets `isActive: false` in MongoDB)
- Automatic toast notification on delete

---

## 🎨 UI Layout

```
┌────────────────────────────────────────────────────────┐
│ AI Prompt Configuration                                │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Saved AI Prompts                 [+ Add New Prompt]   │
│                                                        │
│ ┌────────────────────────────────────────────────┐   │
│ │ ✓ Extract Action Items            [Default] 🗑️ │   │
│ │   Analyze this email and extract action items...│   │
│ ├────────────────────────────────────────────────┤   │
│ │   Categorize Emails                        🗑️  │   │
│ │   Read the email and categorize it into...    │   │
│ ├────────────────────────────────────────────────┤   │
│ │   Summarize Important Points               🗑️  │   │
│ │   Provide a brief summary of...               │   │
│ └────────────────────────────────────────────────┘   │
│                                                        │
│ Active Prompt                                          │
│ ┌────────────────────────────────────────────────┐   │
│ │ Analyze this email and extract action items... │   │
│ │ Format the response as a bulleted list...      │   │
│ └────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────┘
```

### When Creating New Prompt:
```
┌────────────────────────────────────────────────────────┐
│ Create New Prompt                           [Cancel]   │
│                                                        │
│ Prompt Name/Description                                │
│ ┌────────────────────────────────────────────────┐   │
│ │ e.g., Extract Action Items                     │   │
│ └────────────────────────────────────────────────┘   │
│                                                        │
│ AI Instructions                                        │
│ ┌────────────────────────────────────────────────┐   │
│ │ Analyze this email and extract action items... │   │
│ │                                                 │   │
│ │                                                 │   │
│ └────────────────────────────────────────────────┘   │
│                                          [Save Prompt] │
└────────────────────────────────────────────────────────┘
```

---

## 🔧 Technical Implementation

### Frontend Components

**AIPromptInput Component** (`src/features/gmail-config/components/ai-prompt-input/ai-prompt-input.tsx`)
- **Props:**
  - `value` - Current prompt text
  - `savedPrompts` - Array of saved prompts from MongoDB
  - `onSave` - Handler for creating new prompts
  - `onSelectPrompt` - Handler for selecting a prompt
  - `onDelete` - Handler for deleting prompts
  - `isLoading` - Loading state

- **Features:**
  - List view of all saved prompts
  - Create new prompt form
  - Active prompt display
  - Delete functionality
  - Visual selection indicator (checkmark)
  - Default badge display

### Backend API Endpoints

**Base URL:** `http://localhost:5000/api/prompts`

#### 1. **Get All Prompts**
```http
GET /api/prompts?userEmail=bijoy.ruet.cse13@gmail.com

Response:
{
  "success": true,
  "data": [
    {
      "_id": "abc123",
      "userEmail": "bijoy.ruet.cse13@gmail.com",
      "name": "Extract Action Items",
      "prompt": "Analyze this email and extract...",
      "description": "Extract action items",
      "isDefault": true,
      "isActive": true,
      "createdAt": "2025-11-05T10:00:00.000Z",
      "updatedAt": "2025-11-05T10:00:00.000Z"
    }
  ]
}
```

#### 2. **Create Prompt**
```http
POST /api/prompts

Body:
{
  "userEmail": "bijoy.ruet.cse13@gmail.com",
  "name": "Categorize Emails",
  "prompt": "Read the email and categorize...",
  "description": "Categorize incoming emails",
  "isDefault": false
}

Response:
{
  "success": true,
  "message": "AI prompt created successfully",
  "data": {
    "_id": "xyz789",
    "userEmail": "bijoy.ruet.cse13@gmail.com",
    ...
  }
}
```

#### 3. **Delete Prompt**
```http
DELETE /api/prompts/:id

Body:
{
  "userEmail": "bijoy.ruet.cse13@gmail.com"
}

Response:
{
  "success": true,
  "message": "Prompt deleted successfully"
}
```

### Database Schema

**MongoDB Collection:** `aiprompts`

```typescript
{
  _id: ObjectId,
  userEmail: string,          // Gmail account email
  name: string,               // Prompt name/title
  prompt: string,             // Full AI instructions
  description?: string,       // Optional description
  isActive: boolean,          // Soft delete flag
  isDefault: boolean,         // Default prompt for user
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `{ userEmail: 1 }` - Fast lookup by user
- `{ userEmail: 1, isDefault: 1 }` - Unique default per user

---

## 🔄 Data Flow

### Creating a Prompt:
1. User clicks "Add New Prompt"
2. Fills in name and AI instructions
3. Clicks "Save Prompt"
4. Frontend calls `createAIPrompt()`
5. Service gets connected Gmail account email
6. POST request to `/api/prompts` with userEmail
7. Backend saves to MongoDB
8. React Query invalidates cache
9. Prompts list automatically refreshes
10. Success toast notification

### Selecting a Prompt:
1. User clicks on a prompt in the list
2. `handleSelectPrompt()` is called
3. Selected prompt is highlighted (checkmark + border)
4. Prompt text is displayed in "Active Prompt" section
5. Prompt is ready to use for automation

### Deleting a Prompt:
1. User clicks trash icon
2. `handleDeletePrompt()` is called
3. DELETE request to `/api/prompts/:id` with userEmail
4. Backend sets `isActive: false` (soft delete)
5. React Query invalidates cache
6. Prompts list automatically refreshes
7. Success toast notification

---

## 💡 User Workflow

### First Time User:
1. Connect Gmail account
2. See "No saved prompts yet" message
3. Click "Create Your First Prompt"
4. Enter prompt name and instructions
5. Save
6. See prompt appear in the list

### Regular Use:
1. View list of saved prompts
2. Click on a prompt to select it
3. Use it for automation (Run Automation button)
4. Create more prompts as needed
5. Delete unused prompts

### Example Prompts:

**1. Extract Action Items**
```
Analyze this email and extract all action items. 
Format as a numbered list with:
- Action description
- Deadline (if mentioned)
- Priority level
```

**2. Categorize Emails**
```
Read the email and categorize it into one of these categories:
- Urgent
- Follow-up
- Information
- Spam
Provide a brief reason for the categorization.
```

**3. Summarize Important Points**
```
Provide a 2-3 sentence summary of the email focusing on:
- Main topic
- Key decisions
- Required actions
```

---

## 🎯 Benefits

### For Users:
- ✅ **Flexibility** - Create different prompts for different purposes
- ✅ **Reusability** - Save and reuse successful prompts
- ✅ **Organization** - Keep prompts organized with descriptive names
- ✅ **Easy Selection** - Quickly switch between prompts
- ✅ **Clean Management** - Delete prompts you no longer need

### For Automation:
- ✅ **Consistency** - Same prompt produces consistent results
- ✅ **Versioning** - Keep multiple versions of prompts
- ✅ **Testing** - Test different prompts to find what works best
- ✅ **User-Specific** - Each Gmail account has its own prompts

---

## 🧪 Testing the Feature

### Test Scenario 1: Create First Prompt
1. Navigate to Gmail Configuration
2. Scroll to AI Prompt Configuration
3. Click "Create Your First Prompt"
4. Enter:
   - Name: "Extract Action Items"
   - Instructions: "Analyze email and list action items"
5. Click "Save Prompt"
6. Verify prompt appears in list
7. Check MongoDB to confirm data saved

### Test Scenario 2: Create Multiple Prompts
1. Click "Add New Prompt"
2. Create "Categorize Emails" prompt
3. Click "Add New Prompt" again
4. Create "Summarize Email" prompt
5. Verify all 3 prompts appear in list

### Test Scenario 3: Select and Use Prompt
1. Click on "Extract Action Items" prompt
2. Verify it's highlighted with checkmark
3. See prompt text in "Active Prompt" section
4. Click "Run Automation"
5. Verify automation uses selected prompt

### Test Scenario 4: Delete Prompt
1. Hover over a prompt
2. Click trash icon
3. Verify toast notification
4. Verify prompt removed from list
5. Check MongoDB - `isActive` should be false

---

## 🐛 Troubleshooting

### Prompts Not Showing?
- Check if Gmail account is connected
- Verify MongoDB connection
- Check browser console for errors
- Ensure backend is running

### Can't Create Prompts?
- Verify you have a connected Gmail account
- Check that prompt name and instructions are filled
- Check backend logs for errors

### Prompts Not Saving?
- Verify userEmail is being sent in request
- Check MongoDB connection
- Verify backend `/api/prompts` endpoint is working

---

## 🚀 Next Steps

After creating prompts, you can:
1. Select a prompt to use
2. Click "Run Automation"
3. View processed emails in "Processed Emails" page
4. Create more specialized prompts
5. Test different prompts to optimize results

---

## 📝 Summary

You now have a complete AI prompt management system that allows you to:
- ✅ Create unlimited prompts
- ✅ Save them to MongoDB  
- ✅ View all prompts in a list
- ✅ Select prompts for automation
- ✅ Delete unwanted prompts
- ✅ Everything is linked to your Gmail account

**The system is ready to use!** 🎉

