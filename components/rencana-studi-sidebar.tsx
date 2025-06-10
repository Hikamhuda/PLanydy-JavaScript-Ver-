'use client';

import { useState } from 'react';
import { Calendar, Plus, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface RencanaStudi {
  id: string;
  semester: number;
  tahun_akademik: string;
  target_sks: number;
}

interface RencanaStudiSidebarProps {
  rencanaStudi: RencanaStudi[];
  userId: string;
  selectedRencanaId: string | null;
  onSelectRencana: (rencanaId: string | null) => void;
}

export default function RencanaStudiSidebar({ 
  rencanaStudi, 
  userId, 
  selectedRencanaId, 
  onSelectRencana 
}: RencanaStudiSidebarProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingRencana, setEditingRencana] = useState<RencanaStudi | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    semester: rencanaStudi.length + 1,
    tahun_akademik: '2024/2025',
    target_sks: 24
  });

  const router = useRouter();
  const supabase = createClient();

  const handleSelectRencana = (rencanaId: string) => {
    onSelectRencana(rencanaId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingRencana) {
        // Update existing
        const { error } = await supabase
          .from('rencana_studi')
          .update(formData)
          .eq('id', editingRencana.id);

        if (error) throw error;
        alert('Rencana studi berhasil diupdate!');
      } else {
        // Create new
        const { error } = await supabase
          .from('rencana_studi')
          .insert([{ ...formData, user_id: userId }]);

        if (error) throw error;
        alert('Rencana studi berhasil ditambahkan!');
      }

      // Reset form
      setShowForm(false);
      setEditingRencana(null);
      setFormData({
        semester: rencanaStudi.length + 2,
        tahun_akademik: '2024/2025',
        target_sks: 24
      });
      
      router.refresh();
    } catch (error) {
      console.error('Error saving rencana studi:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const startNewSemester = () => {
    setEditingRencana(null);
    setFormData({
      semester: Math.max(...rencanaStudi.map(r => r.semester), 0) + 1,
      tahun_akademik: '2024/2025',
      target_sks: 24
    });
    setShowForm(true);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Rencana Studi
          </h2>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Pilih semester untuk melihat mata kuliah
        </p>
      </div>

      {/* Form */}
      {showForm && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Semester
              </label>
              <input
                type="number"
                min="1"
                max="14"
                value={formData.semester}
                onChange={(e) => setFormData(prev => ({ ...prev, semester: parseInt(e.target.value) }))
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Tahun Akademik
              </label>
              <input
                type="text"
                value={formData.tahun_akademik}
                onChange={(e) => setFormData(prev => ({ ...prev, tahun_akademik: e.target.value }))
                }
                placeholder="2024/2025"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Target SKS
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={formData.target_sks}
                onChange={(e) => setFormData(prev => ({ ...prev, target_sks: parseInt(e.target.value) }))
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#6c63ff] hover:bg-[#554fd6] disabled:bg-[#a9a5f7] text-white py-2 px-3 rounded text-sm transition-colors"
              >
                {loading ? 'Menyimpan...' : editingRencana ? 'Update' : 'Simpan'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingRencana(null);
                }}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rencana List */}
      <div className="flex-1 overflow-y-auto p-4">
        {rencanaStudi.length > 0 ? (
          <div className="space-y-2">
            {rencanaStudi.map((rencana) => (
              <div
                key={rencana.id}
                onClick={() => handleSelectRencana(rencana.id)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedRencanaId === rencana.id
                    ? 'border-[#6c63ff] bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20 dark:border-[#6c63ff]'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700'
                }`}
              >
                {/* Header Row */}
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                      Semester {rencana.semester}
                    </h3>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingRencana(rencana);
                        setFormData({
                          semester: rencana.semester,
                          tahun_akademik: rencana.tahun_akademik,
                          target_sks: rencana.target_sks
                        });
                        setShowForm(true);
                      }}
                      className="text-[#6c63ff] hover:text-[#554fd6] p-1 rounded hover:bg-[#6c63ff] hover:bg-opacity-10 dark:hover:bg-[#6c63ff]/20"
                    >
                      <Edit className="h-3 w-3" />
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (!confirm(`Apakah Anda yakin ingin menghapus semester ${rencana.semester}?`)) return;
                        
                        setLoading(true);
                        try {
                          const { error } = await supabase
                            .from('rencana_studi')
                            .delete()
                            .eq('id', rencana.id);

                          if (error) throw error;
                          
                          alert('Rencana studi berhasil dihapus!');
                          if (selectedRencanaId === rencana.id) {
                            onSelectRencana(null);
                          }
                          router.refresh();
                        } catch (error) {
                          console.error('Error deleting rencana studi:', error);
                          alert('Error: ' + (error as Error).message);
                        } finally {
                          setLoading(false);
                        }
                      }}
                      className="text-red-600 hover:text-red-700 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                
                {/* Info Row */}
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 dark:text-gray-400">
                    {rencana.tahun_akademik}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 font-medium">
                    Target: {rencana.target_sks} SKS
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
              Belum ada rencana studi
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
              Buat semester pertama untuk memulai
            </p>
            <button 
              onClick={() => {
                setEditingRencana(null);
                setFormData({
                  semester: 1,
                  tahun_akademik: '2024/2025',
                  target_sks: 24
                });
                setShowForm(true);
              }}
              className="bg-[#6c63ff] hover:bg-[#554fd6] text-white px-4 py-2 rounded-lg text-sm transition-colors"
            >
              Buat Semester
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button 
          onClick={() => {
            setEditingRencana(null);
            setFormData({
              semester: Math.max(...rencanaStudi.map(r => r.semester), 0) + 1,
              tahun_akademik: '2024/2025',
              target_sks: 24
            });
            setShowForm(true);
          }}
          className="w-full text-[#6c63ff] hover:text-[#554fd6] text-sm font-medium"
        >
          + Tambah Semester Baru
        </button>
      </div>
    </div>
  );
}
