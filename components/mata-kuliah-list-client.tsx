'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Edit } from 'lucide-react';
import DeleteMataKuliahButton from './delete-mata-kuliah-button';

interface MataKuliah {
  id: string;
  kode_matkul: string;
  nama_matkul: string;
  jumlah_sks: number;
  jenis_matkul: string;
  default_semester: number;
  prasyarat_matkul: string[];
}

interface MataKuliahListClientProps {
  mataKuliah: MataKuliah[];
}

export default function MataKuliahListClient({ mataKuliah }: MataKuliahListClientProps) {
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJenis, setFilterJenis] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [sortBy, setSortBy] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="space-y-3">
          <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="flex gap-2">
            <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="grid gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  // Filter and sort data
  let filteredData = mataKuliah.filter(matkul => {
    const matchSearch = matkul.nama_matkul.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       matkul.kode_matkul.toLowerCase().includes(searchTerm.toLowerCase());
    const matchJenis = !filterJenis || matkul.jenis_matkul === filterJenis;
    const matchSemester = !filterSemester || matkul.default_semester === parseInt(filterSemester);
    
    return matchSearch && matchJenis && matchSemester;
  });

  // Sort data
  if (sortBy) {
    filteredData.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.nama_matkul.localeCompare(b.nama_matkul);
        case 'name-desc':
          return b.nama_matkul.localeCompare(a.nama_matkul);
        case 'code-asc':
          return a.kode_matkul.localeCompare(b.kode_matkul);
        case 'semester-asc':
          return a.default_semester - b.default_semester;
        case 'sks-asc':
          return a.jumlah_sks - b.jumlah_sks;
        default:
          return 0;
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Cari mata kuliah..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white text-sm"
          />
          <svg
            className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx={11} cy={11} r={7} />
            <line x1={21} y1={21} x2={16.65} y2={16.65} />
          </svg>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <select 
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-xs dark:bg-gray-700 dark:text-white focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff]"
          >
            <option value="">Semua Jenis</option>
            <option value="wajib">Mata Kuliah Wajib</option>
            <option value="pilihan">Mata Kuliah Pilihan</option>
          </select>
          
          <select 
            value={filterSemester}
            onChange={(e) => setFilterSemester(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-xs dark:bg-gray-700 dark:text-white focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff]"
          >
            <option value="">Semua Semester</option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map(sem => (
              <option key={sem} value={sem}>S{sem}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {filteredData.length > 0 ? (
        <div className="grid gap-2">
          {filteredData.map((matkul) => (
            <div 
              key={matkul.id} 
              className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[#6c63ff]">
                    {matkul.kode_matkul}
                  </span>
                  <span className={`px-2 py-0.5 text-xs rounded ${
                    matkul.jenis_matkul === 'wajib'
                      ? 'bg-[#6c63ff] bg-opacity-10 text-[#6c63ff]'
                      : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                  }`}>
                    {matkul.jenis_matkul}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span>{matkul.jumlah_sks} SKS</span>
                  <span>•</span>
                  <span>S{matkul.default_semester}</span>
                </div>
              </div>
              
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2 line-clamp-2">
                {matkul.nama_matkul}
              </h3>
              
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  {matkul.prasyarat_matkul?.length > 0 
                    ? `${matkul.prasyarat_matkul.length} prasyarat`
                    : 'Tanpa prasyarat'
                  }
                </span>
                <div className="flex items-center gap-1">
                  <button
                    className="text-[#6c63ff] hover:text-[#554fd6] p-1 rounded"
                    title="Edit"
                  >
                    <Edit className="h-3 w-3" />
                  </button>
                  <DeleteMataKuliahButton 
                    mataKuliahId={matkul.id}
                    kodeMatkul={matkul.kode_matkul}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 flex flex-col justify-center">
          <BookOpen className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
            {searchTerm || filterJenis || filterSemester ? 'Tidak ada mata kuliah yang cocok' : 'Belum ada mata kuliah'}
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {searchTerm || filterJenis || filterSemester ? 'Coba ubah kriteria pencarian' : 'Tambah mata kuliah pertama menggunakan form di kiri'}
          </p>
        </div>
      )}
    </div>
  );
}
