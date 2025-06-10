'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface MataKuliah {
  id: string;
  kode_matkul: string;
  nama_matkul: string;
  jumlah_sks: number;
  jenis_matkul: string;
  default_semester: number;
  prasyarat_matkul: string[];
}

interface MataKuliahFormProps {
  mataKuliahList: MataKuliah[];
}

export default function MataKuliahForm({ mataKuliahList }: MataKuliahFormProps) {
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    kode_matkul: '',
    nama_matkul: '',
    jumlah_sks: 3,
    jenis_matkul: 'wajib',
    default_semester: 1,
    prasyarat_matkul: [] as string[]
  });
  
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('mata_kuliah')
        .insert([formData]);

      if (error) {
        throw error;
      }

      setFormData({
        kode_matkul: '',
        nama_matkul: '',
        jumlah_sks: 3,
        jenis_matkul: 'wajib',
        default_semester: 1,
        prasyarat_matkul: []
      });

      router.refresh();
      alert('Mata kuliah berhasil ditambahkan!');
    } catch (error) {
      console.error('Error adding mata kuliah:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // Don't render form until component is mounted to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4">
          <div className="h-16 bg-gray-100 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-16 bg-gray-100 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Kode Mata Kuliah *
            </label>
            <input
              type="text"
              required
              value={formData.kode_matkul}
              onChange={(e) => setFormData(prev => ({ ...prev, kode_matkul: e.target.value.toUpperCase() }))}
              placeholder="IF101"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                SKS *
              </label>
              <select
                required
                value={formData.jumlah_sks}
                onChange={(e) => setFormData(prev => ({ ...prev, jumlah_sks: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white text-sm"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
                <option value={6}>6</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Semester
              </label>
              <select
                value={formData.default_semester}
                onChange={(e) => setFormData(prev => ({ ...prev, default_semester: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white text-sm"
              >
                {Array.from({ length: 8 }, (_, i) => i + 1).map(sem => (
                  <option key={sem} value={sem}>{sem}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
            Nama Mata Kuliah *
          </label>
          <input
            type="text"
            required
            value={formData.nama_matkul}
            onChange={(e) => setFormData(prev => ({ ...prev, nama_matkul: e.target.value }))}
            placeholder="Algoritma dan Pemrograman"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Jenis *
            </label>
            <select
              required
              value={formData.jenis_matkul}
              onChange={(e) => setFormData(prev => ({ ...prev, jenis_matkul: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white text-sm"
            >
              <option value="wajib">Wajib</option>
              <option value="pilihan">Pilihan</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Prasyarat (Opsional)
            </label>
            <select
              multiple
              value={formData.prasyarat_matkul}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions).map(opt => opt.value);
                setFormData(prev => ({ ...prev, prasyarat_matkul: selected }));
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white text-sm h-20"
            >
              {mataKuliahList.map(matkul => (
                <option key={matkul.id} value={matkul.id} className="text-xs">
                  {matkul.kode_matkul}
                </option>
              ))}
            </select>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              <kbd>Ctrl</kbd> untuk pilih lebih dari satu
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#6c63ff] hover:bg-[#554fd6] disabled:bg-[#a9a5f7] text-white px-4 py-2 rounded-md font-medium transition-colors text-sm"
        >
          {loading ? 'Menyimpan...' : 'Tambah Mata Kuliah'}
        </button>
      </div>
    </form>
  );
}
