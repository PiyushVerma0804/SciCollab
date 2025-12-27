# REST API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require JWT authentication via the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

---

## Auth Endpoints

### POST `/auth/register`
Register a new user.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "123",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt-token-here"
  }
}
```

---

### POST `/auth/login`
Login user.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "jwt-token-here"
  }
}
```

---

### GET `/auth/me`
Get current user profile. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... }
  }
}
```

---

### GET `/auth/verify`
Verify JWT token validity. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "message": "Token is valid",
  "data": {
    "user": { ... }
  }
}
```

---

## File Endpoints

### POST `/files/upload`
Upload a 3D model file. **[Protected]**

**Content-Type:** `multipart/form-data`

**Body:**
- `file`: File (required) - .glb, .gltf, .obj, or .ply file

**Response (201):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "file": {
      "_id": "file-id",
      "filename": "abc123.glb",
      "originalName": "model.glb",
      "mimeType": "model/gltf-binary",
      "size": 1024000,
      "fileType": "glb",
      "uploadedBy": "user-id",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### GET `/files/my-files`
Get all files uploaded by current user. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "files": [ ... ],
    "count": 5
  }
}
```

---

### GET `/files/:id/metadata`
Get file metadata by ID. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "file": {
      "_id": "file-id",
      "originalName": "model.glb",
      "size": 1024000,
      "fileType": "glb",
      "uploadedBy": {
        "_id": "user-id",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### GET `/files/:id/stream`
Stream file content. **[Protected]**

Returns file binary data with appropriate content-type headers.

---

### DELETE `/files/:id`
Delete a file. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

---

## Session Endpoints

### POST `/sessions`
Create a new collaboration session. **[Protected]**

**Body:**
```json
{
  "name": "My Visualization Session",
  "description": "Optional description",
  "fileId": "file-id",
  "frames": ["frame1-id", "frame2-id"],
  "isPublic": false
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Session created successfully",
  "data": {
    "session": {
      "_id": "session-id",
      "name": "My Visualization Session",
      "owner": { ... },
      "fileId": "file-id",
      "participants": [ ... ],
      "annotations": [],
      "isPublic": false,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### GET `/sessions/my-sessions`
Get all sessions for current user. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "sessions": [ ... ],
    "count": 3
  }
}
```

---

### GET `/sessions/:id`
Get session by ID. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "session": { ... }
  }
}
```

---

### POST `/sessions/:id/join`
Join a session. **[Protected]**

**Body:**
```json
{
  "role": "viewer"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Joined session successfully",
  "data": {
    "session": { ... }
  }
}
```

---

### POST `/sessions/:id/save`
Save session state. **[Protected]**

**Body:**
```json
{
  "cameraState": {
    "position": { "x": 0, "y": 0, "z": 5 },
    "target": { "x": 0, "y": 0, "z": 0 },
    "zoom": 1
  },
  "annotations": ["annotation-id-1", "annotation-id-2"]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Session saved successfully",
  "data": {
    "session": { ... }
  }
}
```

---

### GET `/sessions/:id/annotations`
Get all annotations for a session. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "annotations": [ ... ],
    "count": 10
  }
}
```

---

### DELETE `/sessions/:id`
Delete a session (owner only). **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "message": "Session deleted successfully"
}
```

---

## Annotation Endpoints

### POST `/annotations`
Create a new annotation. **[Protected]**

**Body:**
```json
{
  "sessionId": "session-id",
  "coords": {
    "x": 1.5,
    "y": 2.3,
    "z": -0.8
  },
  "text": "Important feature here",
  "color": "#ff0000",
  "type": "point"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Annotation created successfully",
  "data": {
    "annotation": {
      "_id": "annotation-id",
      "sessionId": "session-id",
      "userId": { ... },
      "coords": { ... },
      "text": "Important feature here",
      "color": "#ff0000",
      "type": "point",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### GET `/annotations/:id`
Get annotation by ID. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "annotation": { ... }
  }
}
```

---

### PUT `/annotations/:id`
Update an annotation (owner only). **[Protected]**

**Body:**
```json
{
  "text": "Updated text",
  "color": "#00ff00"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Annotation updated successfully",
  "data": {
    "annotation": { ... }
  }
}
```

---

### DELETE `/annotations/:id`
Delete an annotation (owner or session owner). **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "message": "Annotation deleted successfully"
}
```

---

### GET `/annotations/session/:sessionId`
Get all annotations for a session. **[Protected]**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "annotations": [ ... ],
    "count": 10
  }
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### Common Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

- General API calls: 100 requests per 15 minutes per IP
- File uploads: 10 uploads per hour per user

When rate limit is exceeded:

```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Get Profile
```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Upload File
```bash
curl -X POST http://localhost:5000/api/files/upload \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "file=@/path/to/model.glb"
```

### Create Session
```bash
curl -X POST http://localhost:5000/api/sessions \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"name":"My Session","fileId":"FILE_ID_HERE"}'
```
