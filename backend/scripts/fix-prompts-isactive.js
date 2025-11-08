/**
 * Migration Script: Fix isActive field for existing AI Prompts
 * 
 * This script updates all existing AI prompts in the database to ensure
 * they have the isActive field set to true (if not already set).
 */

require('dotenv').config();
const mongoose = require('mongoose');

// MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in environment variables');
  process.exit(1);
}

// Define the AIPrompt schema (same as the model)
const AIPromptSchema = new mongoose.Schema(
  {
    userEmail: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const AIPrompt = mongoose.model('AIPrompt', AIPromptSchema);

async function fixPrompts() {
  try {
    console.log('\n🔧 Starting AI Prompt Migration...\n');
    console.log('Connecting to MongoDB...');
    
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find all prompts
    console.log('Fetching all AI prompts...');
    const allPrompts = await AIPrompt.find({});
    console.log(`📊 Found ${allPrompts.length} total prompts\n`);

    // Find prompts without isActive field
    const promptsWithoutIsActive = await AIPrompt.find({ 
      isActive: { $exists: false } 
    });
    console.log(`🔍 Found ${promptsWithoutIsActive.length} prompts without isActive field\n`);

    if (promptsWithoutIsActive.length === 0) {
      console.log('✨ All prompts already have isActive field set!');
    } else {
      console.log('Updating prompts...');
      
      // Update all prompts without isActive to have isActive: true
      const result = await AIPrompt.updateMany(
        { isActive: { $exists: false } },
        { $set: { isActive: true } }
      );

      console.log(`✅ Updated ${result.modifiedCount} prompts\n`);
    }

    // Display summary
    console.log('📋 Summary by User:');
    const promptsByUser = await AIPrompt.aggregate([
      { $match: { isActive: { $ne: false } } },
      { 
        $group: { 
          _id: '$userEmail', 
          count: { $sum: 1 },
          prompts: { 
            $push: { 
              name: '$name', 
              description: '$description',
              isDefault: '$isDefault'
            } 
          }
        } 
      },
      { $sort: { count: -1 } }
    ]);

    promptsByUser.forEach(user => {
      console.log(`\n👤 ${user._id}: ${user.count} prompt(s)`);
      user.prompts.forEach(prompt => {
        const defaultBadge = prompt.isDefault ? ' [DEFAULT]' : '';
        console.log(`   - ${prompt.name}${defaultBadge}`);
        if (prompt.description) {
          console.log(`     ${prompt.description}`);
        }
      });
    });

    console.log('\n✅ Migration completed successfully!\n');
    
  } catch (error) {
    console.error('\n❌ Error during migration:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run the migration
fixPrompts();

