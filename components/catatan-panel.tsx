'use client';

import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Save, X, StickyNote, Search, Calendar, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from '@/lib/supabase/client';

interface Note {
  id: number;
  user_id: string;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
}

interface CatatanPanelProps {
  userId: string;
}

export default function CatatanPanel({ userId }: CatatanPanelProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [editNote, setEditNote] = useState({ title: '', content: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);

  const supabase = createClient();

  // Fetch notes
  const fetchNotes = async () => {
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Create note
  const createNote = async () => {
    if (!newNote.title.trim()) return;

    try {
      const { data, error } = await supabase
        .from('notes')
        .insert([{
          user_id: userId,
          title: newNote.title,
          content: newNote.content
        }])
        .select()
        .single();

      if (error) throw error;

      setNotes([data, ...notes]);
      setNewNote({ title: '', content: '' });
      setIsAddingNote(false);
    } catch (error) {
      console.error('Error creating note :', error);
    }
  };

  // Update note
  const updateNote = async (noteId: number) => {
    if (!editNote.title.trim()) return;

    try {
      const { data, error } = await supabase
        .from('notes')
        .update({
          title: editNote.title,
          content: editNote.content,
          updated_at: new Date().toISOString()
        })
        .eq('id', noteId)
        .select()
        .single();

      if (error) throw error;

      setNotes(notes.map(note => note.id === noteId ? data : note));
      setEditingNoteId(null);
      setEditNote({ title: '', content: '' });
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  // Delete note
  const deleteNote = async (noteId: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus catatan ini ?')) return;

    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', noteId);

      if (error) throw error;

      setNotes(notes.filter(note => note.id !== noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  // Start editing
  const startEditing = (note: Note) => {
    setEditingNoteId(note.id);
    setEditNote({ title: note.title, content: note.content || '' });
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingNoteId(null);
    setEditNote({ title: '', content: '' });
  };

  // Cancel adding
  const cancelAdding = () => {
    setIsAddingNote(false);
    setNewNote({ title: '', content: '' });
    setShowDetailPanel(false);
  };

  // Handle add note - show in detail panel
  const handleAddNote = () => {
    setIsAddingNote(true);
    setSelectedNote(null);
    setShowDetailPanel(true);
  };

  // Select note for detail view
  const selectNoteForDetail = (note: Note) => {
    setSelectedNote(note);
    setShowDetailPanel(true);
  };

  // Close detail panel
  const closeDetailPanel = () => {
    setSelectedNote(null);
    setShowDetailPanel(false);
  };

  // Filter notes based on search term and date
  const filterNotes = () => {
    let filtered = notes;

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (note.content && note.content.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by date
    if (dateFilter) {
      filtered = filtered.filter(note => {
        const noteDate = new Date(note.created_at).toISOString().split('T')[0];
        return noteDate === dateFilter;
      });
    }

    setFilteredNotes(filtered);
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setDateFilter('');
    setFilteredNotes(notes);
  };

  // Update filtered notes when notes, search term, or date filter changes
  useEffect(() => {
    filterNotes();
  }, [notes, searchTerm, dateFilter]);

  useEffect(() => {
    fetchNotes();
  }, [userId]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 h-full flex flex-col">
      <div className="flex gap-4 h-full">
        {/* Main Notes Panel */}
        <div className={`${showDetailPanel ? 'w-1/2' : 'w-full'} flex flex-col transition-all duration-300`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <StickyNote className="h-5 w-5 text-[#6c63ff] dark:text-[#6c63ff]" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Catatan
              </h2>
            </div>
            
            <div className="flex items-center gap-1">
              {/* Filter Toggle Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded transition-colors ${
                  showFilters 
                    ? 'text-[#6c63ff] bg-[#6c63ff]/10 dark:bg-[#6c63ff]/20' 
                    : 'text-gray-500 hover:text-[#6c63ff] hover:bg-[#6c63ff]/10 dark:text-gray-400 dark:hover:text-[#6c63ff] dark:hover:bg-[#6c63ff]/20'
                }`}
              >
                <Filter className="h-4 w-4" />
              </button>
              
              {/* Add Button */}
              <button
                onClick={handleAddNote}
                disabled={isAddingNote}
                className="p-2 rounded transition-colors text-[#6c63ff] hover:text-[#554fd6] hover:bg-[#6c63ff]/10 dark:hover:bg-[#6c63ff]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Search and Filter Section */}
          {showFilters && (
            <div className="mb-4 p-3 border border-[#6c63ff]/30 dark:border-[#6c63ff]/50 rounded-lg bg-[#6c63ff]/5 dark:bg-[#6c63ff]/10">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search Bar */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Cari catatan..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-[#6c63ff] focus:ring-1 focus:ring-[#6c63ff]"
                  />
                </div>
                
                {/* Date Filter */}
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-[#6c63ff] focus:ring-1 focus:ring-[#6c63ff]"
                  />
                </div>
                
                {/* Clear Filters Button */}
                {(searchTerm || dateFilter) && (
                  <Button
                    onClick={clearFilters}
                    size="sm"
                    variant="outline"
                    className="border-gray-300 text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
              
              {/* Filter Results Info */}
              {(searchTerm || dateFilter) && (
                <div className="mt-2 text-xs text-[#6c63ff] dark:text-[#6c63ff]">
                  Menampilkan {filteredNotes.length} dari {notes.length} catatan
                </div>
              )}
            </div>
          )}

          {/* Notes List */}
          <div className="flex-1 overflow-y-auto space-y-3">
            {isLoading ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                Memuat catatan...
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <StickyNote className="h-12 w-12 mx-auto mb-2 opacity-50" />
                {searchTerm || dateFilter ? (
                  <>
                    <p>Tidak ada catatan yang sesuai dengan filter</p>
                    <p className="text-sm">Coba ubah kata kunci pencarian atau tanggal</p>
                  </>
                ) : (
                  <>
                    <p>Belum ada catatan</p>
                    <p className="text-sm">Klik tombol &quot;Tambah&quot; untuk membuat catatan pertama</p>
                  </>
                )}
              </div>
            ) : (
              filteredNotes.map((note) => (
                <div
                  key={note.id}
                  className={`p-3 border rounded-lg transition-all cursor-pointer ${
                    selectedNote?.id === note.id 
                      ? 'border-[#6c63ff] bg-[#6c63ff]/10 dark:bg-[#6c63ff]/20' 
                      : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 hover:shadow-md hover:border-[#6c63ff]/30'
                  }`}
                  onClick={() => selectNoteForDetail(note)}
                >
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white text-sm mb-2">
                      {note.title}
                    </h3>
                    {note.content && (
                      <p className="text-gray-700 dark:text-gray-300 text-sm mb-2 line-clamp-3">
                        {note.content}
                      </p>
                    )}
                    <p className="text-xs text-[#6c63ff]/70 dark:text-[#6c63ff]/70">
                      {new Date(note.updated_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Detail Panel */}
        {showDetailPanel && (
          <div className="w-1/2 border-l border-gray-200 dark:border-gray-600 pl-4 flex flex-col">
            {/* Detail Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {isAddingNote ? 'Tambah Catatan' : 'Detail Catatan'}
              </h3>
              <div className="flex items-center gap-1">
                {!isAddingNote && selectedNote && (
                  <>
                    <button
                      onClick={() => startEditing(selectedNote)}
                      className="text-[#6c63ff] dark:text-[#6c63ff] hover:text-[#554fd6] dark:hover:text-[#554fd6] p-2 rounded transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteNote(selectedNote.id)}
                      className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 p-2 rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button
                  onClick={isAddingNote ? cancelAdding : closeDetailPanel}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 p-2 rounded transition-colors ml-1"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Add Note Form */}
            {isAddingNote ? (
              <div className="flex-1 flex flex-col">
                <div className="mb-4 p-3 border border-[#6c63ff]/30 dark:border-[#6c63ff]/50 rounded-lg bg-[#6c63ff]/5 dark:bg-[#6c63ff]/10">
                  <input
                    type="text"
                    placeholder="Judul catatan..."
                    value={newNote.title}
                    onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                    className="w-full mb-3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-[#6c63ff] focus:ring-1 focus:ring-[#6c63ff]"
                    autoFocus
                  />
                  <textarea
                    placeholder="Isi catatan..."
                    value={newNote.content}
                    onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                    className="w-full mb-3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:border-[#6c63ff] focus:ring-1 focus:ring-[#6c63ff]"
                    rows={8}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={createNote}
                      className="p-2 rounded transition-colors text-green-600 hover:text-green-700 hover:bg-green-100 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/20"
                    >
                      <Save className="h-4 w-4" />
                    </button>
                    <button
                      onClick={cancelAdding}
                      className="p-2 rounded transition-colors text-[#6c63ff] hover:text-[#554fd6] hover:bg-[#6c63ff]/10 dark:text-[#6c63ff] dark:hover:text-[#554fd6] dark:hover:bg-[#6c63ff]/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : selectedNote && editingNoteId === selectedNote.id ? (
              /* Edit Mode in Detail Panel */
              <div className="flex-1 flex flex-col">
                <div className="mb-4 p-3 border border-[#6c63ff]/30 dark:border-[#6c63ff]/50 rounded-lg bg-[#6c63ff]/5 dark:bg-[#6c63ff]/10">
                  <input
                    type="text"
                    value={editNote.title}
                    onChange={(e) => setEditNote({ ...editNote, title: e.target.value })}
                    className="w-full mb-3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-[#6c63ff] focus:ring-1 focus:ring-[#6c63ff]"
                    placeholder="Judul catatan..."
                    autoFocus
                  />
                  <textarea
                    value={editNote.content}
                    onChange={(e) => setEditNote({ ...editNote, content: e.target.value })}
                    className="w-full mb-3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:border-[#6c63ff] focus:ring-1 focus:ring-[#6c63ff]"
                    rows={8}
                    placeholder="Isi catatan..."
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateNote(selectedNote.id)}
                      className="p-2 rounded transition-colors text-green-600 hover:text-green-700 hover:bg-green-100 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/20"
                    >
                      <Save className="h-4 w-4" />
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="p-2 rounded transition-colors text-[#6c63ff] hover:text-[#554fd6] hover:bg-[#6c63ff]/10 dark:text-[#6c63ff] dark:hover:text-[#554fd6] dark:hover:bg-[#6c63ff]/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : selectedNote && (
              /* View Mode in Detail Panel */
              <div className="flex-1 overflow-y-auto">
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {selectedNote.title}
                  </h4>
                  <div className="text-xs text-[#6c63ff]/70 dark:text-[#6c63ff]/70 mb-4">
                    <p>Dibuat: {new Date(selectedNote.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</p>
                    <p>Diubah: {new Date(selectedNote.updated_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</p>
                  </div>
                </div>

                {selectedNote.content ? (
                  <div className="prose prose-sm max-w-none">
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                        {selectedNote.content}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <StickyNote className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Catatan ini tidak memiliki isi</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
