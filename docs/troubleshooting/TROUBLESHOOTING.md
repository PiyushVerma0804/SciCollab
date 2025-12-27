# 🔧 SciCollab Troubleshooting Guide

## ✅ Issue Fixed: 403 Forbidden Error

### **Problem:**
Users trying to join a session via shared link were getting "403 Forbidden" error.

### **Root Cause:**
The session access control was checking if users were already participants before allowing access, but new users weren't being added automatically.

### **Solution Implemented:**
- ✅ Auto-add users to session when they access it via link
- ✅ Users automatically get "viewer" role when joining
- ✅ Works for both REST API and WebSocket connections
- ✅ No manual "join" action required

### **How It Works Now:**
1. User clicks session link
2. System checks if session exists
3. If user is not a participant → **Automatically adds them as viewer**
4. User can now access the session
5. Real-time collaboration starts immediately

---

## 🐛 Common Issues & Solutions

### **1. 403 Forbidden Error** ✅ FIXED
**Symptoms:**
- "Access denied" message
- Can't load session
- Console shows 403 error

**Solution:**
- ✅ Already fixed! Users are now auto-added to sessions
- Just refresh the page if you still see this error
- Make sure you're logged in

---

### **2. Model Not Rendering**
**Symptoms:**
- Black screen in session
- "Loading..." never completes
- No 3D model visible

**Solutions:**
1. **Check file format:**
   - Supported: `.glb`, `.gltf`, `.obj`, `.ply`
   - Recommended: `.glb` (best performance)

2. **Check file size:**
   - Max: 500MB
   - Recommended: < 50MB for smooth loading

3. **Check browser console (F12):**
   - Look for loading errors
   - Check network tab for failed requests

4. **Try these fixes:**
   ```
   - Refresh page (Ctrl+F5)
   - Clear browser cache
   - Try different browser
   - Re-upload the file
   ```

---

### **3. WebSocket Connection Issues**
**Symptoms:**
- "Socket error" in console
- Real-time updates not working
- Can't see other users

**Solutions:**
1. **Check connection:**
   - Look for "Socket connected" in console
   - Should show a socket ID

2. **Firewall/Network:**
   - Ensure WebSocket ports are open
   - Check if corporate firewall blocks WebSockets
   - Try different network if possible

3. **Browser issues:**
   - Update browser to latest version
   - Disable browser extensions temporarily
   - Try incognito/private mode

4. **Server issues:**
   - Check if backend is running (port 5000)
   - Look at server console for errors
   - Restart backend server if needed

---

### **4. Annotations Not Appearing**
**Symptoms:**
- Click on model but nothing happens
- Annotations don't show for others
- Can't add annotation text

**Solutions:**
1. **Check annotation mode:**
   - Click "Annotate" button (should turn blue)
   - Must be in annotation mode to add markers

2. **Click on the model:**
   - Click directly on the 3D model surface
   - Not on empty space around it

3. **Check permissions:**
   - Viewers can't add annotations
   - Need Editor or Owner role

4. **WebSocket connection:**
   - Ensure WebSocket is connected
   - Check console for socket errors

---

### **5. Chat Messages Not Sending**
**Symptoms:**
- Messages don't appear
- Send button doesn't work
- Others can't see your messages

**Solutions:**
1. **Check WebSocket:**
   - Must be connected to send messages
   - Look for "Socket connected" in console

2. **Check input:**
   - Message can't be empty
   - Try typing something and press Enter

3. **Session permissions:**
   - Ensure chat is enabled for the session
   - Check if you're in the session

---

### **6. React Router Warnings**
**Symptoms:**
- Yellow warnings in console about React Router
- Mentions "v7_startTransition" or "v7_relativeSplatPath"

**Impact:**
- ⚠️ These are just warnings, not errors
- App works normally
- Will be addressed in future React Router update

**Solution:**
- Safe to ignore for now
- Doesn't affect functionality

---

