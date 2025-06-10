'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Star, Clock, CheckCircle, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface MataKuliah {
  id: string;
  kode_matkul: string;
  nama_matkul: string;
  jumlah_sks: number;
  jenis_matkul: string;
}

interface AmbilMatkul {
  nilai_angka: null;
  id: string;
  nilai: string | null;
  status: string;
  mata_kuliah: MataKuliah;
  rencana_studi_id: string;
}

interface MataKuliahDiambilPanelProps {
  ambilMatkul: AmbilMatkul[];
  userId: string;
  selectedRencanaId?: string;
}

export default function MataKuliahDiambilPanel({ 
  ambilMatkul, 
  userId, 
  selectedRencanaId 
}: MataKuliahDiambilPanelProps) {
  const [filteredMatkul, setFilteredMatkul] = useState<AmbilMatkul[]>([]);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const supabase = createClient();

  // Filter mata kuliah based on selected rencana studi
  useEffect(() => {
    if (selectedRencanaId) {
      const filtered = ambilMatkul.filter(item => item.rencana_studi_id === selectedRencanaId);
      setFilteredMatkul(filtered);
    } else {
      setFilteredMatkul([]);
    }
  }, [selectedRencanaId, ambilMatkul]);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    if (!selectedRencanaId) {
      alert('Pilih semester terlebih dahulu!');
      return;
    }

    const mataKuliahData = e.dataTransfer.getData('mata-kuliah');
    if (!mataKuliahData) return;

    const mataKuliah = JSON.parse(mataKuliahData);
    setLoading(true);

    try {
      // Check if already exists
      const existing = filteredMatkul.find(item => item.mata_kuliah.id === mataKuliah.id);
      if (existing) {
        alert('Mata kuliah sudah ada di semester ini!');
        return;
      }

      const { error } = await supabase
        .from('ambil_matkul')
        .insert([{
          user_id: userId,
          mata_kuliah_id: mataKuliah.id,
          rencana_studi_id: selectedRencanaId,
          status: 'rencana'
        }]);

      if (error) throw error;
      
      router.refresh();
    } catch (error) {
      console.error('Error adding mata kuliah:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleRemoveMatkul = async (ambilMatkulId: string) => {
    if (!confirm('Hapus mata kuliah dari semester ini?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('ambil_matkul')
        .delete()
        .eq('id', ambilMatkulId);

      if (error) throw error;
      
      router.refresh();
    } catch (error) {
      console.error('Error removing mata kuliah:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const updateNilai = async (ambilMatkulId: string, nilai: string) => {
    setLoading(true);
    try {
      let nilaiAngka = null;
      let status = 'rencana';
      
      if (nilai && nilai !== '') {
        nilaiAngka = nilai === 'A' ? 4 : nilai === 'AB' ? 3.5 : nilai === 'B' ? 3 : 
                    nilai === 'BC' ? 2.5 : nilai === 'C' ? 2 : nilai === 'D' ? 1 : 0;
        
        status = nilaiAngka >= 2 ? 'lulus' : 'tidak_lulus';
      }

      const { error } = await supabase
        .from('ambil_matkul')
        .update({ 
          nilai: nilai || null, 
          nilai_angka: nilaiAngka,
          status 
        })
        .eq('id', ambilMatkulId);

      if (error) throw error;
      
      router.refresh();
    } catch (error) {
      console.error('Error updating nilai:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const calculateIPS = () => {
    const semesterMatkul = filteredMatkul.filter(item => item.nilai && item.nilai_angka !== null);
    if (semesterMatkul.length === 0) return 0;
    
    const totalSKS = semesterMatkul.reduce((sum, item) => sum + item.mata_kuliah.jumlah_sks, 0);
    const totalNilaiSKS = semesterMatkul.reduce((sum, item) => sum + ((item.nilai_angka ?? 0) * item.mata_kuliah.jumlah_sks), 0);
    
    return totalSKS > 0 ? (totalNilaiSKS / totalSKS) : 0;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'lulus':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'sedang_ambil':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <Star className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'lulus':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'sedang_ambil':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'tidak_lulus':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'rencana':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  return (
    <div 
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg h-full flex flex-col"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Mata Kuliah Semester Terpilih
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {selectedRencanaId 
            ? 'Drag mata kuliah dari sidebar kanan untuk menambahkan'
            : 'Pilih semester dari sidebar kiri terlebih dahulu'
          }
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedRencanaId ? (
          filteredMatkul.length > 0 ? (
            <div className="grid gap-3">
              {filteredMatkul.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 hover:shadow-md transition-shadow bg-gray-50 dark:bg-gray-700"
                >
                  {/* Header Row */}
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(item.status)}
                      <span className="font-bold text-sm text-gray-900 dark:text-white">
                        {item.mata_kuliah.kode_matkul}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {item.mata_kuliah.jumlah_sks} SKS
                      </span>
                      <span className={`px-1.5 py-0.5 text-xs rounded ${
                        item.mata_kuliah.jenis_matkul === 'wajib'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                          : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                      }`}>
                        {item.mata_kuliah.jenis_matkul === 'wajib' ? 'W' : 'P'}
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm text-gray-900 dark:text-white mb-2 line-clamp-2">
                    {item.mata_kuliah.nama_matkul}
                  </h3>

                  {/* Footer Row */}
                  <div className="flex justify-between items-center gap-4">
                    <span className={`px-2 py-1 text-xs rounded ${getStatusColor(item.status)}`}>
                      {item.status.replace('_', ' ').toUpperCase()}
                    </span>
                    
                    <div className="flex items-center gap-2">
                      <select
                        value={item.nilai || ''}
                        onChange={(e) => updateNilai(item.id, e.target.value)}
                        disabled={loading}
                        className="text-xs border border-gray-300 dark:border-gray-600 rounded px-2 py-1 dark:bg-gray-700 dark:text-white min-w-[50px]"
                      >
                        <option value="">-</option>
                        <option value="A">A</option>
                        <option value="AB">AB</option>
                        <option value="B">B</option>
                        <option value="BC">BC</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                        <option value="E">E</option>
                      </select>
                      
                      <button 
                        onClick={() => handleRemoveMatkul(item.id)}
                        disabled={loading}
                        className="text-red-600 hover:text-red-700 text-xs font-medium disabled:opacity-50 px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
              <Plus className="h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Drop Mata Kuliah Disini
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-sm">
                Drag mata kuliah dari sidebar kanan untuk menambahkan ke semester ini
              </p>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-32 h-32 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <BookOpen className="h-16 w-16 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Pilih Semester
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-sm">
              Pilih semester dari sidebar kiri untuk melihat dan mengelola mata kuliah
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {selectedRencanaId && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <span className="text-gray-600 dark:text-gray-400 block">Total Mata Kuliah</span>
              <span className="font-medium text-gray-900 dark:text-white text-lg">
                {filteredMatkul.length}
              </span>
            </div>
            <div className="text-center">
              <span className="text-gray-600 dark:text-gray-400 block">Total SKS</span>
              <span className="font-medium text-gray-900 dark:text-white text-lg">
                {filteredMatkul.reduce((total, item) => total + item.mata_kuliah.jumlah_sks, 0)}
              </span>
            </div>
            <div className="text-center">
              <span className="text-gray-600 dark:text-gray-400 block">IPS</span>
              <span className={`font-bold text-lg ${
                calculateIPS() >= 3.0 
                  ? 'text-green-600 dark:text-green-400' 
                  : calculateIPS() >= 2.0 
                    ? 'text-yellow-600 dark:text-yellow-400' 
                    : 'text-red-600 dark:text-red-400'
              }`}>
                {calculateIPS().toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
