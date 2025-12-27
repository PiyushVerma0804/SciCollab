# Collaborative Scientific Visualization Platform (MERN + Three.js)

## Problem Statement
A web app for real-time collaborative 3D/4D scientific data visualization.  
Multiple users can explore, annotate, and discuss 3D models together — like Google Docs for scientific visualization.

## High-level Solution Overview

## Tech Stack
- **Frontend**: React 18 + Vite + Three.js (react-three-fiber) + TailwindCSS
- **Backend**: Node.js + Express + Socket.IO
- **Database**: MongoDB + GridFS
- **Auth**: JWT-based authentication
- **Real-time**: WebSocket collaboration

### Features
- ✅ Upload & stream `.glb/.gltf/.obj/.ply` 3D models
- ✅ Real-time multi-user collaboration
- ✅ Camera synchronization across clients
- ✅ 3D annotations & text notes with raycasting
- ✅ Session saving & restoration
- ✅ Live chat within sessions
- ✅ Role-based access (owner/editor/viewer)
- ✅ JWT authentication
- ✅ Snapshot export (PNG)
- ✅ Simulated 4D support (frame sequences)

### Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────┐
│  React Client   │◄────────┤  Express Server  │◄────────┤   MongoDB   │
│  (Port 5173)    │  HTTP   │   (Port 5000)    │         │ (Port 27017)│
│                 │         │                  │         │             │
│  Three.js       │◄────────┤  Socket.IO       │         │  GridFS     │
│  Viewer         │ WebSocket│  Real-time      │         │  Storage    │
└─────────────────┘         └──────────────────┘         └─────────────┘
```

## Project Structure

```
SciCollab/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── store/         # State management
│   │   ├── utils/         # Utilities
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── server/                # Node.js backend
│   ├── src/
│   │   ├── controllers/   # Route handlers
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express routes
│   │   ├── sockets/       # Socket.IO handlers
│   │   ├── middleware/    # Auth & validation
│   │   └── utils/         # Helpers
│   ├── package.json
│   └── server.js
├── tests/                 # Test suites
├── docs/                  # Documentation
├── docker-compose.yml
├── .env.example
└── README.md
```

## Setup & Run

### Quick Start

### Using Docker (Recommended)

```bash
# Clone repository
git clone <repo-url>
cd SciCollab

# Start all services
docker-compose up --build

# Access application
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
# MongoDB: localhost:27017
```

### Manual Setup

#### Prerequisites
- Node.js 18+ 
- MongoDB 5.0+
- npm or yarn

#### Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

#### Frontend Setup
```bash
cd client
npm install
cp .env.example .env
# Edit .env with backend URL
npm run dev
```

## Default Ports
- **Frontend**: 5173
- **Backend**: 5000
- **MongoDB**: 27017

## Example Flow

1. **Register/Login** - Create an account or login
2. **Upload Model** - Upload a `.glb`, `.obj`, or `.ply` file
3. **Create Session** - Start a new collaboration session
4. **Invite Users** - Share the session link with collaborators
5. **Collaborate** - Move camera, add annotations, chat in real-time
6. **Save/Export** - Save session state or export snapshots

## API Documentation

### REST Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT |
| POST | `/api/files/upload` | Upload 3D file |
| GET | `/api/files/:id/stream` | Stream file chunks |
| GET | `/api/files/:id/metadata` | Get file info |
| POST | `/api/sessions` | Create session |
| GET | `/api/sessions/:id` | Get session details |
| POST | `/api/sessions/:id/join` | Join session |
| POST | `/api/sessions/:id/save` | Save session state |
| GET | `/api/sessions/:id/annotations` | Get annotations |

### Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `joinSession` | client→server | Join session room |
| `sessionJoined` | server→client | Session data received |
| `cameraMove` | bidirectional | Sync camera position |
| `annotationAdd` | client→server | Create annotation |
| `annotationCreated` | server→client | Broadcast annotation |
| `chatMessage` | bidirectional | Real-time chat |
| `userJoined` / `userLeft` | server→client | User presence |

## Future Scope

## Environment Variables

### Server (.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/vizdb
JWT_SECRET=your_secret_key_here
FRONTEND_URL=http://localhost:5173
MAX_UPLOAD_MB=100
```

### Client (.env)
```
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test

# Integration tests
npm run test:integration
```

## Performance Targets
- ✅ 60 FPS for models ≤ 10 MB
- ✅ Camera latency ≤ 300ms
- ✅ Support 10 concurrent users per session
- ✅ Handle 1000+ annotations efficiently

## Security Features
- JWT authentication for all protected routes
- Password hashing with bcrypt
- Role-based access control
- XSS protection on annotations
- Rate limiting on uploads and API calls
- CORS configuration
- HTTPS-ready

## Known Limitations
- No volumetric format support (`.nii`, `.vtk`) in MVP
- Large files (>100MB) may have slower load times
- Session replay is minimal implementation
- Camera sync optimized for <10 users

## Future Improvements
- [ ] Python microservice for advanced scientific formats
- [ ] WebGPU rendering for larger datasets
- [ ] Voice/video collaboration (WebRTC)
- [ ] Annotation filtering and search
- [ ] Distance measurement tools
- [ ] OAuth integration (Google, GitHub)
- [ ] Session replay with timeline
- [ ] VR/AR support

## Documentation

- Detailed docs: [`/docs`](./docs/README.md)
- Setup guides: [`/docs/guides/setup/START_HERE.md`](./docs/guides/setup/START_HERE.md)
- Demo/presentation guides: [`/docs/guides/demo/`](./docs/guides/demo/)
- API reference: [`/docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md)
- Deployment: [`/docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)
- Troubleshooting: [`/docs/troubleshooting/`](./docs/troubleshooting/)

## Troubleshooting

### MongoDB Connection Issues
```bash
# Ensure MongoDB is running
mongod --version
# Check connection string in .env
```

### Port Already in Use
```bash
# Kill process on port 5000
npx kill-port 5000
# Kill process on port 5173
npx kill-port 5173
```

### File Upload Failures
- Check `MAX_UPLOAD_MB` in server .env
- Verify GridFS configuration
- Ensure sufficient disk space

## Contributing
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License
MIT License - see LICENSE file for details

## Acknowledgments
- Three.js and react-three-fiber communities
- Socket.IO for real-time communication
- MongoDB for flexible data storage

## Support
For issues and questions:
- Create an issue on GitHub
- Check `/docs` folder for detailed documentation
- Review Socket.IO events in `/docs/SOCKET_EVENTS.md`

---

**Built with ❤️ for the scientific community**
