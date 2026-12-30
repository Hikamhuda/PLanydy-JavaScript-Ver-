-- Planydy Database Schema (PostgreSQL / Supabase)
-- Includes: mata_kuliah, rencana_studi, ambil_matkul, notes, indexes, RLS policies, triggers, and initial seed data.

-- Create table for mata_kuliah (courses)
CREATE TABLE IF NOT EXISTS public.mata_kuliah (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    kode_matkul TEXT UNIQUE NOT NULL,
    nama_matkul TEXT NOT NULL,
    jumlah_sks INTEGER NOT NULL CHECK (jumlah_sks > 0),
    jenis_matkul TEXT NOT NULL CHECK (jenis_matkul IN ('wajib', 'pilihan')),
    default_semester INTEGER CHECK (default_semester >= 1 AND default_semester <= 14),
    prasyarat_matkul UUID[] DEFAULT '{}' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create table for rencana_studi (study plans)
CREATE TABLE IF NOT EXISTS public.rencana_studi (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    semester INTEGER NOT NULL CHECK (semester >= 1 AND semester <= 14),
    tahun_akademik TEXT NOT NULL,
    target_sks INTEGER DEFAULT 24 NOT NULL CHECK (target_sks > 0 AND target_sks <= 30),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, semester, tahun_akademik)
);

-- Create table for ambil_matkul (course enrollments/transactions)
CREATE TABLE IF NOT EXISTS public.ambil_matkul (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    mata_kuliah_id UUID REFERENCES public.mata_kuliah(id) ON DELETE CASCADE NOT NULL,
    rencana_studi_id UUID REFERENCES public.rencana_studi(id) ON DELETE CASCADE NOT NULL,
    nilai TEXT CHECK (nilai IS NULL OR nilai IN ('A', 'AB', 'B', 'BC', 'C', 'D', 'E')),
    nilai_angka NUMERIC(3,2) CHECK (nilai_angka >= 0 AND nilai_angka <= 4),
    status TEXT DEFAULT 'rencana' NOT NULL CHECK (status IN ('rencana', 'sedang_ambil', 'lulus', 'tidak_lulus')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, mata_kuliah_id, rencana_studi_id)
);

-- Create table for notes (student notes)
CREATE TABLE IF NOT EXISTS public.notes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for better performance and foreign keys
CREATE INDEX IF NOT EXISTS idx_mata_kuliah_jenis ON public.mata_kuliah(jenis_matkul);
CREATE INDEX IF NOT EXISTS idx_mata_kuliah_default_semester ON public.mata_kuliah(default_semester);
CREATE INDEX IF NOT EXISTS idx_rencana_studi_user ON public.rencana_studi(user_id);
CREATE INDEX IF NOT EXISTS idx_rencana_studi_semester ON public.rencana_studi(semester);
CREATE INDEX IF NOT EXISTS idx_ambil_matkul_user ON public.ambil_matkul(user_id);
CREATE INDEX IF NOT EXISTS idx_ambil_matkul_mata_kuliah ON public.ambil_matkul(mata_kuliah_id);
CREATE INDEX IF NOT EXISTS idx_ambil_matkul_rencana_studi ON public.ambil_matkul(rencana_studi_id);
CREATE INDEX IF NOT EXISTS idx_notes_user_updated_at ON public.notes(user_id, updated_at DESC);

-- Enable Row Level Security
ALTER TABLE public.mata_kuliah ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rencana_studi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ambil_matkul ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for mata_kuliah (shared course catalog: public read, authenticated write)
CREATE POLICY "mata_kuliah_select_policy" ON public.mata_kuliah
    FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "mata_kuliah_insert_policy" ON public.mata_kuliah
    FOR INSERT
    TO authenticated
    WITH CHECK ((select auth.uid()) IS NOT NULL);

CREATE POLICY "mata_kuliah_update_policy" ON public.mata_kuliah
    FOR UPDATE
    TO authenticated
    USING ((select auth.uid()) IS NOT NULL)
    WITH CHECK ((select auth.uid()) IS NOT NULL);

CREATE POLICY "mata_kuliah_delete_policy" ON public.mata_kuliah
    FOR DELETE
    TO authenticated
    USING ((select auth.uid()) IS NOT NULL);

-- RLS Policies for rencana_studi (user-specific)
CREATE POLICY "rencana_studi_select_policy" ON public.rencana_studi
    FOR SELECT
    TO authenticated
    USING ((select auth.uid()) = user_id);

CREATE POLICY "rencana_studi_insert_policy" ON public.rencana_studi
    FOR INSERT
    TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "rencana_studi_update_policy" ON public.rencana_studi
    FOR UPDATE
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "rencana_studi_delete_policy" ON public.rencana_studi
    FOR DELETE
    TO authenticated
    USING ((select auth.uid()) = user_id);

-- RLS Policies for ambil_matkul (user-specific)
CREATE POLICY "ambil_matkul_select_policy" ON public.ambil_matkul
    FOR SELECT
    TO authenticated
    USING ((select auth.uid()) = user_id);

