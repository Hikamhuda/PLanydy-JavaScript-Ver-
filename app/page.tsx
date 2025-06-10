import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import { Calendar, BookOpen, Target, TrendingUp } from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  
  // Check if user is already authenticated
  const { data, error } = await supabase.auth.getUser();
  
  if (data?.user && !error) {
    // User is authenticated, redirect to dashboard
    redirect("/protected");
  } else {
    // User is not authenticated, redirect to login
    redirect("/auth/login");
  }

  return (
    <main className="min-h-screen flex flex-col items-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="flex-1 w-full flex flex-col gap-12 md:gap-20 items-center">
        <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="w-full max-w-5xl flex justify-between items-center p-3 px-3 md:px-5 text-sm">
            <div className="flex gap-5 items-center font-semibold">
              <Link href={"/"} className="text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400">
                Planydy
              </Link>
            </div>
            {hasEnvVars && <AuthButton />}
          </div>
        </nav>

        {/* Hero Section */}
        <div className="flex-1 flex flex-col gap-8 md:gap-12 max-w-5xl p-3 md:p-5 text-center">
          <div className="space-y-4 md:space-y-6">
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
              Rencanakan Studi Anda dengan
              <span className="text-blue-600 dark:text-blue-400"> Cerdas</span>
            </h1>
            <p className="text-base md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto px-4 md:px-0">
              Sistem manajemen rencana studi yang membantu Anda mengatur mata kuliah, 
              menghitung IPK, dan mengoptimalkan jalur akademik untuk lulus tepat waktu.
            </p>
            
            {hasEnvVars ? (
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center mt-6 md:mt-8 px-4 md:px-0">
                <Link 
                  href="/auth/login" 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 md:px-8 py-3 rounded-lg font-semibold transition-colors w-full sm:w-auto text-center"
                >
                  Mulai Sekarang
                </Link>
                <Link 
                  href="/auth/signup" 
                  className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-6 md:px-8 py-3 rounded-lg font-semibold transition-colors w-full sm:w-auto text-center"
                >
                  Daftar Gratis
                </Link>
              </div>
            ) : (
              <div className="bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-800 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-yellow-800 dark:text-yellow-200 text-sm md:text-base">
                  Konfigurasi environment variables untuk memulai
                </p>
              </div>
            )}
          </div>

          {/* Features Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 mt-8 md:mt-16 px-4 md:px-0">
            <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <Calendar className="h-10 md:h-12 w-10 md:w-12 text-blue-600 dark:text-blue-400 mb-3 md:mb-4 mx-auto" />
              <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Perencanaan Semester
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-xs md:text-sm">
                Drag & drop mata kuliah ke semester yang diinginkan dengan mudah
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <BookOpen className="h-10 md:h-12 w-10 md:w-12 text-green-600 dark:text-green-400 mb-3 md:mb-4 mx-auto" />
              <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Manajemen Mata Kuliah
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-xs md:text-sm">
                Kelola mata kuliah wajib, pilihan, dan prasyarat dengan sistematis
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <TrendingUp className="h-10 md:h-12 w-10 md:w-12 text-purple-600 dark:text-purple-400 mb-3 md:mb-4 mx-auto" />
              <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Perhitungan IPK
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-xs md:text-sm">
                Otomatis menghitung IPK dan menentukan maksimal SKS semester berikutnya
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <Target className="h-10 md:h-12 w-10 md:w-12 text-red-600 dark:text-red-400 mb-3 md:mb-4 mx-auto" />
              <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Target Kelulusan
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-xs md:text-sm">
                Pantau progress dan estimasi waktu kelulusan dengan akurat
              </p>
            </div>
          </div>
        </div>

        <footer className="w-full flex flex-col sm:flex-row items-center justify-center border-t mx-auto text-center text-xs gap-4 md:gap-8 py-8 md:py-16 bg-white/50 dark:bg-gray-900/50 px-4">
          <p className="text-gray-600 dark:text-gray-400">
            © 2024 Planydy - Sistem Manajemen Rencana Studi
          </p>
          <ThemeSwitcher />
        </footer>
      </div>
    </main>
  );
}
