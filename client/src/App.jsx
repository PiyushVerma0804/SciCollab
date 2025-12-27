import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Session from './pages/Session';
import JoinSession from './pages/JoinSession';
import DemoLogin from './pages/DemoLogin';
import DemoDashboard from './pages/DemoDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import useAuthStore from './store/authStore';
import { useEffect } from 'react';

function App() {
  const { isAuthenticated, verifyToken } = useAuthStore();

  useEffect(() => {
    // Verify token on app load
    if (isAuthenticated) {
      verifyToken();
    }
  }, []);

  return (
    <>
      <Router>
        <Routes>
          <Route 
            path="/" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Landing />
            } 
          />
          <Route path="/demo" element={<DemoLogin />} />
          <Route path="/demo-dashboard" element={<DemoDashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/join/:token"
            element={
              <ProtectedRoute>
                <JoinSession />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/session/:sessionId"
            element={
              <ProtectedRoute>
                <Session />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </>
  );
}

export default App;
