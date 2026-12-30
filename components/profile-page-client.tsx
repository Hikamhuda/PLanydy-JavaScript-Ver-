'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { User, Mail, Calendar, Shield, Key, Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface ProfilePageClientProps {
  user: SupabaseUser;
}

export default function ProfilePageClient({ user }: ProfilePageClientProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState({
    email: user.email || '',
    full_name: user.user_metadata?.full_name || '',
    username: user.user_metadata?.username || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const router = useRouter();
  const supabase = createClient();

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        email: profileData.email,
        data: {
          full_name: profileData.full_name,
          username: profileData.username
        }
      });

      if (error) throw error;

      alert('Profil berhasil diperbarui!');
      router.refresh();
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Password baru dan konfirmasi password tidak cocok!');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert('Password minimal 6 karakter!');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) throw error;

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      alert('Password berhasil diubah!');
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus akun? Tindakan ini tidak dapat dibatalkan!')) {
      return;
    }

    if (!confirm('Semua data rencana studi Anda akan hilang permanen. Lanjutkan?')) {
      return;
    }

    setLoading(true);

    try {
      // Note: Supabase doesn't have built-in account deletion from client
      // This would typically require a server-side function or admin API
      alert('Untuk menghapus akun, silakan hubungi administrator.');
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Pengaturan Akun
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Kelola informasi akun dan preferensi Anda
          </p>
        </div>
        <Link
          href="/protected"
          className="text-[#6c63ff] hover:text-[#554fd6] font-medium flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-6 py-4 text-sm font-medium ${
                activeTab === 'profile'
                  ? 'text-[#6c63ff] border-b-2 border-[#6c63ff] dark:text-[#6c63ff] dark:border-[#6c63ff]'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <User className="h-4 w-4 inline mr-2" />
              Profil
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`px-6 py-4 text-sm font-medium ${
                activeTab === 'security'
                  ? 'text-[#6c63ff] border-b-2 border-[#6c63ff] dark:text-[#6c63ff] dark:border-[#6c63ff]'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <Shield className="h-4 w-4 inline mr-2" />
              Keamanan
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-[#6c63ff] bg-opacity-10 dark:bg-[#6c63ff]/20 rounded-lg border border-[#6c63ff]/20 dark:border-[#6c63ff]/30">
                <div className="w-16 h-16 bg-[#6c63ff] rounded-full flex items-center justify-center">
                  <User className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {profileData.full_name || 'Nama Belum Diatur'}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {profileData.email}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-[#6c63ff]/70 dark:text-[#6c63ff]/70 mt-1">
                    <Calendar className="h-4 w-4" />
                    Bergabung {new Date(user.created_at).toLocaleDateString('id-ID')}
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Mail className="h-4 w-4 inline mr-2" />
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <User className="h-4 w-4 inline mr-2" />
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={profileData.full_name}
                    onChange={(e) => setProfileData(prev => ({ ...prev, full_name: e.target.value }))}
                    placeholder="Masukkan nama lengkap"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Username/NIM
                  </label>
                  <input
                    type="text"
                    value={profileData.username}
                    onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Masukkan username atau NIM"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#6c63ff] hover:bg-[#554fd6] disabled:bg-[#a9a5f7] text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="bg-[#6c63ff]/5 dark:bg-[#6c63ff]/10 border border-[#6c63ff]/30 dark:border-[#6c63ff]/50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-[#6c63ff] dark:text-[#6c63ff] mb-2">
                  Keamanan Akun
                </h3>
                <p className="text-[#6c63ff]/80 dark:text-[#6c63ff]/80 text-sm">
                  Pastikan akun Anda aman dengan menggunakan password yang kuat dan unik.
                </p>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Ubah Password
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Password Baru
                  </label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Masukkan password baru"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Konfirmasi Password Baru
                  </label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Konfirmasi password baru"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#6c63ff] focus:border-[#6c63ff] dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                >
                  <Key className="h-4 w-4" />
                  {loading ? 'Mengubah...' : 'Ubah Password'}
                </button>
              </form>

              {/* Danger Zone */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
                    Zona Berbahaya
                  </h3>
                  <p className="text-red-700 dark:text-red-300 text-sm mb-4">
                    Tindakan di bawah ini bersifat permanen dan tidak dapat dibatalkan.
                  </p>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={loading}
                    className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Hapus Akun
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
