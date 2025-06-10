'use client';

import { useState, useEffect } from "react";
import { Calendar, BookOpen, TrendingUp, Plus, User, X, GraduationCap, Award, Menu, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import RencanaStudiSidebar from "@/components/rencana-studi-sidebar";
import MataKuliahSidebar from "@/components/mata-kuliah-sidebar";
import MataKuliahDiambilPanel from "@/components/mata-kuliah-diambil-panel";
import CatatanPanel from "@/components/catatan-panel";
import { Button } from "@/components/ui/button";

interface RencanaStudi {
  id: string;
  semester: number;
  tahun_akademik: string;
  target_sks: number;
}

interface MataKuliah {
  id: string;
  kode_matkul: string;
  nama_matkul: string;
  jumlah_sks: number;
  jenis_matkul: string;
  default_semester: number;
  prasyarat_matkul: string[];
}

interface AmbilMatkul {
  nilai_angka: null;
  id: string;
  nilai: string | null;
  status: string;
  mata_kuliah: MataKuliah;
  rencana_studi_id: string;
}

interface ProtectedPageClientProps {
  user: any;
  rencanaStudi: RencanaStudi[];
  mataKuliah: MataKuliah[];
  ambilMatkul: AmbilMatkul[];
}

export default function ProtectedPageClient({ 
  user, 
  rencanaStudi, 
  mataKuliah, 
  ambilMatkul 
}: ProtectedPageClientProps) {
  const [selectedRencanaId, setSelectedRencanaId] = useState<string | null>(
    rencanaStudi.length > 0 ? rencanaStudi[0].id : null
  );
  const [showTips, setShowTips] = useState(true);
  const [lastSelectedRencanaId, setLastSelectedRencanaId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [activePanel, setActivePanel] = useState<'rencana' | 'main' | 'matkul'>('main');
  const [dragTimer, setDragTimer] = useState<NodeJS.Timeout | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Check mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSelectRencana = (rencanaId: string | null) => {
    setSelectedRencanaId(rencanaId);
    
    // Show tips again when a different semester is selected
    if (rencanaId && rencanaId !== lastSelectedRencanaId) {
      setShowTips(true);
      setLastSelectedRencanaId(rencanaId);
    }
  };

  // Initialize lastSelectedRencanaId on first load
  useEffect(() => {
    if (selectedRencanaId && !lastSelectedRencanaId) {
      setLastSelectedRencanaId(selectedRencanaId);
    }
  }, [selectedRencanaId, lastSelectedRencanaId]);

  // Auto-hide tips after 5 seconds
  useEffect(() => {
    if (showTips && selectedRencanaId) {
      const timer = setTimeout(() => {
        setShowTips(false);
      }, 5000); // 5 seconds

      return () => clearTimeout(timer);
    }
  }, [showTips, selectedRencanaId]);

  // Handle drag-to-switch panel functionality for mobile
  useEffect(() => {
    if (!isMobile) return;

    const handleDragOver = (e: DragEvent) => {
      if (!isDragging) return;
      
      const screenWidth = window.innerWidth;
      const cursorX = e.clientX;
      const threshold = screenWidth * 0.2; // 20% from edges
      
      // Clear existing timer
      if (dragTimer) {
        clearTimeout(dragTimer);
        setDragTimer(null);
      }
      
      // Left edge - switch to semester panel
      if (cursorX < threshold && activePanel !== 'rencana') {
        const timer = setTimeout(() => {
          setActivePanel('rencana');
        }, 800); // 800ms delay
        setDragTimer(timer);
      }
      // Right edge - switch to mata kuliah panel
      else if (cursorX > screenWidth - threshold && activePanel !== 'matkul') {
        const timer = setTimeout(() => {
          setActivePanel('matkul');
        }, 800); // 800ms delay
        setDragTimer(timer);
      }
      // Center - switch to main panel
      else if (cursorX >= threshold && cursorX <= screenWidth - threshold && activePanel !== 'main') {
        const timer = setTimeout(() => {
          setActivePanel('main');
        }, 800); // 800ms delay
        setDragTimer(timer);
      }
    };

    const handleDragStart = () => {
      setIsDragging(true);
    };

    const handleDragEnd = () => {
      setIsDragging(false);
      if (dragTimer) {
        clearTimeout(dragTimer);
        setDragTimer(null);
      }
    };

    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('dragend', handleDragEnd);
    document.addEventListener('drop', handleDragEnd);

    return () => {
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('dragend', handleDragEnd);
      document.removeEventListener('drop', handleDragEnd);
      if (dragTimer) {
        clearTimeout(dragTimer);
      }
    };
  }, [isMobile, isDragging, dragTimer, activePanel]);

  // Calculate IPK
  const calculateIPK = () => {
    const completedMatkul = ambilMatkul.filter(item => item.nilai && item.nilai_angka !== null);
    if (completedMatkul.length === 0) return 0;
    
    const totalSKS = completedMatkul.reduce((sum, item) => sum + item.mata_kuliah.jumlah_sks, 0);
    const totalNilaiSKS = completedMatkul.reduce((sum, item) => sum + ((item.nilai_angka ?? 0) * item.mata_kuliah.jumlah_sks), 0);
    
    return totalSKS > 0 ? (totalNilaiSKS / totalSKS) : 0;
  };

  const MobileNavigation = () => (
    <div className="md:hidden bg-white dark:bg-gray-800 border-b border-[#6c63ff] dark:border-[#6c63ff] px-4 py-2">
      <div className="flex justify-between items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActivePanel('rencana')}
          className={`${activePanel === 'rencana' ? 'bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20' : ''} relative`}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Semester
          {isDragging && (
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#6c63ff] rounded-full animate-pulse" />
          )}
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActivePanel('main')}
          className={`${activePanel === 'main' ? 'bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20' : ''} relative`}
        >
          <BookOpen className="h-4 w-4 mr-2" />
          Main
          {isDragging && (
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          )}
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActivePanel('matkul')}
          className={`${activePanel === 'matkul' ? 'bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20' : ''} relative`}
        >
          <Plus className="h-4 w-4 mr-2" />
          Mata Kuliah
          {isDragging && (
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
          )}
        </Button>
      </div>
      
      {/* Drag instruction banner */}
      {isDragging && (
        <div className="mt-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-xs text-center text-blue-700 dark:text-blue-300">
            🖱️ Geser ke tepi layar untuk berpindah panel secara otomatis
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 w-full flex flex-col gap-4 md:gap-6">
      {/* Jumbotron */}
      <div className="relative w-full flex flex-col md:flex-row items-center justify-between bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-12 shadow-xl border border-blue-200/40 dark:border-gray-700 overflow-hidden mt-4">
        {/* Decorative circles */}
        <div className="absolute -top-8 -left-8 w-32 h-32 bg-blue-200/40 dark:bg-blue-900/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-200/40 dark:bg-purple-900/20 rounded-full blur-2xl pointer-events-none" />
        <div className="flex-1 z-10">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white drop-shadow">
              Dashboard Rencana Studi
            </h1>
            {/* <span className="bg-gradient-to-r from-blue-400 to-purple-400 text-white text-xs font-semibold px-2 py-0.5 rounded-full shadow-sm ml-1">
              Beta
            </span> */}
          </div>
          <p className="text-gray-700 dark:text-gray-300 mt-1 text-sm md:text-base font-medium">
            Selamat datang, <span className="font-semibold text-[#6c63ff] dark:text-[#6c63ff]">{user.user_metadata?.full_name || user.email}</span>
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base mt-1">
            Kelola dan rencanakan studi Anda dengan mudah, visual, dan terstruktur.
          </p>
          {/* {selectedRencanaId && (
            <p className="text-xs md:text-sm text-[#6c63ff] dark:text-[#6c63ff] mt-1">
              Semester {rencanaStudi.find(r => r.id === selectedRencanaId)?.semester} dipilih
            </p>
          )} */}
        </div>
        <div className="mt-6 md:mt-0 md:ml-12 flex-shrink-0 z-10">
          {/* Ilustrasi Kanban Board */}
          <div className="">
            <img
              src="/undraw_master-plan_m8ym.svg"
              alt="Ilustrasi Kanban Board"
              className="w-40 md:w-56 h-auto"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* Header */}
      {/* pindahkan judul ke jumbotron, jadi di bawah ini cukup info user */}
      <div className="flex justify-between items-center px-4 md:px-0">
        <div>
          {/* <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard Rencana Studi
          </h1> */}
          
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 px-4 md:px-0">
        <div className="bg-white dark:bg-gray-800 p-3 md:p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="p-2 md:p-3 bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20 rounded-lg">
              <Calendar className="h-4 md:h-6 w-4 md:w-6 text-[#6c63ff] dark:text-[#6c63ff]" />
            </div>
            <div>
              <h3 className="text-sm md:text-lg font-semibold text-gray-900 dark:text-white">
                Total Semester
              </h3>
              <p className="text-lg md:text-2xl font-bold text-[#6c63ff] dark:text-[#6c63ff]">
                {rencanaStudi?.length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-3 md:p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="p-2 md:p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <BookOpen className="h-4 md:h-6 w-4 md:w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="text-sm md:text-lg font-semibold text-gray-900 dark:text-white">
                Mata Kuliah Diambil
              </h3>
              <p className="text-lg md:text-2xl font-bold text-green-600 dark:text-green-400">
                {ambilMatkul?.length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-3 md:p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="p-2 md:p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <GraduationCap className="h-4 md:h-6 w-4 md:w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm md:text-lg font-semibold text-gray-900 dark:text-white">
                Total SKS
              </h3>
              <p className="text-lg md:text-2xl font-bold text-purple-600 dark:text-purple-400">
                {ambilMatkul?.reduce((total, item) => total + (item.mata_kuliah?.jumlah_sks || 0), 0) || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-3 md:p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="p-2 md:p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
              <Award className="h-4 md:h-6 w-4 md:w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <h3 className="text-sm md:text-lg font-semibold text-gray-900 dark:text-white">
                IPK
              </h3>
              <p className={`text-lg md:text-2xl font-bold ${
                calculateIPK() >= 3.0 
                  ? 'text-green-600 dark:text-green-400' 
                  : calculateIPK() >= 2.0 
                    ? 'text-yellow-600 dark:text-yellow-400' 
                    : 'text-red-600 dark:text-red-400'
              }`}>
                {calculateIPK().toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      {rencanaStudi.length === 0 && (
        <div className="bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20 border border-[#6c63ff] dark:border-[#6c63ff] rounded-lg p-4 mx-4 md:mx-0">
          <h3 className="text-base md:text-lg font-semibold text-[#6c63ff] dark:text-[#6c63ff] mb-2">
            Mulai Perencanaan Studi Anda! 🎓
          </h3>
          <ol className="list-decimal list-inside text-[#6c63ff] dark:text-[#6c63ff] space-y-1 text-xs md:text-sm">
            <li>{isMobile ? 'Gunakan navigasi tab untuk berpindah antar panel' : 'Klik tombol "+" di sidebar kiri untuk membuat semester pertama'}</li>
            <li>Pilih semester yang sudah dibuat</li>
            <li>{isMobile ? 'Drag mata kuliah dan geser ke tepi layar untuk berpindah panel otomatis' : 'Drag mata kuliah dari sidebar kanan ke panel tengah'}</li>
            <li>Atur nilai dan status mata kuliah sesuai kebutuhan</li>
          </ol>
        </div>
      )}

      {/* Tips */}
      {selectedRencanaId && showTips && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 relative animate-fade-in mx-4 md:mx-0">
          <button
            onClick={() => setShowTips(false)}
            className="absolute top-2 right-2 text-[#6c63ff] hover:text-[#554fd6] dark:text-[#6c63ff] dark:hover:text-[#554fd6]"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="text-[#6c63ff] dark:text-[#6c63ff] text-xs md:text-sm pr-8">
            💡 <strong>Tips:</strong> {isMobile ? 'Drag mata kuliah dan geser ke tepi layar untuk berpindah panel otomatis, atau gunakan navigasi tab di atas' : 'Drag mata kuliah dari sidebar kanan ke panel tengah untuk menambahkan ke semester ini'}
          </p>
        </div>
      )}

      {/* Mobile Navigation */}
      {isMobile && <MobileNavigation />}

      {/* Drag zones indicator for mobile */}
      {isMobile && isDragging && (
        <div className="fixed inset-0 pointer-events-none z-10">
          {/* Left zone */}
          <div className="absolute left-0 top-0 w-1/5 h-full bg-blue-500/20 border-r-2 border-blue-500 flex items-center justify-center">
            <div className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-semibold">
              Semester
            </div>
          </div>
          
          {/* Center zone */}
          <div className="absolute left-1/5 top-0 w-3/5 h-full bg-green-500/20 border-x-2 border-green-500 flex items-center justify-center">
            <div className="bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold">
              Main Panel
            </div>
          </div>
          
          {/* Right zone */}
          <div className="absolute right-0 top-0 w-1/5 h-full bg-purple-500/20 border-l-2 border-purple-500 flex items-center justify-center">
            <div className="bg-purple-500 text-white px-2 py-1 rounded text-xs font-semibold">
              Mata Kuliah
            </div>
          </div>
        </div>
      )}

      {/* 3 Panel Layout */}
      <div className={`flex gap-6 ${isMobile ? 'h-[calc(100vh-400px)]' : 'h-[650px]'} px-4 md:px-0`}>
        {/* Desktop Layout */}
        {!isMobile ? (
          <>
            {/* Left Sidebar - Rencana Studi */}
            <div className="w-80 flex-shrink-0">
              <RencanaStudiSidebar 
                rencanaStudi={rencanaStudi}
                userId={user.id}
                selectedRencanaId={selectedRencanaId}
                onSelectRencana={handleSelectRencana}
              />
            </div>

            {/* Center Panel - Mata Kuliah Diambil */}
            <div className="flex-1">
              <MataKuliahDiambilPanel 
                ambilMatkul={ambilMatkul}
                userId={user.id}
                selectedRencanaId={selectedRencanaId ?? undefined}
              />
            </div>

            {/* Right Sidebar - Mata Kuliah Tersedia */}
            <div className="w-80 flex-shrink-0">
              <MataKuliahSidebar 
                mataKuliah={mataKuliah}
                userId={user.id}
              />
            </div>
          </>
        ) : (
          /* Mobile Layout - Show one panel at a time */
          <div className="w-full">
            {activePanel === 'rencana' && (
              <RencanaStudiSidebar 
                rencanaStudi={rencanaStudi}
                userId={user.id}
                selectedRencanaId={selectedRencanaId}
                onSelectRencana={handleSelectRencana}
              />
            )}
            
            {activePanel === 'main' && (
              <MataKuliahDiambilPanel 
                ambilMatkul={ambilMatkul}
                userId={user.id}
                selectedRencanaId={selectedRencanaId ?? undefined}
              />
            )}
            
            {activePanel === 'matkul' && (
              <MataKuliahSidebar 
                mataKuliah={mataKuliah}
                userId={user.id}
              />
            )}
          </div>
        )}
      </div>

      {/* Notes Panel - Full Width Below Main Panels */}
      <div className="px-4 md:px-0">
        <div className="h-96">
          <CatatanPanel userId={user.id} />
        </div>
      </div>

    </div>
  );
}
