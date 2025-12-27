import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
  try {
    console.log('Connecting to MongoDB...');
    
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ Successfully connected to MongoDB');
    
    // Check if the 'uploads' collection exists
    const collections = await mongoose.connection.db.listCollections().toArray();
    const uploadsCollectionExists = collections.some(c => c.name === 'uploads.files');
    
    console.log('\n📊 Database Collections:');
    collections.forEach(c => console.log(`- ${c.name}`));
    
    if (!uploadsCollectionExists) {
      console.log('\n⚠️  Warning: "uploads.files" collection not found. It will be created on first file upload.');
    }
    
    await mongoose.connection.close();
    console.log('\n🔌 Connection closed');
  } catch (error) {
    console.error('❌ Connection error:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

testConnection();
