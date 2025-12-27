# 🚀 SciCollab - Real-Time Collaboration Guide

## ✅ All Issues Fixed!

### **What Was Fixed:**
1. ✅ **3D Model Rendering** - Models now load properly with authentication
2. ✅ **Invite Collaborators** - New invite modal with multiple sharing options
3. ✅ **Real-Time Collaboration** - Full WebSocket synchronization
4. ✅ **Model Interaction** - All users can interact with the model simultaneously

---

## 📋 Quick Start Guide

### **1. Create a Collaboration Session**

1. **Log in** to your account at http://localhost:5173
2. **Upload a 3D model:**
   - Go to Dashboard
   - Click "Choose File"
   - Select your `.glb`, `.gltf`, `.obj`, or `.ply` file
   - Wait for upload to complete

3. **Create a session:**
   - Click "New Session" button
   - Enter a session name (e.g., "Product Design Review")
   - Select your uploaded file from the dropdown
   - Click "Create Session"

### **2. Invite Collaborators** 🎉

Once in the session, click the green **"Invite"** button in the header. You have multiple options:

#### **Option A: Share Link (Easiest)**
1. Click "Copy" button next to the session URL
2. Share the link via any platform (Slack, Discord, Email, etc.)
3. Anyone with the link can join (they need to be logged in)

#### **Option B: WhatsApp**
1. Click "Share via WhatsApp"
2. Select contacts or groups
3. Send the invitation

#### **Option C: Email**
1. Click "Share via Email Client"
2. Your default email client opens with pre-filled message
3. Add recipients and send

#### **Option D: Direct Email Invitation**
1. Enter colleague's email address
2. Select their role (Viewer or Editor)
3. Click "Send Invitation"

### **3. Join a Session as a Collaborator**

1. **Receive invitation** (link, email, or WhatsApp)
2. **Click the session link** - Opens in browser
3. **Log in** if not already logged in
4. **Automatically joins the session** - You'll see:
   - The 3D model
   - Other active users
   - Chat panel
   - Annotations

---

## 🎮 Real-Time Collaboration Features

### **Camera Synchronization**
- **What it does:** See where other users are looking
- **How to use:** Just move your camera normally
- **What others see:** A subtle indicator of your camera position
- **Use case:** "Look at this part" - others can follow your view

### **Live Annotations**
- **What it does:** Add markers and notes on the 3D model
- **How to use:**
  1. Click "Annotate" button (turns blue when active)
  2. Click on the model where you want to add a marker
  3. Enter your annotation text
  4. Choose a color
  5. Click "Add Annotation"
- **What others see:** Annotation appears instantly for all users
- **Use case:** Point out issues, highlight features, mark measurements

### **Real-Time Chat**
- **What it does:** Instant messaging within the session
- **How to use:**
  1. Type message in the chat input at the bottom
  2. Press Enter or click Send
- **What others see:** Message appears instantly with your name
- **Use case:** Discuss the model, ask questions, coordinate actions

### **Model Interaction**
- **Rotate:** Click and drag on the model
- **Zoom:** Scroll wheel or pinch gesture
- **Pan:** Right-click and drag (or two-finger drag)
- **All actions are synchronized** - everyone sees the same model state

---

## 👥 User Roles & Permissions

### **Owner** (Session Creator)
- ✅ Full control over the session
- ✅ Can invite collaborators
- ✅ Can add/edit/delete annotations
- ✅ Can save session state
- ✅ Can delete the session

### **Editor** (Invited with Editor role)
- ✅ Can add/edit annotations
- ✅ Can use chat
- ✅ Can interact with the model
- ❌ Cannot delete the session

### **Viewer** (Invited with Viewer role)
- ✅ Can view the model
- ✅ Can use chat
- ✅ Can interact with the model (rotate, zoom)
- ❌ Cannot add annotations
- ❌ Cannot save session state

---

## 💡 Collaboration Best Practices

### **For Session Owners:**
1. **Name sessions clearly** - "Product V2 Review - Nov 9"
2. **Invite early** - Give collaborators time to join
3. **Save frequently** - Click "Save" to preserve annotations and camera state
4. **Use annotations** - Mark important areas before the meeting
5. **Set expectations** - Tell collaborators what to focus on

### **For Collaborators:**
1. **Join on time** - Link is instant, no setup needed
2. **Use chat actively** - Ask questions, provide feedback
3. **Add annotations** - Mark issues or suggestions
4. **Follow the presenter** - Watch for camera movements
5. **Be respectful** - Don't spam annotations or chat

### **For Teams:**
1. **Designate a moderator** - Usually the session owner
2. **Use screen sharing** - For additional context if needed
3. **Record decisions** - Use annotations to mark agreed changes
4. **Export snapshots** - Click "Snapshot" to save current view
5. **Follow up** - Save session link for future reference

