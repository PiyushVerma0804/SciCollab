import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loader2, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const JoinSession = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('joining'); // joining, success, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    joinSession();
  }, [token]);

  const joinSession = async () => {
    try {
      const authToken = localStorage.getItem('token');
      
      if (!authToken) {
        toast.error('Please log in first');
        navigate('/login', { state: { inviteToken: token } });
        return;
      }

      const response = await axios.post(
        `${API_URL}/sessions/join/${token}`,
        {},
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      const session = response.data.data.session;
      setStatus('success');
      toast.success(`Successfully joined: ${session.name}`);
      
      // Navigate to session after brief delay
      setTimeout(() => {
        navigate(`/session/${session._id}`);
      }, 1000);
    } catch (error) {
      console.error('Join session error:', error);
      setStatus('error');
      setErrorMessage(
        error.response?.data?.message || 'Invalid or expired invitation token'
      );
      toast.error('Failed to join session');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl p-8">
        {status === 'joining' && (
          <div className="text-center">
            <Loader2 className="w-16 h-16 text-primary-600 mx-auto mb-4 animate-spin" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Joining Session...
            </h2>
            <p className="text-gray-600">
              Please wait while we verify your invitation
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Success!
            </h2>
            <p className="text-gray-600">
              Redirecting to session...
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Unable to Join
            </h2>
            <p className="text-gray-600 mb-6">
              {errorMessage}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full btn btn-primary"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => navigate('/login')}
                className="w-full btn btn-secondary"
              >
                Log In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JoinSession;
