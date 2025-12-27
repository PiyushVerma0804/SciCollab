# 🔧 Fix Backend - MongoDB Atlas Connection

## 🎯 The Problem

Your `server/.env` file has incorrect MongoDB Atlas credentials:
```
MONGO_URI=mongodb+srv://Piyush:Piyush@scicollab.t4byodz.mongodb.net/vizdb
```

Error: `MongoServerError: bad auth : authentication failed`

---

## ✅ Solution - Get Correct Credentials

### Option 1: Find Your Existing User

1. **Go to MongoDB Atlas:** https://cloud.mongodb.com
2. **Login** to your account
3. **Click "Database Access"** (left sidebar)
4. **Find your database user** (probably NOT "Piyush")
5. **Note the username**

### Option 2: Create a New Database User

1. **Go to:** https://cloud.mongodb.com
2. **Click "Database Access"**
3. **Click "Add New Database User"**
4. **Set:**
   - Username: `scicollab_admin`
   - Password: `SciCollab2024!` (or your choice)
   - Database User Privileges: **Atlas admin** or **Read and write to any database**
5. **Click "Add User"**

---

## 📝 Update Your .env File

### Your Cluster URL is Correct:
```
scicollab.t4byodz.mongodb.net
```

### Update `server/.env` with Correct Credentials:

**If your username is different, use this format:**
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_ACTUAL_USERNAME:YOUR_ACTUAL_PASSWORD@scicollab.t4byodz.mongodb.net/vizdb?retryWrites=true&w=majority
JWT_SECRET=supersecret_change_in_production
FRONTEND_URL=http://localhost:5173
MAX_UPLOAD_MB=100
NODE_ENV=development
```

**Example with new user:**
```env
PORT=5000
MONGO_URI=mongodb+srv://scicollab_admin:SciCollab2024!@scicollab.t4byodz.mongodb.net/vizdb?retryWrites=true&w=majority
JWT_SECRET=supersecret_change_in_production
FRONTEND_URL=http://localhost:5173
MAX_UPLOAD_MB=100
NODE_ENV=development
```

---

## ⚠️ Special Characters in Password

If your password has special characters, URL-encode them:

| Character | Encoded |
|-----------|---------|
| `@` | `%40` |
| `:` | `%3A` |
| `/` | `%2F` |
| `?` | `%3F` |
| `#` | `%23` |
| `[` | `%5B` |
| `]` | `%5D` |
| `!` | `%21` |
| `$` | `%24` |
| `&` | `%26` |
| `'` | `%27` |
| `(` | `%28` |
| `)` | `%29` |
| `*` | `%2A` |
| `+` | `%2B` |
| `,` | `%2C` |
| `;` | `%3B` |
| `=` | `%3D` |

**Example:**
- Password: `MyPass@123!`
- Encoded: `MyPass%40123%21`

---

## 🔍 Alternative: Get Connection String from Atlas

### Easiest Method:

1. **Go to MongoDB Atlas Dashboard**
2. **Click "Database"** (left sidebar)
3. **Click "Connect"** on your cluster
4. **Choose "Connect your application"**
5. **Copy the connection string**
6. **Replace `<password>` with your actual password**
7. **Add `/vizdb` before the `?` to specify database name**

**Example:**
```
mongodb+srv://username:<password>@scicollab.t4byodz.mongodb.net/?retryWrites=true&w=majority
```

**Becomes:**
```
mongodb+srv://username:YourPassword@scicollab.t4byodz.mongodb.net/vizdb?retryWrites=true&w=majority
```

---

## ✅ After Updating .env

Save the file and tell me - I'll test and start the backend!
