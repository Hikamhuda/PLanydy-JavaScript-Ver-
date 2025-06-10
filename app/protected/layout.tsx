import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex-1 w-full flex flex-col">
        <nav className="w-full border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm fixed top-0 left-0 z-40">
          <div className="w-full max-w-7xl mx-auto flex justify-between items-center p-4 px-6">
            <div className="flex gap-5 items-center font-semibold">
              <Link
              href="/protected"
              className="text-2xl font-bold"
              style={{ color: "#6c63ff" }}
              >
              .Planydy
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <ThemeSwitcher />
              {hasEnvVars && <AuthButton />}
            </div>
          </div>
        </nav>

        <div className="flex-1 w-full max-w-7xl mx-auto p-6" style={{ paddingTop: "80px" }}>
          {children}
        </div>

        <footer className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-center text-xs py-4">
          <p className="text-gray-600 dark:text-gray-400">
            © 2024 Planydy - Sistem Manajemen Rencana Studi
          </p>
        </footer>
      </div>
    </main>
  );
}
