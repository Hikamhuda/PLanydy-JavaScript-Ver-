import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BookOpen, Plus, Users, GraduationCap } from "lucide-react";
import Link from "next/link";
import MataKuliahForm from "@/components/mata-kuliah-form";
import MataKuliahListClient from "@/components/mata-kuliah-list-client";

export default async function MataKuliahPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/auth/login");
  }

  // Fetch all mata kuliah
  const { data: mataKuliah, error: matkulError } = await supabase
    .from('mata_kuliah')
    .select('*')
    .order('default_semester', { ascending: true });

  if (matkulError) {
    console.error('Error fetching mata kuliah:', matkulError);
  }

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center mt-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Kelola Mata Kuliah
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Tambah, edit, dan hapus mata kuliah untuk program studi
          </p>
        </div>
        <Link
          href="/protected"
          className="text-[#6c63ff] hover:text-[#554fd6] font-medium"
        >
          ← Kembali ke Dashboard
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow flex items-center gap-3">
          <div className="p-2 bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20 rounded-lg">
            <Users className="h-6 w-6 text-[#6c63ff]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Mata Kuliah Wajib
            </h3>
            <p className="text-xl font-bold text-[#6c63ff]">
              {mataKuliah?.filter(mk => mk.jenis_matkul === 'wajib').length || 0}
            </p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow flex items-center gap-3">
          <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
            <GraduationCap className="h-6 w-6 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Mata Kuliah Pilihan
            </h3>
            <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
              {mataKuliah?.filter(mk => mk.jenis_matkul === 'pilihan').length || 0}
            </p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow flex items-center gap-3">
          <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
            <BookOpen className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Total SKS
            </h3>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              {mataKuliah?.reduce((total, mk) => total + mk.jumlah_sks, 0) || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Split Layout */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Kiri: Form Tambah Mata Kuliah */}
        <div className="w-full lg:w-2/5">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 h-full">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Tambah Mata Kuliah
            </h2>
            <MataKuliahForm mataKuliahList={mataKuliah || []} />
          </div>
        </div>
        
        {/* Kanan: Daftar Mata Kuliah */}
        <div className="w-full lg:w-3/5">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 h-full flex flex-col">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Daftar Mata Kuliah
              </h2>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {mataKuliah?.length || 0} mata kuliah
              </div>
            </div>

            {/* Client-side component for search, filter, and list */}
            <div className="flex-1">
              <MataKuliahListClient mataKuliah={mataKuliah || []} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
