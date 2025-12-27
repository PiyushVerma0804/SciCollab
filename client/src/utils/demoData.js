// Demo data for frontend-only presentation mode

export const demoUser = {
  _id: 'demo123',
  name: 'Demo User',
  email: 'demo@scicollab.com',
  role: 'user',
  createdAt: new Date('2024-01-01')
};

export const demoToken = 'demo-jwt-token-for-presentation';

export const demoFiles = [
  {
    _id: 'file1',
    filename: 'brain-scan.glb',
    originalName: 'brain_scan_model.glb',
    size: 5242880, // 5MB
    uploadedBy: demoUser._id,
    uploadDate: new Date('2024-01-15'),
    contentType: 'model/gltf-binary'
  },
  {
    _id: 'file2',
    filename: 'molecular-structure.gltf',
    originalName: 'protein_molecule.gltf',
    size: 2097152, // 2MB
    uploadedBy: demoUser._id,
    uploadDate: new Date('2024-01-20'),
    contentType: 'model/gltf+json'
  },
  {
    _id: 'file3',
    filename: 'heart-model.obj',
    originalName: 'human_heart_3d.obj',
    size: 8388608, // 8MB
    uploadedBy: demoUser._id,
    uploadDate: new Date('2024-01-25'),
    contentType: 'model/obj'
  }
];

export const demoSessions = [
  {
    _id: 'session1',
    name: 'Brain Scan Analysis',
    fileId: 'file1',
    fileName: 'brain-scan.glb',
    owner: demoUser._id,
    ownerName: demoUser.name,
    participants: [
      { userId: demoUser._id, userName: demoUser.name, role: 'owner' },
      { userId: 'user2', userName: 'Dr. Sarah Johnson', role: 'editor' },
      { userId: 'user3', userName: 'Prof. Michael Chen', role: 'viewer' }
    ],
    isPublic: false,
    createdAt: new Date('2024-01-15'),
    lastActive: new Date()
  },
  {
    _id: 'session2',
    name: 'Molecular Structure Review',
    fileId: 'file2',
    fileName: 'molecular-structure.gltf',
    owner: demoUser._id,
    ownerName: demoUser.name,
    participants: [
      { userId: demoUser._id, userName: demoUser.name, role: 'owner' },
      { userId: 'user4', userName: 'Dr. Emily Watson', role: 'editor' }
    ],
    isPublic: true,
    createdAt: new Date('2024-01-20'),
    lastActive: new Date()
  }
];

export const demoAnnotations = [
  {
    _id: 'anno1',
    sessionId: 'session1',
    userId: demoUser._id,
    userName: demoUser.name,
    position: { x: 0.5, y: 1.2, z: 0.3 },
    text: 'Frontal lobe region - shows normal activity',
    color: '#3b82f6',
    createdAt: new Date('2024-01-15T10:30:00')
  },
  {
    _id: 'anno2',
    sessionId: 'session1',
    userId: 'user2',
    userName: 'Dr. Sarah Johnson',
    position: { x: -0.8, y: 0.9, z: 0.5 },
    text: 'Temporal lobe - requires further analysis',
    color: '#ef4444',
    createdAt: new Date('2024-01-15T11:15:00')
  },
  {
    _id: 'anno3',
    sessionId: 'session1',
    userId: 'user3',
    userName: 'Prof. Michael Chen',
    position: { x: 0.2, y: 0.5, z: -0.9 },
    text: 'Cerebellum structure appears normal',
    color: '#10b981',
    createdAt: new Date('2024-01-15T14:20:00')
  }
];

export const demoChatMessages = [
  {
    _id: 'msg1',
    sessionId: 'session1',
    userId: demoUser._id,
    userName: demoUser.name,
    message: 'Welcome everyone! Let\'s review the brain scan together.',
    timestamp: new Date('2024-01-15T10:00:00')
  },
  {
    _id: 'msg2',
    sessionId: 'session1',
    userId: 'user2',
    userName: 'Dr. Sarah Johnson',
    message: 'Thanks for sharing. I\'ve added some annotations on the temporal lobe.',
    timestamp: new Date('2024-01-15T11:20:00')
  },
  {
    _id: 'msg3',
    sessionId: 'session1',
    userId: 'user3',
    userName: 'Prof. Michael Chen',
    message: 'The cerebellum structure looks good. Shall we schedule a follow-up?',
    timestamp: new Date('2024-01-15T14:25:00')
  },
  {
    _id: 'msg4',
    sessionId: 'session1',
    userId: demoUser._id,
    userName: demoUser.name,
    message: 'Great observations everyone. I\'ll send out a meeting invite.',
    timestamp: new Date('2024-01-15T15:00:00')
  }
];

export const demoCamera = {
  position: { x: 3, y: 2, z: 5 },
  target: { x: 0, y: 0, z: 0 }
};

// Enable demo mode
export const isDemoMode = () => {
  return localStorage.getItem('demoMode') === 'true';
};

export const enableDemoMode = () => {
  localStorage.setItem('demoMode', 'true');
  localStorage.setItem('token', demoToken);
  localStorage.setItem('user', JSON.stringify(demoUser));
};

export const disableDemoMode = () => {
  localStorage.removeItem('demoMode');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
