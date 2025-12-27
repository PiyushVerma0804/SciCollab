import { useState, useEffect } from 'react';
import { FileText, Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { sessionAPI } from '../utils/api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const SessionNotes = ({ sessionId }) => {
  const { user } = useAuthStore();
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [editingNote, setEditingNote] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);

  useEffect(() => {
    loadNotes();
  }, [sessionId]);

  const loadNotes = async () => {
    try {
      setIsLoading(true);
      const response = await sessionAPI.getNotes(sessionId);
      setNotes(response.data.data.notes || []);
    } catch (error) {
      console.error('Failed to load notes:', error);
      toast.error('Failed to load notes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) {
      toast.error('Please enter note content');
      return;
    }

    try {
      const response = await sessionAPI.addNote(sessionId, newNote);
      setNotes([...notes, response.data.data.note]);
      setNewNote('');
      setShowAddNote(false);
      toast.success('Note added successfully');
    } catch (error) {
      console.error('Failed to add note:', error);
      toast.error('Failed to add note');
    }
  };

  const handleUpdateNote = async (noteId) => {
    if (!editContent.trim()) {
      toast.error('Note content cannot be empty');
      return;
    }

    try {
      await sessionAPI.updateNote(sessionId, noteId, editContent);
      setNotes(notes.map(note => 
        note._id === noteId 
          ? { ...note, content: editContent, updatedAt: new Date() }
          : note
      ));
      setEditingNote(null);
      setEditContent('');
      toast.success('Note updated successfully');
    } catch (error) {
      console.error('Failed to update note:', error);
      toast.error('Failed to update note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await sessionAPI.deleteNote(sessionId, noteId);
      setNotes(notes.filter(note => note._id !== noteId));
      toast.success('Note deleted successfully');
    } catch (error) {
      console.error('Failed to delete note:', error);
      toast.error('Failed to delete note');
    }
  };

  const startEditing = (note) => {
    setEditingNote(note._id);
    setEditContent(note.content);
  };

  const cancelEditing = () => {
    setEditingNote(null);
    setEditContent('');
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-20 bg-gray-700 rounded"></div>
          <div className="h-20 bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-primary-500" />
          <h3 className="font-semibold text-white">Session Notes</h3>
          <span className="text-sm text-gray-400">({notes.length})</span>
        </div>
        {!showAddNote && (
          <button
            onClick={() => setShowAddNote(true)}
            className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            title="Add note"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Add Note Form */}
        {showAddNote && (
          <div className="bg-gray-800 rounded-lg p-4 border border-primary-500">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Write your note here..."
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={4}
              autoFocus
            />
            <div className="mt-2 flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowAddNote(false);
                  setNewNote('');
                }}
                className="px-3 py-1.5 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center space-x-1"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleAddNote}
                className="px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-1"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </button>
            </div>
          </div>
        )}

        {/* Notes */}
        {notes.length === 0 && !showAddNote ? (
          <div className="text-center py-8 text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No notes yet</p>
            <p className="text-sm">Click + to add your first note</p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note._id}
              className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors"
            >
              {editingNote === note._id ? (
                <>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                    rows={4}
                  />
                  <div className="mt-2 flex justify-end space-x-2">
                    <button
                      onClick={cancelEditing}
                      className="px-3 py-1.5 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center space-x-1"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={() => handleUpdateNote(note._id)}
                      className="px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-1"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">
                        {note.userId?.name || 'Unknown User'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDate(note.updatedAt || note.createdAt)}
                      </p>
                    </div>
                    {note.userId?._id === user?._id && (
                      <div className="flex space-x-1">
                        <button
                          onClick={() => startEditing(note)}
                          className="p-1.5 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 hover:text-white transition-colors"
                          title="Edit note"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteNote(note._id)}
                          className="p-1.5 bg-gray-700 text-red-400 rounded hover:bg-red-600 hover:text-white transition-colors"
                          title="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-200 whitespace-pre-wrap break-words">
                    {note.content}
                  </p>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SessionNotes;