---

## 🔧 Troubleshooting

### **Model Not Loading?**
- ✅ Check file format (must be .glb, .gltf, .obj, or .ply)
- ✅ Verify file uploaded successfully (check Dashboard)
- ✅ Check browser console (F12) for errors
- ✅ Try refreshing the page (Ctrl+F5)
- ✅ Ensure you're logged in with valid token

### **Collaborators Can't Join?**
- ✅ Verify they have an account (they need to register/login)
- ✅ Check the session link is correct
- ✅ Ensure session is not deleted
- ✅ Try copying the link again

### **Real-Time Updates Not Working?**
- ✅ Check WebSocket connection (look for "Connected" in console)
- ✅ Verify both users are in the same session
- ✅ Check firewall/network settings
- ✅ Try refreshing the page

### **Annotations Not Appearing?**
- ✅ Ensure you're in annotation mode (button is blue)
- ✅ Click directly on the model (not empty space)
- ✅ Check if annotations are enabled for your role
- ✅ Verify WebSocket connection is active

---

## 📱 Supported Platforms

### **Desktop Browsers:**
- ✅ Chrome 90+ (Recommended)
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

### **Mobile Browsers:**
- ✅ Chrome Mobile
- ✅ Safari iOS
- ⚠️ Limited touch controls

### **Operating Systems:**
- ✅ Windows 10/11
- ✅ macOS 10.15+
- ✅ Linux (Ubuntu, Fedora, etc.)

---

## 🎯 Use Cases

### **Product Design Review**
1. Upload CAD model
2. Invite design team
3. Annotate design issues
4. Discuss changes in chat
5. Save session for documentation

### **3D Printing Preparation**
1. Upload STL file
2. Invite print technician
3. Mark support locations
4. Discuss orientation
5. Export snapshot for reference

### **Educational Sessions**
1. Upload anatomical/scientific model
2. Invite students
3. Annotate key features
4. Answer questions via chat
5. Students can explore independently

### **Remote Client Presentations**
1. Upload product prototype
2. Invite client
3. Present features with annotations
4. Get real-time feedback
5. Save client comments

### **Quality Assurance**
1. Upload manufactured part scan
2. Invite QA team
3. Mark defects with annotations
4. Discuss remediation
5. Document issues for reporting

---

## 🔐 Security & Privacy

- 🔒 **JWT Authentication** - Secure token-based access
- 🔒 **Session Access Control** - Only invited users can join
- 🔒 **HTTPS Ready** - Secure data transmission
- 🔒 **Role-Based Permissions** - Control what users can do
- 🔒 **Data Persistence** - All data stored securely in MongoDB

---

## 📊 Session Limits

- **Max Participants:** 10 users per session (configurable)
- **File Size:** Up to 500MB per file
- **Annotations:** Unlimited per session
- **Chat Messages:** Unlimited
- **Session Duration:** No time limit
- **Concurrent Sessions:** Unlimited

---

## 🆘 Getting Help

### **In-App:**
- Check browser console (F12) for error messages
- Look for connection status indicators
- Review session settings

### **Common Issues:**
1. **"Authentication error"** - Log out and log back in
2. **"Session not found"** - Verify session link
3. **"Access denied"** - Check if you're invited
4. **"File not found"** - Re-upload the file

---

## 🎉 Success Tips

### **For Smooth Collaboration:**
1. ✅ Test your setup before important meetings
2. ✅ Use a stable internet connection
3. ✅ Close unnecessary browser tabs
4. ✅ Update your browser to the latest version
5. ✅ Use a modern computer (for complex models)

### **For Better Performance:**
1. ✅ Optimize 3D models before uploading (reduce polygons)
2. ✅ Use compressed formats (.glb preferred over .gltf)
3. ✅ Limit annotation count for very large models
4. ✅ Close other applications during sessions

---

## 📞 Quick Reference

| Action | Shortcut/Method |
|--------|----------------|
| Rotate Model | Click + Drag |
| Zoom | Scroll Wheel |
| Pan | Right-Click + Drag |
| Add Annotation | Click "Annotate" → Click Model |
| Send Chat | Type + Enter |
| Invite Users | Click "Invite" Button |
| Save Session | Click "Save" Button |
| Take Snapshot | Click "Snapshot" Button |
| Leave Session | Click Back Arrow |

---

## 🚀 Next Steps

1. **Create your first session** - Upload a model and try it out
2. **Invite a colleague** - Test the collaboration features
3. **Explore annotations** - Mark up the model together
4. **Use chat** - Communicate in real-time
5. **Save your work** - Preserve the session for later

---

**Need more help?** Check the browser console for detailed error messages or contact support.

**Version:** 2.0.0  
**Last Updated:** November 9, 2025  
**Status:** ✅ Fully Operational
