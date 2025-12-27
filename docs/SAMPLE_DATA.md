# Sample Data for Testing

## Sample 3D Models

For testing the platform, you can use the following sample 3D models:

### Free 3D Models

1. **glTF Sample Models**
   - Repository: https://github.com/KhronosGroup/glTF-Sample-Models
   - Download any `.glb` or `.gltf` file
   - Recommended: `BoxAnimated.glb` (small, animated)

2. **Sketchfab**
   - Website: https://sketchfab.com
   - Search for models with "Download" option
   - Choose CC0 or CC-BY licensed models

3. **Poly Haven**
   - Website: https://polyhaven.com/models
   - All models are CC0 (public domain)
   - Download in `.glb` format

### Creating Test Data

#### Option 1: Using the Web Interface

1. Register a new account at http://localhost:5173/register
2. Login with your credentials
3. Upload a 3D model file (`.glb`, `.gltf`, `.obj`, `.ply`)
4. Create a new session with the uploaded file
5. Invite other users or open in multiple browsers to test collaboration

#### Option 2: Using cURL

```bash
# 1. Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Save the token from response

# 2. Upload a file
curl -X POST http://localhost:5000/api/files/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/model.glb"

# Save the fileId from response

# 3. Create a session
curl -X POST http://localhost:5000/api/sessions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Session",
    "fileId": "FILE_ID_HERE",
    "isPublic": false
  }'
```

### Sample Model Recommendations

#### Small Models (< 1MB) - Good for testing
- BoxAnimated.glb
- Cube.glb
- Triangle.glb

#### Medium Models (1-10MB) - Realistic testing
- DamagedHelmet.glb
- BrainStem.glb
- Avocado.glb

#### Large Models (> 10MB) - Performance testing
- SciFiHelmet.glb
- Flight Helmet.glb

### Creating a Simple Test Model

If you have Blender installed:

1. Open Blender
2. Create a simple object (cube, sphere, etc.)
3. File → Export → glTF 2.0
4. Choose Binary (.glb)
5. Export

### Test Scenarios

#### Scenario 1: Basic Upload and View
1. Register and login
2. Upload a small model
3. Create a session
4. Verify 3D viewer loads correctly

#### Scenario 2: Real-time Collaboration
1. Create a session in Browser 1
2. Copy the session URL
3. Open Browser 2 (incognito/different profile)
4. Register a different user
5. Join the session using the URL
6. Move camera in Browser 1
7. Verify camera syncs in Browser 2

#### Scenario 3: Annotations
1. Join a session
2. Click "Annotate" button
3. Click on the 3D model
4. Add annotation text
5. Verify annotation appears as a marker
6. Open in another browser
7. Verify annotation is visible

#### Scenario 4: Chat
1. Join a session with 2+ users
2. Send messages in chat
3. Verify messages appear for all users
4. Check timestamp and user names

#### Scenario 5: Session Persistence
1. Create a session and add annotations
2. Close the browser
3. Reopen and navigate to the session
4. Verify annotations are still present
5. Verify camera state is restored

### Database Seeding

To populate the database with test data, create a seed script:

```javascript
// server/scripts/seed.js
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import bcrypt from 'bcryptjs';

async function seed() {
  await mongoose.connect('mongodb://localhost:27017/vizdb');
  
  // Create test users
  const users = [
    {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      passwordHash: await bcrypt.hash('password123', 10)
    },
    {
      name: 'Bob Smith',
      email: 'bob@example.com',
      passwordHash: await bcrypt.hash('password123', 10)
    }
  ];
  
  await User.insertMany(users);
  console.log('Database seeded!');
  
  await mongoose.connection.close();
}

seed();
```

Run with: `node server/scripts/seed.js`

### Performance Testing Data

For testing with multiple concurrent users:

1. Create 5-10 test accounts
2. Upload 3-5 different models
3. Create 5-10 sessions
4. Use a tool like Artillery or k6 for load testing

### Cleanup

To clear test data:

```bash
# Connect to MongoDB
mongo vizdb

# Clear collections
db.users.deleteMany({ email: { $regex: /example.com$/ } })
db.sessions.deleteMany({})
db.annotations.deleteMany({})
db.files.deleteMany({})
db.uploads.files.deleteMany({})
db.uploads.chunks.deleteMany({})
```

Or use the cleanup script:

```javascript
// server/scripts/cleanup.js
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Session from '../src/models/Session.js';
import Annotation from '../src/models/Annotation.js';
import FileMetadata from '../src/models/FileMetadata.js';

async function cleanup() {
  await mongoose.connect('mongodb://localhost:27017/vizdb');
  
  // Delete test data
  await User.deleteMany({ email: { $regex: /example.com$/ } });
  await Session.deleteMany({});
  await Annotation.deleteMany({});
  await FileMetadata.deleteMany({});
  
  // Clear GridFS
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'uploads'
  });
  
  const files = await bucket.find().toArray();
  for (const file of files) {
    await bucket.delete(file._id);
  }
  
  console.log('Cleanup complete!');
  await mongoose.connection.close();
}

cleanup();
```

### Expected Results

After loading sample data, you should have:
- 2+ test user accounts
- 2+ uploaded 3D models
- 1+ active session
- Sample annotations in sessions
- Chat messages in sessions

### Troubleshooting

If models don't load:
1. Check file size (< 100MB)
2. Verify file format (.glb, .gltf, .obj, .ply)
3. Check browser console for errors
4. Verify file was uploaded successfully
5. Check network tab for streaming requests

If collaboration doesn't work:
1. Verify Socket.IO connection in browser console
2. Check that both users are in the same session
3. Verify JWT tokens are valid
3. Check server logs for socket errors
