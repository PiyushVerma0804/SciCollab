import { create } from 'zustand';

const useSessionStore = create((set, get) => ({
  // Current session data
  currentSession: null,
  annotations: [],
  participants: [],
  activeUsers: [],
  chatMessages: [],
  
  // Camera state
  cameraState: null,
  
  // UI state
  isConnected: false,
  isLoading: false,
  error: null,

  // Set current session
  setCurrentSession: (session) => set({ currentSession: session }),

  // Set annotations
  setAnnotations: (annotations) => set({ annotations }),

  // Add annotation
  addAnnotation: (annotation) => set((state) => ({
    annotations: [...state.annotations, annotation]
  })),

  // Update annotation
  updateAnnotation: (annotationId, updates) => set((state) => ({
    annotations: state.annotations.map(a =>
      a._id === annotationId ? { ...a, ...updates } : a
    )
  })),

  // Remove annotation
  removeAnnotation: (annotationId) => set((state) => ({
    annotations: state.annotations.filter(a => a._id !== annotationId)
  })),

  // Set participants
  setParticipants: (participants) => set({ participants }),

  // Add participant
  addParticipant: (participant) => set((state) => ({
    participants: [...state.participants, participant]
  })),

  // Remove participant
  removeParticipant: (userId) => set((state) => ({
    participants: state.participants.filter(p => p.userId !== userId)
  })),

  // Set active users
  setActiveUsers: (activeUsers) => set({ activeUsers }),

  // Add active user
  addActiveUser: (userId) => set((state) => ({
    activeUsers: [...new Set([...state.activeUsers, userId])]
  })),

  // Remove active user
  removeActiveUser: (userId) => set((state) => ({
    activeUsers: state.activeUsers.filter(id => id !== userId)
  })),

  // Add chat message
  addChatMessage: (message) => set((state) => ({
    chatMessages: [...state.chatMessages, message]
  })),

  // Clear chat messages
  clearChatMessages: () => set({ chatMessages: [] }),

  // Set camera state
  setCameraState: (cameraState) => set({ cameraState }),

  // Set connection status
  setConnected: (isConnected) => set({ isConnected }),

  // Set loading
  setLoading: (isLoading) => set({ isLoading }),

  // Set error
  setError: (error) => set({ error }),

  // Clear error
  clearError: () => set({ error: null }),

  // Reset session
  resetSession: () => set({
    currentSession: null,
    annotations: [],
    participants: [],
    activeUsers: [],
    chatMessages: [],
    cameraState: null,
    isConnected: false,
    error: null
  })
}));

export default useSessionStore;
