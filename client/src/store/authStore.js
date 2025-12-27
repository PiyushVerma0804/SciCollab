import { create } from 'zustand';
import { authAPI } from '../utils/api';
import { initSocket, disconnectSocket } from '../utils/socket';

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,

  // Register
  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.register({ name, email, password });
      const { user, token } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Initialize socket
      initSocket(token);
      
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false
      });
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Login
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login({ email, password });
      const { user, token } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Initialize socket
      initSocket(token);
      
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false
      });
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    disconnectSocket();
    
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null
    });
  },

  // Verify token
  verifyToken: async () => {
    const token = get().token;
    if (!token) {
      set({ isAuthenticated: false });
      return false;
    }

    try {
      const response = await authAPI.verifyToken();
      const user = response.data.data.user;
      
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
      
      return true;
    } catch (error) {
      get().logout();
      return false;
    }
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Set user (for demo mode)
  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },

  // Set token (for demo mode)
  setToken: (token) => {
    localStorage.setItem('token', token);
    set({ token, isAuthenticated: true });
  }
}));

export default useAuthStore;