### **7. React DevTools Warning**
**Symptoms:**
- Message about downloading React DevTools

**Impact:**
- ⚠️ Just an informational message
- Not an error

**Solution:**
- Optional: Install React DevTools browser extension
- Or simply ignore - doesn't affect app

---

## 🔍 Debugging Steps

### **Step 1: Check Browser Console**
```
1. Press F12 to open DevTools
2. Go to Console tab
3. Look for errors (red text)
4. Note the error message
```

### **Step 2: Check Network Tab**
```
1. Open DevTools (F12)
2. Go to Network tab
3. Refresh page
4. Look for failed requests (red)
5. Click on failed request to see details
```

### **Step 3: Check Server Logs**
```
1. Look at terminal running backend
2. Check for error messages
3. Note any 403, 404, or 500 errors
```

### **Step 4: Verify Services**
```
✅ Backend running on port 5000
✅ Frontend running on port 5173
✅ MongoDB connected
✅ WebSocket initialized
```

---

## 🚀 Quick Fixes

### **"Nothing Works"**
```bash
# 1. Stop all servers
taskkill /F /IM node.exe

# 2. Restart backend
cd server
node server.js

# 3. Restart frontend (new terminal)
cd client
npm run dev

# 4. Clear browser cache
Ctrl+Shift+Delete → Clear all

# 5. Refresh page
Ctrl+F5
```

### **"Can't Join Session"**
```
1. Make sure you're logged in
2. Copy the session link again
3. Paste in new browser tab
4. Should auto-join now (403 error fixed!)
```

### **"Model Won't Load"**
```
1. Check file format (.glb recommended)
2. Check file size (< 500MB)
3. Re-upload the file
4. Create new session with the file
5. Try accessing session again
```

---

## 📞 Getting Help

### **Information to Provide:**
1. **Browser & Version:**
   - Chrome 120, Firefox 115, etc.

2. **Error Messages:**
   - Copy from browser console
   - Include full error text

3. **Steps to Reproduce:**
   - What you were doing
   - What you clicked
   - What happened

4. **Server Logs:**
   - Any errors from backend terminal

### **Where to Check:**
- Browser Console (F12 → Console)
- Network Tab (F12 → Network)
- Server Terminal (backend logs)
- MongoDB connection status

---

## ✅ Verification Checklist

Before reporting an issue, verify:

- [ ] Backend server is running (port 5000)
- [ ] Frontend server is running (port 5173)
- [ ] MongoDB is connected
- [ ] You're logged in
- [ ] Browser is up to date
- [ ] No firewall blocking ports
- [ ] Tried refreshing page (Ctrl+F5)
- [ ] Checked browser console for errors

---

## 🎯 Known Issues (Fixed)

### ✅ 403 Forbidden on Session Access
- **Status:** FIXED
- **Date:** Nov 9, 2025
- **Solution:** Auto-add users to sessions

### ✅ Model Not Rendering
- **Status:** FIXED
- **Date:** Nov 9, 2025
- **Solution:** Added authentication to file loading

### ✅ WebSocket Connection
- **Status:** WORKING
- **Date:** Nov 9, 2025
- **Solution:** Proper socket initialization

---

## 📊 System Requirements

### **Minimum:**
- Modern browser (Chrome 90+, Firefox 88+, Safari 14+)
- 4GB RAM
- Stable internet connection (1 Mbps+)

### **Recommended:**
- Latest Chrome or Firefox
- 8GB+ RAM
- Fast internet (10 Mbps+)
- Dedicated GPU (for large models)

---

## 🔄 Update History

**v2.0.0 - Nov 9, 2025**
- ✅ Fixed 403 Forbidden error
- ✅ Auto-join sessions via link
- ✅ Improved model loading
- ✅ Enhanced WebSocket stability
- ✅ Added invite modal
- ✅ Real-time collaboration working

---

**Need more help?** Check the browser console for detailed error messages or restart both servers.
