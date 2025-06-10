import { SignUpForm } from "@/components/sign-up-form";

// Card ukuran sama dengan login, form registrasi scrollable jika tinggi melebihi card, background ilustrasi gradasi
export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-3xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* Kiri: Ilustrasi */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-purple-100 via-blue-100 to-pink-100 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900 items-center justify-center p-4">
          <img
            src="/undraw_to-the-moon_w1wa.svg"
            alt="Ilustrasi Registrasi"
            className="w-56 h-auto"
            draggable={false}
          />
        </div>
        {/* Kanan: Form Registrasi */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-6">
          <div className="w-full max-w-sm h-[540px] md:h-[580px] overflow-y-auto">
            <SignUpForm />
          </div>
        </div>
      </div>
    </div>
  );
}
