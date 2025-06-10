'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Search, Filter } from 'lucide-react';
import Link from 'next/link';

interface MataKuliah {
  id: string;
  kode_matkul: string;
  nama_matkul: string;
  jumlah_sks: number;
  jenis_matkul: string;
  default_semester: number;
  prasyarat_matkul: string[];
}

interface MataKuliahSidebarProps {
  mataKuliah: MataKuliah[];
  userId: string;
}

export default function MataKuliahSidebar({ mataKuliah, userId }: MataKuliahSidebarProps) {
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJenis, setFilterJenis] = useState<string>('all');
  const [filterSemester, setFilterSemester] = useState<number | null>(null);

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredMataKuliah = mataKuliah.filter(mk => {
    const matchSearch = mk.nama_matkul.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       mk.kode_matkul.toLowerCase().includes(searchTerm.toLowerCase());
    const matchJenis = filterJenis === 'all' || mk.jenis_matkul === filterJenis;
    const matchSemester = !filterSemester || mk.default_semester === filterSemester;
    
    return matchSearch && matchJenis && matchSemester;
  });

  const handleDragStart = (e: React.DragEvent, mataKuliah: MataKuliah) => {
    e.dataTransfer.setData('mata-kuliah', JSON.stringify(mataKuliah));
  };

  // Show loading skeleton before hydration
  if (!mounted) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg h-full flex flex-col">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="flex gap-2">
            <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
        <div className="flex-1 p-4">
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
          <BookOpen className="h-5 w-5" />
          Mata Kuliah
        </h2>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari mata kuliah..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent dark:bg-gray-700 dark:text-white text-sm"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <select
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-xs dark:bg-gray-700 dark:text-white focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff]"
          >
            <option value="all">Semua</option>
            <option value="wajib">Wajib</option>
            <option value="pilihan">Pilihan</option>
          </select>
          
          <select
            value={filterSemester || ''}
            onChange={(e) => setFilterSemester(e.target.value ? parseInt(e.target.value) : null)}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-xs dark:bg-gray-700 dark:text-white focus:ring-1 focus:ring-[#6c63ff] focus:border-[#6c63ff]"
          >
            <option value="">Sem.</option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map(sem => (
              <option key={sem} value={sem}>{sem}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Mata Kuliah List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredMataKuliah.length > 0 ? (
          <div className="space-y-2">
            {filteredMataKuliah.map((mk) => (
              <div
                key={mk.id}
                draggable
                onDragStart={(e) => handleDragStart(e, mk)}
                className="p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-move hover:shadow-md hover:border-[#6c63ff] dark:hover:border-[#6c63ff] transition-all bg-white dark:bg-gray-700 group"
              >
                {/* Header Row */}
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-gray-900 dark:text-white">
                      {mk.kode_matkul}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span className="font-medium">{mk.jumlah_sks}SKS</span>
                    <span className={`px-1.5 py-0.5 text-xs rounded ${
                      mk.jenis_matkul === 'wajib'
                        ? 'bg-[#6c63ff] bg-opacity-10 text-[#6c63ff] dark:bg-[#6c63ff]/20 dark:text-[#6c63ff]'
                        : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                    }`}>
                      {mk.jenis_matkul === 'wajib' ? 'W' : 'P'}
                    </span>
                    <span>S{mk.default_semester}</span>
                  </div>
                </div>
                
                {/* Title */}
                <h3 className="text-xs text-gray-900 dark:text-white mb-2 line-clamp-2 leading-tight">
                  {mk.nama_matkul}
                </h3>
                
                {/* Footer Row */}
                <div className="flex justify-between items-center">
                  {mk.prasyarat_matkul.length > 0 ? (
                    <span className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                      {mk.prasyarat_matkul.length} prasyarat
                    </span>
                  ) : (
                    <span className="text-xs text-green-600 dark:text-green-400">
                      No prasyarat
                    </span>
                  )}
                  
                  {/* Drag indicator - only show on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-0.5">
                      <div className="w-1 h-1 bg-gray-400 dark:bg-gray-500 rounded-full"></div>
                      <div className="w-1 h-1 bg-gray-400 dark:bg-gray-500 rounded-full"></div>
                      <div className="w-1 h-1 bg-gray-400 dark:bg-gray-500 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <BookOpen className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Tidak ada mata kuliah ditemukan
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Link
          href="/protected/mata-kuliah"
          className="w-full text-[#6c63ff] hover:text-[#554fd6] text-sm font-medium text-center block"
        >
          + Kelola Mata Kuliah
        </Link>
      </div>
    </div>
  );
}
