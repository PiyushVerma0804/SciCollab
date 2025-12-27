# Socket.IO Events Documentation

This document describes all Socket.IO events used in the SciCollab platform for real-time collaboration.

## Connection

### Authentication
All socket connections require JWT authentication via the `auth.token` parameter.

```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

## Events

### Client → Server

#### `joinSession`
Join a collaboration session.

**Payload:**
```javascript
{
  sessionId: string
}
```

**Response:** `sessionJoined` event

---

#### `leaveSession`
Leave a collaboration session.

**Payload:**
```javascript
{
  sessionId: string
}
```

---

#### `cameraMove`
Broadcast camera position to other users.

**Payload:**
```javascript
{
  sessionId: string,
  camera: {
    position: { x: number, y: number, z: number },
    target: { x: number, y: number, z: number }
  }
}
```

---

#### `annotationAdd`
Create a new annotation in the session.

**Payload:**
```javascript
{
  sessionId: string,
  coords: { x: number, y: number, z: number },
  text: string,
  color: string,  // hex color
  type: 'point' | 'area' | 'measurement' | 'note'
}
```

**Response:** `annotationCreated` event

---

#### `annotationUpdate`
Update an existing annotation.

**Payload:**
```javascript
{
  annotationId: string,
  text: string,
  color: string
}
```

**Response:** `annotationUpdated` event

---

#### `annotationDelete`
Delete an annotation.

**Payload:**
```javascript
{
  annotationId: string
}
```

**Response:** `annotationDeleted` event

---

#### `chatMessage`
Send a chat message to the session.

**Payload:**
```javascript
{
  sessionId: string,
  message: string
}
```

**Response:** `chatMessage` event (broadcast)

---

#### `sessionSave`
Save the current session state (camera position, etc.).

**Payload:**
```javascript
{
  sessionId: string,
  cameraState: {
    position: { x: number, y: number, z: number },
    target: { x: number, y: number, z: number }
  }
}
```

**Response:** `sessionSaved` event

---

### Server → Client

#### `sessionJoined`
Sent when successfully joined a session.

**Payload:**
```javascript
{
  session: SessionObject,
  annotations: AnnotationObject[],
  activeUsers: string[]  // array of user IDs
}
```

---

#### `annotationCreated`
Broadcast when a new annotation is created.

**Payload:**
```javascript
{
  annotation: AnnotationObject,
  timestamp: number
}
```

---

#### `annotationUpdated`
Broadcast when an annotation is updated.

**Payload:**
```javascript
{
  annotation: AnnotationObject,
  timestamp: number
}
```

---

#### `annotationDeleted`
Broadcast when an annotation is deleted.

**Payload:**
```javascript
{
  annotationId: string,
  timestamp: number
}
```

---

#### `cameraMove`
Broadcast when another user moves their camera.

**Payload:**
```javascript
{
  userId: string,
  camera: {
    position: { x: number, y: number, z: number },
    target: { x: number, y: number, z: number }
  },
  timestamp: number
}
```

---

#### `chatMessage`
Broadcast chat message to all session participants.

**Payload:**
```javascript
{
  userId: string,
  user: {
    _id: string,
    name: string,
    email: string
  },
  message: string,
  timestamp: number
}
```

---

#### `userJoined`
Broadcast when a user joins the session.

**Payload:**
```javascript
{
  userId: string,
  user: UserObject,
  timestamp: number
}
```

---

#### `userLeft`
Broadcast when a user leaves the session.

**Payload:**
```javascript
{
  userId: string,
  timestamp: number
}
```

---

#### `sessionSaved`
Response after saving session state.

**Payload:**
```javascript
{
  success: boolean,
  timestamp: number
}
```

---

#### `error`
Sent when an error occurs.

**Payload:**
```javascript
{
  message: string
}
```

---

## Example Usage

### Frontend Example

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: { token: localStorage.getItem('token') }
});

// Join session
socket.emit('joinSession', { sessionId: '123' });

// Listen for session joined
socket.on('sessionJoined', (data) => {
  console.log('Session data:', data);
});

// Send camera movement
socket.emit('cameraMove', {
  sessionId: '123',
  camera: {
    position: { x: 0, y: 0, z: 5 },
    target: { x: 0, y: 0, z: 0 }
  }
});

// Listen for other users' camera movements
socket.on('cameraMove', (data) => {
  if (data.userId !== myUserId) {
    updateCamera(data.camera);
  }
});

// Send chat message
socket.emit('chatMessage', {
  sessionId: '123',
  message: 'Hello everyone!'
});

// Listen for chat messages
socket.on('chatMessage', (data) => {
  addMessageToUI(data);
});
```

## Performance Considerations

- **Camera Movement**: Throttled to ~10fps (100ms intervals) to reduce network traffic
- **Annotations**: Created immediately and broadcast to all users
- **Chat**: Real-time with no throttling
- **Reconnection**: Automatic with exponential backoff

## Security

- All socket connections require valid JWT authentication
- Session access is verified before allowing operations
- Annotations can only be modified by their creators or session owners
- XSS protection applied to all text inputs (annotations, chat messages)

## Rate Limiting

The server implements rate limiting for socket events to prevent abuse:
- Camera movements: Max 10 per second per user
- Annotations: Max 5 per minute per user
- Chat messages: Max 10 per minute per user
