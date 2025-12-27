import fs from 'fs';
import path from 'path';
import FormData from 'form-data';
import axios from 'axios';

// Test the file upload functionality
async function testFileUpload() {
  try {
    // First, login to get a token
    console.log('1. Logging in to get auth token...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'demo@scicollab.com',
      password: 'Demo123!'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful');

    // Create a test file if it doesn't exist
    const testFilePath = path.join(process.cwd(), 'test-model.glb');
    if (!fs.existsSync(testFilePath)) {
      console.log('2. Creating a test 3D model file...');
      // Create a simple test file (this won't be a valid 3D model but will test the upload)
      const testContent = JSON.stringify({
        asset: { version: '2.0' },
        scenes: [{ nodes: [] }],
        nodes: [],
        meshes: []
      });
      fs.writeFileSync(testFilePath, testContent);
      console.log('✅ Test file created');
    }

    // Upload the file
    console.log('3. Uploading the 3D model...');
    const form = new FormData();
    form.append('file', fs.createReadStream(testFilePath));

    const uploadResponse = await axios.post('http://localhost:5000/api/files/upload', form, {
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${token}`
      },
      maxContentLength: 500 * 1024 * 1024, // 500MB
      maxBodyLength: 500 * 1024 * 1024 // 500MB
    });

    console.log('✅ File uploaded successfully!');
    console.log('File details:', uploadResponse.data.data.file);

    // Clean up test file
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
      console.log('🧹 Test file cleaned up');
    }

  } catch (error) {
    console.error('❌ Error during upload test:', error.response?.data || error.message);
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

// Check if required packages are installed
async function checkDependencies() {
  try {
    await import('axios');
    await import('form-data');
    console.log('✅ Dependencies are installed');
    await testFileUpload();
  } catch (error) {
    console.log('❌ Missing dependencies. Installing...');
    const { execSync } = await import('child_process');
    try {
      execSync('npm install axios form-data', { stdio: 'inherit' });
      console.log('✅ Dependencies installed');
      await testFileUpload();
    } catch (installError) {
      console.error('❌ Failed to install dependencies:', installError.message);
    }
  }
}

checkDependencies();
