# ⚡ QUICK DEMO SETUP - 3 Steps

## 🚨 STEP 1: Fix MongoDB Atlas (2 minutes)

### Current Problem:
Your `.env` has wrong credentials: `Piyush:Piyush` ❌

### Fix It:

1. **Go to:** https://cloud.mongodb.com
2. **Click:** "Database Access" → Your username → "Edit"
3. **Reset password** to something simple like: `DemoPass123`
4. **Update `server/.env` line 2:**
   ```
   MONGO_URI=mongodb+srv://YOUR_ACTUAL_USERNAME:DemoPass123@scicollab.t4byodz.mongodb.net/vizdb?retryWrites=true&w=majority
   ```
5. **Save the file** (Ctrl+S)

---

## ✅ STEP 2: Start Everything (1 minute)

### Terminal 1 - Backend:
```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/server"
npm run dev
```
**Wait for:** `MongoDB connected successfully` ✓

### Terminal 2 - Create Demo Account:
```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/server"
npm run seed-demo
```
**Note down:** Email: `demo@scicollab.com` | Password: `Demo123!`

### Terminal 3 - Frontend:
```powershell
cd "c:/Users/Pussy Verma/CascadeProjects/SciCollab/client"
npm run dev
```

---

## 🎤 STEP 3: Present (5 minutes)

1. **Open:** http://localhost:5173
2. **Show landing page** (features, UI)
3. **Login:** demo@scicollab.com / Demo123!
4. **Upload a 3D model** (download BoxAnimated.glb first)
5. **Create session** and demonstrate 3D viewer
6. **Show collaboration** in second browser

---

## 📥 Download Sample Model

**Before presentation, download this:**
- https://github.com/KhronosGroup/glTF-Sample-Models/raw/master/2.0/BoxAnimated/glTF-Binary/BoxAnimated.glb

Save it to your desktop for easy access!

---

## 🆘 If MongoDB Still Fails

### Option: Get Connection String from Atlas

1. Go to MongoDB Atlas
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. **Copy the FULL connection string**
5. Replace `<username>` and `<password>` with real values
6. Paste in `server/.env` → `MONGO_URI=...`

---

## ✅ Success Indicators

- ✓ Backend shows: `MongoDB connected successfully`
- ✓ Frontend loads at: http://localhost:5173
- ✓ Can login with demo@scicollab.com
- ✓ Can upload files
- ✓ 3D viewer works

---

## 📞 Need Help?

**Check:**
1. `server/.env` has correct MongoDB URI
2. Username and password match MongoDB Atlas
3. No special characters in password (or URL-encode them)
4. Both servers are running

**That's it! Good luck with your presentation! 🚀**
