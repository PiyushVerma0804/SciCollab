# 🚀 How to Run SciCollab

This guide explains how to run the frontend and backend separately.

---

## 📋 Prerequisites

Before running, ensure you have:

- ✅ **Node.js 18+** installed
- ✅ **MongoDB** installed and running
- ✅ Dependencies installed (run `setup.ps1` if not done)

---

## 🗄️ SECTION 1: MongoDB (Required First)

MongoDB **must be running** before starting the backend.

### Start MongoDB

**Option A - If installed as Windows Service:**
```powershell
net start MongoDB
```

**Option B - If installed manually:**
```powershell
mongod
```

**Option C - Check if already running:**
```powershell
Get-Process mongod
```

### Verify MongoDB is Running
```powershell
mongosh --eval "db.runCommand({ping:1})"
```

You should see: `{ ok: 1 }`

---

## 🔧 SECTION 2: Backend Server

The backend runs on **port 5000** and provides the API and WebSocket server.

### Directory
```
c:/Users/Pussy Verma/CascadeProjects/SciCollab/server
```

### Start Backend

**Method 1 - Using the startup script (Recommended):**
```powershell
# From project root
.\start-backend.ps1
```

**Method 2 - Manual:**
```powershell
# Navigate to server directory
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/server"

# Start development server
npm run dev
```

**Method 3 - Production mode:**
```powershell
cd server
npm start
```

### Backend URLs
- **API Base**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/health
- **Socket.IO**: ws://localhost:5000

### Backend Environment Variables
Located at: `server/.env`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/vizdb
JWT_SECRET=supersecret_change_in_production
FRONTEND_URL=http://localhost:5173
MAX_UPLOAD_MB=100
NODE_ENV=development
```

### Verify Backend is Running
```powershell
# Test API endpoint
Invoke-WebRequest http://localhost:5000/health
```

---

## 🎨 SECTION 3: Frontend Application

The frontend runs on **port 5173** and provides the React UI.

### Directory
```
c:/Users/Pussy Verma/CascadeProjects/SciCollab/client
```

### Start Frontend

**Method 1 - Using the startup script (Recommended):**
```powershell
# From project root
.\start-frontend.ps1
```

**Method 2 - Manual:**
```powershell
# Navigate to client directory
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/client"

# Start development server
npm run dev
```

**Method 3 - Build for production:**
```powershell
cd client
npm run build
```

### Frontend URLs
- **Application**: http://localhost:5173
- **Network Access**: http://192.168.x.x:5173

### Frontend Environment Variables
Located at: `client/.env`

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### Access the Application
Open your browser and go to: **http://localhost:5173**

---

## 🎯 Quick Start - Run Both Servers

### Option 1: Using PowerShell Scripts (Easiest)

**Terminal 1 - Backend:**
```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab"
.\start-backend.ps1
```

**Terminal 2 - Frontend:**
```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab"
.\start-frontend.ps1
```

### Option 2: Manual Method

**Terminal 1 - Backend:**
```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/server"
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/client"
npm run dev
```

---

## 🔍 Troubleshooting

### Backend Issues

#### "Cannot connect to MongoDB"
```powershell
# Check MongoDB status
Get-Process mongod

# If not running, start it
net start MongoDB
# OR
mongod
```

#### "Port 5000 already in use"
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

#### "MONGO_URI undefined"
- Check `server/.env` file exists
- Verify `MONGO_URI=mongodb://localhost:27017/vizdb` is on one line
- No spaces around `=`
- No quotes around the value

### Frontend Issues

#### "Cannot connect to backend"
- Verify backend is running on port 5000
- Check `client/.env` has correct `VITE_API_URL`
- Clear browser cache and restart

#### "Port 5173 already in use"
```powershell
# Find and kill process
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

## 📊 Checking Status

### Is Backend Running?
```powershell
# Check process
Get-Process node

# Check port
Test-NetConnection localhost -Port 5000

# Test API
Invoke-WebRequest http://localhost:5000/health
```

### Is Frontend Running?
```powershell
# Check port
Test-NetConnection localhost -Port 5173

# Or open in browser
start http://localhost:5173
```

### Is MongoDB Running?
```powershell
# Check service
Get-Service MongoDB

# Check process
Get-Process mongod

# Test connection
mongosh --eval "db.runCommand({ping:1})"
```

---

## 🛑 Stopping Servers

### Stop Backend
Press `Ctrl + C` in the backend terminal

### Stop Frontend
Press `Ctrl + C` in the frontend terminal

### Stop All Node Processes
```powershell
Get-Process node | Stop-Process -Force
```

### Stop MongoDB
```powershell
# If running as service
net stop MongoDB

# If running manually
# Press Ctrl + C in MongoDB terminal
```

---

## 📝 Development Workflow

### Typical Development Session

1. **Start MongoDB**
   ```powershell
   net start MongoDB
   ```

2. **Start Backend** (Terminal 1)
   ```powershell
   cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab"
   .\start-backend.ps1
   ```
   Wait for: `✓ MongoDB connected successfully`

3. **Start Frontend** (Terminal 2)
   ```powershell
   cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab"
   .\start-frontend.ps1
   ```
   Wait for: `Local: http://localhost:5173/`

4. **Open Browser**
   - Go to http://localhost:5173
   - Register a new account
   - Start using the application!

### Making Changes

**Backend Changes:**
- Edit files in `server/src/`
- Nodemon will auto-restart the server
- Check terminal for any errors

**Frontend Changes:**
- Edit files in `client/src/`
- Vite will hot-reload automatically
- Changes appear in browser instantly

---

## 🎉 Success Indicators

### Backend is Ready When You See:
```
✓ MongoDB connected successfully
Server running on port 5000
Socket.IO initialized
```

### Frontend is Ready When You See:
```
VITE v5.x.x ready in XXXms
➜ Local:   http://localhost:5173/
```

### MongoDB is Ready When You See:
```
{ ok: 1 }
```

---

## 📞 Need Help?

- Check [README.md](./README.md) for full documentation
- See [QUICKSTART.md](./QUICKSTART.md) for initial setup
- Review [TROUBLESHOOTING](#troubleshooting) section above
- Check console/terminal for error messages

---

## 🚀 Ready to Go!

Your application should now be running at:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **Database**: mongodb://localhost:27017/vizdb

**Happy coding! 🎨**
