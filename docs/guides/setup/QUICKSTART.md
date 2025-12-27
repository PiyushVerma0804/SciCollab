# Quick Start Guide

Get SciCollab up and running in 5 minutes!

## Prerequisites

Before starting, ensure you have:

- ✅ **Node.js 18+** - [Download](https://nodejs.org)
- ✅ **MongoDB 5.0+** - [Download](https://www.mongodb.com/try/download/community)
- ✅ **Git** - [Download](https://git-scm.com)

Check versions:
```bash
node --version    # Should be 18.x or higher
npm --version     # Should be 9.x or higher
mongod --version  # Should be 5.x or higher
```

---

## 🚀 Quick Start with Docker (Recommended)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd SciCollab
```

### 2. Start with Docker

```bash
docker-compose up --build
```

### 3. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

That's it! Skip to [First Steps](#first-steps) below.

---

## 🛠️ Manual Setup (Without Docker)

### 1. Clone and Setup

```bash
# Clone repository
git clone <repository-url>
cd SciCollab

# Run setup script (Windows)
powershell -ExecutionPolicy Bypass -File setup.ps1

# Or manually:
cd server && npm install && cd ../client && npm install && cd ..
```

### 2. Configure Environment

**Backend** (`server/.env`):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/vizdb
JWT_SECRET=your-secret-key-change-this
FRONTEND_URL=http://localhost:5173
MAX_UPLOAD_MB=100
```

**Frontend** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Start MongoDB

```bash
# Windows
mongod

# Mac/Linux
sudo systemctl start mongod
```

### 4. Start Backend

```bash
cd server
npm run dev
```

Backend runs on: http://localhost:5000

### 5. Start Frontend

Open a new terminal:

```bash
cd client
npm run dev
```

Frontend runs on: http://localhost:5173

---

## 📝 First Steps

### 1. Create an Account

1. Open http://localhost:5173
2. Click "Sign up"
3. Fill in your details:
   - Name: `Your Name`
   - Email: `you@example.com`
   - Password: `password123`
4. Click "Sign Up"

### 2. Upload a 3D Model

1. After login, you'll see the Dashboard
2. Click "Choose File" under "Upload 3D Model"
3. Select a `.glb`, `.gltf`, `.obj`, or `.ply` file
4. Wait for upload to complete

**Don't have a 3D model?**
- Download sample models from [glTF Sample Models](https://github.com/KhronosGroup/glTF-Sample-Models)
- Try `BoxAnimated.glb` for a quick test

### 3. Create a Session

1. Click "New Session" button
2. Enter a session name (e.g., "My First Session")
3. Select the uploaded file from dropdown
4. Click "Create Session"

### 4. Explore the 3D Viewer

- **Rotate**: Left-click and drag
- **Pan**: Right-click and drag
- **Zoom**: Mouse wheel or pinch

### 5. Add Annotations

1. Click "Annotate" button in the toolbar
2. Click on the 3D model where you want to add a note
3. Type your annotation text
4. Choose a color (optional)
5. Click "Add Annotation"

### 6. Test Collaboration (Optional)

1. Copy the current URL (e.g., `http://localhost:5173/session/123abc`)
2. Open a new browser window (incognito/private mode)
3. Register a different user
4. Paste the session URL
5. Now you can see real-time collaboration:
   - Camera movements sync between users
   - Annotations appear instantly
   - Chat messages are real-time

---

## 🎯 Common Use Cases

### Scientific Data Review

1. Upload a 3D molecular structure or medical scan
2. Create a session
3. Invite colleagues via session link
4. Discuss and annotate interesting features
5. Save session for later review

### Educational Demonstrations

1. Upload 3D models for teaching
2. Create sessions for each class
3. Students join and follow along
4. Use annotations to highlight key features
5. Use chat for Q&A

### Design Collaboration

1. Upload product designs or prototypes
2. Share with team members
3. Annotate areas that need changes
4. Discuss via real-time chat
5. Export annotations for documentation

---

## 📚 Key Features to Try

### ✨ Real-time Camera Sync
- Move your camera in one browser
- Watch it update in real-time in another browser
- Great for guided tours!

### 🏷️ Annotations
- Click on the model to add markers
- Add descriptive text
- Choose custom colors
- View annotations from all users

### 💬 Live Chat
- Discuss the model with collaborators
- See who's in the session
- Chat history is preserved

### 💾 Session Persistence
- Save your session state
- Come back anytime
- All annotations are preserved

### 📸 Export Snapshots
- Click "Snapshot" to save current view
- Downloads as PNG image
- Perfect for reports or documentation

---

## 🔧 Troubleshooting

### "Cannot connect to server"
- Ensure backend is running on port 5000
- Check `client/.env` has correct API URL
- Verify no firewall blocking

### "File upload fails"
- Check file size (must be < 100MB)
- Verify file format (.glb, .gltf, .obj, .ply)
- Ensure MongoDB is running

### "3D model doesn't load"
- Check browser console for errors
- Verify file uploaded successfully
- Try a different/smaller model
- Clear browser cache

### "Socket connection fails"
- Verify backend is running
- Check browser console for errors
- Ensure JWT token is valid
- Try refreshing the page

### MongoDB connection issues
```bash
# Check if MongoDB is running
# Windows:
tasklist | findstr mongod

# Mac/Linux:
ps aux | grep mongod

# If not running, start it:
mongod
```

### Port already in use
```bash
# Kill process on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

---

## 📖 Next Steps

### Learn More
- Read the [Full Documentation](./README.md)
- Check [API Documentation](./docs/API_DOCUMENTATION.md)
- Review [Socket Events](./docs/SOCKET_EVENTS.md)

### Customize
- Modify UI colors in `client/tailwind.config.js`
- Add custom file types in backend
- Extend annotation types
- Add new features!

### Deploy
- Follow [Deployment Guide](./docs/DEPLOYMENT.md)
- Deploy to production server
- Set up SSL certificates
- Configure domain names

### Contribute
- Read [Contributing Guide](./CONTRIBUTING.md)
- Report bugs
- Suggest features
- Submit pull requests

---

## 💡 Tips & Tricks

### Performance
- Keep models under 10MB for best performance
- Use `.glb` format (binary, more efficient than `.gltf`)
- Limit concurrent users per session to 10

### Best Practices
- Use descriptive session names
- Add annotations with clear text
- Save sessions regularly
- Export important annotations

### Keyboard Shortcuts (Coming Soon)
- `A` - Toggle annotation mode
- `C` - Open chat
- `S` - Save session
- `Esc` - Exit current mode

---

## 🆘 Getting Help

- **Issues**: Create an issue on GitHub
- **Documentation**: Check `/docs` folder
- **Sample Data**: See [SAMPLE_DATA.md](./docs/SAMPLE_DATA.md)
- **Community**: Join our discussion forum

---

## ✅ Checklist

Before reporting issues, verify:

- [ ] Node.js 18+ installed
- [ ] MongoDB running
- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] .env files configured correctly
- [ ] No firewall blocking ports
- [ ] Browser console has no errors

---

**Congratulations! You're now ready to use SciCollab! 🎉**

Start collaborating on 3D scientific data visualization with your team!
