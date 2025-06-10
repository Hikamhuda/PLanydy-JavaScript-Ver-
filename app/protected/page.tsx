import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProtectedPageClient from "@/components/protected-page-client";

export default async function ProtectedPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/auth/login");
  }

  // Fetch user's study plans
  const { data: rencanaStudi } = await supabase
    .from('rencana_studi')
    .select('*')
    .eq('user_id', data.user.id)
    .order('semester');

  // Fetch available courses
  const { data: mataKuliah } = await supabase
    .from('mata_kuliah')
    .select('*')
    .order('default_semester', { ascending: true });

  // Fetch user's enrolled courses
  const { data: ambilMatkul } = await supabase
    .from('ambil_matkul')
    .select(`
      *,
      mata_kuliah(*),
      rencana_studi(*)
    `)
    .eq('user_id', data.user.id);

  return (
    <ProtectedPageClient 
      user={data.user} 
      rencanaStudi={rencanaStudi || []} 
      mataKuliah={mataKuliah || []} 
      ambilMatkul={ambilMatkul || []} 
    />
  );
}