CREATE POLICY "ambil_matkul_insert_policy" ON public.ambil_matkul
    FOR INSERT
    TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "ambil_matkul_update_policy" ON public.ambil_matkul
    FOR UPDATE
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "ambil_matkul_delete_policy" ON public.ambil_matkul
    FOR DELETE
    TO authenticated
    USING ((select auth.uid()) = user_id);

-- RLS Policies for notes (user-specific)
CREATE POLICY "notes_select_policy" ON public.notes
    FOR SELECT
    TO authenticated
    USING ((select auth.uid()) = user_id);

CREATE POLICY "notes_insert_policy" ON public.notes
    FOR INSERT
    TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "notes_update_policy" ON public.notes
    FOR UPDATE
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "notes_delete_policy" ON public.notes
    FOR DELETE
    TO authenticated
    USING ((select auth.uid()) = user_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$;

-- Triggers for updated_at
CREATE TRIGGER update_mata_kuliah_updated_at
    BEFORE UPDATE ON public.mata_kuliah
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rencana_studi_updated_at
    BEFORE UPDATE ON public.rencana_studi
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ambil_matkul_updated_at
    BEFORE UPDATE ON public.ambil_matkul
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON public.notes
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to automatically update nilai_angka and status based on nilai
CREATE OR REPLACE FUNCTION public.update_status_based_on_nilai()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF NEW.nilai IS NULL THEN
        NEW.status = 'rencana';
        NEW.nilai_angka = NULL;
    ELSE
        NEW.nilai_angka = CASE NEW.nilai
            WHEN 'A' THEN 4.0
            WHEN 'AB' THEN 3.5
            WHEN 'B' THEN 3.0
            WHEN 'BC' THEN 2.5
            WHEN 'C' THEN 2.0
            WHEN 'D' THEN 1.0
            WHEN 'E' THEN 0.0
            ELSE NULL
        END;

        IF NEW.nilai_angka >= 2.0 THEN
            NEW.status = 'lulus';
        ELSE
            NEW.status = 'tidak_lulus';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- Triggers for automatic status update on ambil_matkul
CREATE TRIGGER trigger_update_status_based_on_nilai
    BEFORE UPDATE OF nilai ON public.ambil_matkul
    FOR EACH ROW
    EXECUTE FUNCTION public.update_status_based_on_nilai();

CREATE TRIGGER trigger_insert_status_based_on_nilai
    BEFORE INSERT ON public.ambil_matkul
    FOR EACH ROW
    EXECUTE FUNCTION public.update_status_based_on_nilai();

-- Insert sample mata_kuliah data (ordered by prerequisite dependency)
INSERT INTO public.mata_kuliah (kode_matkul, nama_matkul, jumlah_sks, jenis_matkul, default_semester, prasyarat_matkul) VALUES
('IF101', 'Pengantar Teknologi Informasi', 3, 'wajib', 1, '{}'),
('IF102', 'Algoritma dan Pemrograman', 4, 'wajib', 1, '{}'),
('IF103', 'Matematika Diskrit', 3, 'wajib', 1, '{}'),
('IF202', 'Basis Data', 3, 'wajib', 2, '{}')
ON CONFLICT (kode_matkul) DO NOTHING;

INSERT INTO public.mata_kuliah (kode_matkul, nama_matkul, jumlah_sks, jenis_matkul, default_semester, prasyarat_matkul)
SELECT 'IF201', 'Struktur Data', 4, 'wajib', 2, ARRAY[id]
FROM public.mata_kuliah WHERE kode_matkul = 'IF102'
ON CONFLICT (kode_matkul) DO NOTHING;

INSERT INTO public.mata_kuliah (kode_matkul, nama_matkul, jumlah_sks, jenis_matkul, default_semester, prasyarat_matkul)
SELECT 'IF502', 'Keamanan Sistem', 3, 'pilihan', 6, ARRAY[id]
FROM public.mata_kuliah WHERE kode_matkul = 'IF202'
ON CONFLICT (kode_matkul) DO NOTHING;

INSERT INTO public.mata_kuliah (kode_matkul, nama_matkul, jumlah_sks, jenis_matkul, default_semester, prasyarat_matkul)
SELECT 'IF301', 'Pemrograman Web', 3, 'wajib', 3, ARRAY[id]
FROM public.mata_kuliah WHERE kode_matkul = 'IF201'
ON CONFLICT (kode_matkul) DO NOTHING;

INSERT INTO public.mata_kuliah (kode_matkul, nama_matkul, jumlah_sks, jenis_matkul, default_semester, prasyarat_matkul)
SELECT 'IF501', 'Kecerdasan Buatan', 3, 'pilihan', 6, ARRAY[id]
FROM public.mata_kuliah WHERE kode_matkul = 'IF201'
ON CONFLICT (kode_matkul) DO NOTHING;

INSERT INTO public.mata_kuliah (kode_matkul, nama_matkul, jumlah_sks, jenis_matkul, default_semester, prasyarat_matkul)
SELECT 'IF401', 'Pemrograman Web Lanjut', 3, 'wajib', 5, ARRAY[id]
FROM public.mata_kuliah WHERE kode_matkul = 'IF301'
ON CONFLICT (kode_matkul) DO NOTHING;
