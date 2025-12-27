import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

dotenv.config();

async function testConnection() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Successfully connected to MongoDB');
    
    // Check if users collection exists
    const collections = await mongoose.connection.db.listCollections().toArray();
    const userCollectionExists = collections.some(c => c.name === 'users');
    
    console.log('\n📊 Database Collections:');
    collections.forEach(c => console.log(`- ${c.name}`));
    
    if (userCollectionExists) {
      const User = mongoose.model('User');
      const demoUser = await User.findOne({ email: 'demo@scicollab.com' });
      console.log('\n👤 Demo User Status:', demoUser ? 'Exists' : 'Not Found');
    }
    
    await mongoose.connection.close();
    console.log('\n🔌 Connection closed');
  } catch (error) {
    console.error('❌ Connection error:', error.message);
    process.exit(1);
  }
}

testConnection();
