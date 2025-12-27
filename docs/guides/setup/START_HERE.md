# 🚀 Quick Start - SciCollab

## ✅ What's Fixed

1. **Landing Page Added** - Now you see a beautiful homepage at http://localhost:5173
2. **Registration Fixed** - Backend is ready once MongoDB starts

---

## 🔧 Step-by-Step Startup Guide

### **STEP 1: Start MongoDB** ⚠️ REQUIRED FIRST

MongoDB must be running before the backend!

**Choose ONE method:**

#### Method A - Windows Service (Easiest)
```powershell
net start MongoDB
```

#### Method B - Manual Start
```powershell
mongod
```

**Verify MongoDB is Running:**
```powershell
mongosh --eval "db.runCommand({ping:1})"
```
✅ You should see: `{ ok: 1 }`

---

### **STEP 2: Start Backend Server** (Port 5000)

Open a new terminal:

```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/server"
npm run dev
```

**Wait for these messages:**
```
✓ MongoDB connected successfully
Server running on port 5000
Socket.IO initialized
```

---

### **STEP 3: Start Frontend Server** (Port 5173)

Open another terminal:

```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/client"
npm run dev
```

**Wait for:**
```
VITE ready in XXXms
➜  Local:   http://localhost:5173/
```

---

### **STEP 4: Access the Application**

Open your browser and go to:
```
http://localhost:5173
```

You should now see:
- ✨ **Beautiful Landing Page** with features and CTAs
- 🔐 **Register** button to create an account
- 🚀 **Sign In** button for existing users

---

## 🎯 Current Status

| Component | Port | Status | Action Needed |
|-----------|------|--------|---------------|
| **Frontend** | 5173 | ✅ Running | Access at http://localhost:5173 |
| **Backend** | 5000 | ❌ Not Running | **Start MongoDB first!** |
| **MongoDB** | 27017 | ❓ Unknown | **Check and start** |

---

## 🐛 Troubleshooting

### Registration Still Failing?

**Problem:** Backend can't connect to MongoDB

**Solution:**
1. Check if MongoDB is running:
   ```powershell
   Get-Process mongod
   ```

2. If not running, start it:
   ```powershell
   net start MongoDB
   ```

3. Restart backend:
   ```powershell
   cd server
   npm run dev
   ```

### Backend Won't Start?

**Check the error message in terminal:**

**Error: "MONGO_URI undefined"**
- Edit `server/.env` file
- Make sure this line exists: `MONGO_URI=mongodb://localhost:27017/vizdb`
- Save and restart

**Error: "MongoServerError"**
- MongoDB isn't running
- Start MongoDB: `net start MongoDB`

### Frontend Shows Blank Page?

- Clear browser cache (Ctrl + Shift + Delete)
- Hard refresh (Ctrl + F5)
- Check browser console for errors (F12)

---

## 📸 What You Should See

### Landing Page
- Hero section with "Collaborative 3D Scientific Visualization"
- Feature cards (Real-Time Collaboration, Annotations, 3D Formats)
- Use cases for Researchers, Educators, Teams
- "Get Started" and "Sign In" buttons

### After Registration
- Redirect to Dashboard
- Upload section for 3D models
- Session management
- User profile

---

## ✨ New Features

### Landing Page Includes:
- Professional hero section
- Feature highlights with icons
- Use case examples
- Call-to-action buttons
- Beautiful gradient design
- Responsive layout

---

## 🎓 Next Steps

1. **Start MongoDB** (if not running)
2. **Restart Backend** (will now connect successfully)
3. **Refresh Frontend** (http://localhost:5173)
4. **Click "Get Started"** to register
5. **Upload a 3D model** and create your first session!

---

## 💡 Quick Commands Reference

### Check What's Running
```powershell
# MongoDB
Get-Process mongod

# Backend (port 5000)
Test-NetConnection localhost -Port 5000

# Frontend (port 5173)
Test-NetConnection localhost -Port 5173
```

### Start Everything
```powershell
# Terminal 1: MongoDB
net start MongoDB

# Terminal 2: Backend
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/server"
npm run dev

# Terminal 3: Frontend  
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/client"
npm run dev
```

### Stop Everything
```powershell
# Stop Node processes
Get-Process node | Stop-Process -Force

# Stop MongoDB (optional)
net stop MongoDB
```

---

## 🆘 Need Help?

1. **MongoDB Issues** → See [RUN_GUIDE.md](./RUN_GUIDE.md) Section 1
2. **Backend Issues** → See [RUN_GUIDE.md](./RUN_GUIDE.md) Section 2
3. **Frontend Issues** → See [RUN_GUIDE.md](./RUN_GUIDE.md) Section 3
4. **General Setup** → See [QUICKSTART.md](./QUICKSTART.md)

---

**Ready? Start with MongoDB, then enjoy your new landing page! 🎉**
