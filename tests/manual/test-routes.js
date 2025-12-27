import http from 'http';

function testRoute(path) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      resolve({ path, status: res.statusCode });
    });

    req.on('error', (e) => {
      resolve({ path, error: e.message });
    });

    req.end();
  });
}

async function testAllRoutes() {
  console.log('\n🧪 Testing Backend Routes\n');
  console.log('='.repeat(60));

  const routes = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/sessions/my-sessions',
    '/api/files/my-files',
    '/api/annotations',
  ];

  for (const route of routes) {
    const result = await testRoute(route);
    const status = result.error ? '❌ ERROR' : 
                   result.status === 404 ? '❌ 404' :
                   result.status === 401 ? '✅ 401 (Auth required)' :
                   `✅ ${result.status}`;
    console.log(`${status.padEnd(25)} ${route}`);
  }

  console.log('='.repeat(60));
  console.log('\n💡 401 status is expected (routes require authentication)');
  console.log('💡 404 status means route is not registered\n');
}

testAllRoutes().catch(console.error);
