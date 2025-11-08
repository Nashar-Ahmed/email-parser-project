const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔍 Testing MongoDB Connection...\n');
console.log('MongoDB URI:', process.env.MONGODB_URI?.substring(0, 50) + '...');

mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
})
  .then(() => {
    console.log('\n✅ MongoDB Connected Successfully!');
    console.log('✅ IP whitelist is working!');
    console.log('\nClosing connection...');
    mongoose.connection.close();
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ MongoDB Connection Failed:');
    console.error(error.message);
    console.error('\n📝 Possible issues:');
    console.error('1. IP not whitelisted in MongoDB Atlas');
    console.error('2. Wrong credentials in .env file');
    console.error('3. MongoDB cluster is paused');
    console.error('4. Network/firewall blocking connection');
    process.exit(1);
  });

