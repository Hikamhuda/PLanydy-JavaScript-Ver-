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
import { UserPlus } from "lucide-react";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });
      if (error) throw error;

      // Redirect to verification page or login
      router.push("/auth/login?message=Check your email to confirm your account");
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
        <Link
          href="/"
          className="text-2xl font-bold text-[#6c63ff]"
        >
          .Planydy
        </Link>
        <ThemeSwitcher />
      </div>

      {/* Form */}
      <form onSubmit={handleSignUp} className="space-y-3">
        <div className="grid grid-cols-1 gap-3">
          <div>
            <Label htmlFor="fullName" className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Nama Lengkap
            </Label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Nama lengkap"
              required
              className="h-11 px-4 border border-gray-200 dark:border-gray-700 rounded-md focus:border-[#6c63ff] focus:ring-[#6c63ff] bg-white dark:bg-gray-800 text-sm mt-1"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="email" className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              required
              className="h-11 px-4 border border-gray-200 dark:border-gray-700 rounded-md focus:border-[#6c63ff] focus:ring-[#6c63ff] bg-white dark:bg-gray-800 text-sm mt-1"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="password" className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Kata Sandi
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Kata sandi"
              required
              className="h-11 px-4 border border-gray-200 dark:border-gray-700 rounded-md focus:border-[#6c63ff] focus:ring-[#6c63ff] bg-white dark:bg-gray-800 text-sm mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="confirmPassword" className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Konfirmasi Kata Sandi
            </Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Konfirmasi kata sandi"
              required
              className="h-11 px-4 border border-gray-200 dark:border-gray-700 rounded-md focus:border-[#6c63ff] focus:ring-[#6c63ff] bg-white dark:bg-gray-800 text-sm mt-1"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-start space-x-2 pt-1">
          <input
            id="terms"
            type="checkbox"
            required
            className="w-4 h-4 text-[#6c63ff] border-gray-300 dark:border-gray-600 rounded focus:ring-[#6c63ff] dark:focus:ring-[#6c63ff] bg-white dark:bg-gray-800 mt-0.5"
          />
          <Label
            htmlFor="terms"
            className="text-xs text-gray-600 dark:text-gray-400"
          >
            Saya setuju dengan{" "}
            <Link
              href="/terms"
              className="text-[#6c63ff] hover:text-[#554fd6] dark:text-[#6c63ff] dark:hover:text-[#554fd6]"
            >
              Syarat Layanan
            </Link>{" "}
            dan{" "}
            <Link
              href="/privacy"
              className="text-[#6c63ff] hover:text-[#554fd6] dark:text-[#6c63ff] dark:hover:text-[#554fd6]"
            >
              Kebijakan Privasi
            </Link>
          </Label>
        </div>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-xs text-red-600 dark:text-red-400">{error === "Passwords do not match" ? "Kata sandi tidak cocok" : error}</p>
          </div>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-11 bg-[#6c63ff] hover:bg-[#554fd6] dark:bg-[#6c63ff] dark:hover:bg-[#554fd6] text-white font-semibold rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {isLoading ? "Membuat akun..." : "Buat Akun"}
        </Button>
      </form>

      {/* Sign in link */}
      <div className="text-center mt-4">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Sudah punya akun?{" "}
          <Link
            href="/auth/login"
            className="text-[#6c63ff] hover:text-[#554fd6] dark:text-[#6c63ff] dark:hover:text-[#554fd6] font-medium"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
