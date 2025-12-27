import { useState, useEffect } from 'react';
import { X, Copy, Mail, Link as LinkIcon, Check, Trash2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const InviteModal = ({ isOpen, onClose, sessionId, sessionName }) => {
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const [role, setRole] = useState('viewer');
  const [invitations, setInvitations] = useState([]);
  const [currentInvite, setCurrentInvite] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expiresInHours, setExpiresInHours] = useState(168); // 7 days
  
  useEffect(() => {
    if (isOpen) {
      loadInvitations();
    }
  }, [isOpen, sessionId]);

  const loadInvitations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/sessions/${sessionId}/invitations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInvitations(response.data.data.invitations);
    } catch (error) {
      console.error('Failed to load invitations:', error);
    }
  };

  const createInvitation = async () => {
    // Prevent double-click
    if (loading) return;
    
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/sessions/${sessionId}/invite`,
        { email: email || null, role, expiresInHours, maxUses: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const invitation = response.data.data.invitation;
      setCurrentInvite(invitation);
      setInvitations([invitation, ...invitations]);
      toast.success('Invitation created successfully!');
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create invitation');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (inviteUrl) => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    toast.success('Link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRevokeInvitation = async (invitationId) => {
    if (!confirm('Are you sure you want to revoke this invitation?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/sessions/invitations/${invitationId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setInvitations(invitations.filter(inv => inv._id !== invitationId));
      toast.success('Invitation revoked');
    } catch (error) {
      toast.error('Failed to revoke invitation');
    }
  };

  const handleInviteByEmail = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter an email address');
      return;
    }
    await createInvitation();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Invite Collaborators</h2>
            <p className="text-sm text-gray-600 mt-1">{sessionName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Generate New Invitation */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Generate New Invitation
              </label>
              <button
                onClick={loadInvitations}
                className="text-primary-600 hover:text-primary-700"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={createInvitation}
              disabled={loading}
              className="w-full px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <LinkIcon className="w-4 h-4" />
                  <span>Create Invitation Link</span>
                </>
              )}
            </button>
          </div>

          {/* Current/Latest Invitation */}
          {currentInvite && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm font-medium text-green-900 mb-2">Latest Invitation Created!</p>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={currentInvite.inviteUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-green-300 rounded-lg bg-white text-gray-700 text-sm"
                />
                <button
                  onClick={() => handleCopyLink(currentInvite.inviteUrl)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-green-600 mt-2">
                Expires in {expiresInHours} hours • Single use • Role: {currentInvite.role}
              </p>
            </div>
          )}

          {/* Invite by Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Invite by Email
            </label>
            <form onSubmit={handleInviteByEmail} className="space-y-3">
              <input
                type="email"
                placeholder="colleague@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="viewer">Viewer - Can view only</option>
                  <option value="editor">Editor - Can annotate and edit</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Mail className="w-4 h-4" />
                <span>Send Invitation</span>
              </button>
            </form>
          </div>

          {/* Quick Actions */}
          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm font-medium text-gray-700 mb-3">Quick Actions</p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  const message = `Join my 3D collaboration session: ${sessionName}\n${shareUrl}`;
                  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
                  window.open(whatsappUrl, '_blank');
                }}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                Share via WhatsApp
              </button>
              <button
                onClick={() => {
                  const subject = encodeURIComponent(`Join my 3D collaboration session: ${sessionName}`);
                  const body = encodeURIComponent(`I'd like to invite you to collaborate on a 3D model.\n\nSession: ${sessionName}\nJoin here: ${shareUrl}`);
                  window.location.href = `mailto:?subject=${subject}&body=${body}`;
                }}
                className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                Share via Email Client
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-lg">
          <p className="text-xs text-gray-600">
            <strong>Note:</strong> Collaborators will need to create an account or log in to join the session.
          </p>
        </div>
      </div>
    </div>
  );
};

export default InviteModal;
