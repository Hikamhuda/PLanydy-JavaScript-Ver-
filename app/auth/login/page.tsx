import { LoginForm } from "@/components/login-form";

// Card dengan split kiri ilustrasi (gradasi), kanan form login
export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-3xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* Kiri: Ilustrasi */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 items-center justify-center p-4">
          <img
            src="/undraw_space-exploration_dhu1.svg"
            alt="Ilustrasi Login"
            className="w-56 h-auto"
            draggable={false}
          />
        </div>
        {/* Kanan: Form Login */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
