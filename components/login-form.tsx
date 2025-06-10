"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeSwitcher } from "./theme-switcher";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Smile } from "lucide-react";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      router.push("/protected");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("space-y-6 w-full max-w-sm mx-auto p-4", className)} {...props}>
      {/* Header */}
      <div className="flex justify-between items-center mt-2 mb-4">
        <Link href="/" className="text-2xl font-bold text-[#6c63ff]">
          .Planydy
        </Link>
        <ThemeSwitcher />
      </div>

      {/* Greeting */}
      <div className="mb-4">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">
          Halo sobat Plany!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          Wujudkan semua rencanamu disini!.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Masukkan email Anda"
              required
              className="h-11 px-4 border border-gray-200 dark:border-gray-700 rounded-md focus:border-[#6c63ff] focus:ring-[#6c63ff] bg-white dark:bg-gray-800 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Kata Sandi
            </Label>
            <Input 
              id="password" 
              name="password" 
              type="password" 
              placeholder="Masukkan kata sandi Anda"
              required 
              className="h-11 px-4 border border-gray-200 dark:border-gray-700 rounded-md focus:border-[#6c63ff] focus:ring-[#6c63ff] bg-white dark:bg-gray-800 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-2">
            <input
              id="remember"
              type="checkbox"
              className="w-4 h-4 text-[#6c63ff] border-gray-300 dark:border-gray-600 rounded focus:ring-[#6c63ff] dark:focus:ring-[#6c63ff] bg-white dark:bg-gray-800"
            />
            <Label htmlFor="remember" className="text-xs text-gray-600 dark:text-gray-400">
              Ingat saya
            </Label>
          </div>
          <Link
            href="/auth/forgot-password"
            className="text-xs text-[#6c63ff] hover:text-[#554fd6] dark:text-[#6c63ff] dark:hover:text-[#554fd6]"
          >
            Lupa kata sandi?
          </Link>
        </div>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full h-11 bg-[#6c63ff] hover:bg-[#554fd6] dark:bg-[#6c63ff] dark:hover:bg-[#554fd6] text-white font-semibold rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {isLoading ? "Sedang masuk..." : "Masuk"}
        </Button>
      </form>

      {/* Sign up link */}
      <div className="text-center mt-4">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Belum punya akun?{" "}
          <Link 
            href="/auth/sign-up" 
            className="text-[#6c63ff] hover:text-[#554fd6] dark:text-[#6c63ff] dark:hover:text-[#554fd6] font-medium"
          >
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
