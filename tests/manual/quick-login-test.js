import http from 'http';

function makeRequest(method, path, data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function test() {
  console.log('\n🔐 Testing SciCollab Login\n');
  console.log('=' .repeat(50));

  // Test 1: Register
  console.log('\n1️⃣ Registering test user...');
  const registerResult = await makeRequest('POST', '/auth/register', {
    name: 'Test User',
    email: 'test@scicollab.com',
    password: 'Test123!'
  });
  
  console.log(`Status: ${registerResult.status}`);
  console.log(`Message: ${registerResult.data.message}`);
  
  if (registerResult.status === 201) {
    console.log('✅ Registration successful!');
  } else if (registerResult.data.message?.includes('already exists')) {
    console.log('ℹ️  User already exists');
  } else {
    console.log('❌ Registration failed:', registerResult.data);
  }

  // Test 2: Login
  console.log('\n2️⃣ Testing login...');
  const loginResult = await makeRequest('POST', '/auth/login', {
    email: 'test@scicollab.com',
    password: 'Test123!'
  });
  
  console.log(`Status: ${loginResult.status}`);
  console.log(`Message: ${loginResult.data.message}`);
  
  if (loginResult.status === 200) {
    console.log('✅ LOGIN SUCCESSFUL!');
    console.log(`   User: ${loginResult.data.data.user.email}`);
    console.log(`   Token: ${loginResult.data.data.token.substring(0, 30)}...`);
  } else {
    console.log('❌ LOGIN FAILED!');
    console.log('   Error:', loginResult.data.message);
  }

  // Test 3: Wrong Password
  console.log('\n3️⃣ Testing wrong password...');
  const wrongPassResult = await makeRequest('POST', '/auth/login', {
    email: 'test@scicollab.com',
    password: 'WrongPassword'
  });
  
  if (wrongPassResult.status === 401) {
    console.log('✅ Correctly rejected wrong password');
  } else {
    console.log('❌ Unexpected result:', wrongPassResult);
  }

  console.log('\n' + '='.repeat(50));
  console.log('\n📋 Summary:');
  console.log('   Backend URL: http://localhost:5000');
  console.log('   Test Email: test@scicollab.com');
  console.log('   Test Password: Test123!');
  console.log('\n💡 Use these credentials in the frontend!\n');
}

test().catch(err => {
  console.error('\n❌ Test failed:', err.message);
  console.log('\n🔧 Troubleshooting:');
  console.log('   1. Is the backend running? (node server.js in server directory)');
  console.log('   2. Check port 5000 is not blocked');
  console.log('   3. Check MongoDB connection in backend console');
});
