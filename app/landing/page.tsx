import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import { Calendar, BookOpen, Target, TrendingUp } from "lucide-react";

export default function LandingPage() {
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
            <div className="flex gap-3">
              <Link 
                href="/auth/login" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              >
                Masuk
              </Link>
              <Link 
                href="/auth/sign-up" 
                className="border border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-4 py-2 rounded-lg font-semibold transition-colors"
              >
                Daftar
              </Link>
            </div>
          </div>
        </nav>

        {/* ...existing hero and features content... */}
        
      </div>
    </main>
  );
}
