'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';

interface DeleteMataKuliahButtonProps {
  mataKuliahId: string;
  kodeMatkul: string;
}

export default function DeleteMataKuliahButton({ mataKuliahId, kodeMatkul }: DeleteMataKuliahButtonProps) {
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDelete = async () => {
    if (!confirm(`Apakah Anda yakin ingin menghapus mata kuliah ${kodeMatkul}?`)) {
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('mata_kuliah')
        .delete()
        .eq('id', mataKuliahId);

      if (error) {
        throw error;
      }

      router.refresh();
      alert('Mata kuliah berhasil dihapus!');
    } catch (error) {
      console.error('Error deleting mata kuliah:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="h-6 w-6 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
    );
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-red-600 hover:text-red-700 disabled:text-red-400 p-1"
      title="Hapus"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
