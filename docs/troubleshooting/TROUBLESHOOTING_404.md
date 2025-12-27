# 🔧 404 Error - Fixed!

## Problem
Getting 404 errors when trying to login, register, or use invitation features.

## Root Cause
**Double `/api` in the URL path**

The issue was:
```
VITE_API_URL = http://localhost:5000/api  (from .env)
baseURL = ${API_URL}/api                   (from api.js)
Result = http://localhost:5000/api/api/... ❌ WRONG!
```

## Solution Applied

### Fixed `client/src/utils/api.js`:
```javascript
// Before (WRONG):
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const api = axios.create({
  baseURL: `${API_URL}/api`,  // This adds /api again!
});

// After (CORRECT):
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const api = axios.create({
  baseURL: API_URL,  // No extra /api needed
});
```

### Correct `.env` Configuration:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## How to Verify It's Fixed

### Test 1: Check Network Tab
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login
4. Check the request URL - should be:
   - ✅ `http://localhost:5000/api/auth/login`
   - ❌ NOT `http://localhost:5000/api/api/auth/login`

### Test 2: Try Login
1. Go to http://localhost:5173/login
2. Enter credentials:
   - Email: test@scicollab.com
   - Password: Test123!
3. Should login successfully (no 404 error)

### Test 3: Try Invitation
1. Go to Dashboard
2. Click "Copy Invite Link" on a session
3. Should see success message (no 404 error)

## URLs That Should Work Now

✅ `POST /api/auth/register` - Register new user  
✅ `POST /api/auth/login` - Login  
✅ `GET /api/auth/verify` - Verify token  
✅ `POST /api/sessions/:id/invite` - Create invitation  
✅ `POST /api/sessions/join/:token` - Join via token  
✅ `GET /api/sessions/:id/invitations` - List invitations  
✅ `GET /api/sessions/my-sessions` - Get my sessions  
✅ `GET /api/files/my-files` - Get my files  

## If Still Getting 404

### Check 1: Environment Variable Loaded
```javascript
// In browser console:
console.log(import.meta.env.VITE_API_URL);
// Should output: http://localhost:5000/api
```

### Check 2: Hard Refresh
Press `Ctrl + Shift + R` or `Cmd + Shift + R` to clear cache

### Check 3: Backend Running
```bash
# Should see:
Server running on port 5000
MongoDB connected successfully
```

### Check 4: Correct Ports
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## Common Mistakes to Avoid

❌ **Don't add /api twice:**
```javascript
// WRONG:
baseURL: `${API_URL}/api`  // when API_URL already has /api
```

❌ **Don't forget /api in .env:**
```env
# WRONG:
VITE_API_URL=http://localhost:5000

# CORRECT:
VITE_API_URL=http://localhost:5000/api
```

❌ **Don't use wrong port:**
```env
# Make sure backend is on 5000, frontend on 5173
VITE_API_URL=http://localhost:5173/api  # WRONG PORT!
```

## Status: ✅ FIXED

The 404 error should now be completely resolved. All API endpoints should work correctly.

**Last Updated:** November 9, 2025  
**Issue:** 404 on auth and invitation endpoints  
**Status:** Resolved
