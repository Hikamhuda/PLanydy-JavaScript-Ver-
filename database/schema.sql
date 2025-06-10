-- Enable Row Level Security
-- ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create table for mata_kuliah (courses)
CREATE TABLE mata_kuliah (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    kode_matkul VARCHAR(10) UNIQUE NOT NULL,
    nama_matkul VARCHAR(255) NOT NULL,
    jumlah_sks INTEGER NOT NULL CHECK (jumlah_sks > 0),
    jenis_matkul VARCHAR(20) NOT NULL CHECK (jenis_matkul IN ('wajib', 'pilihan')),
    default_semester INTEGER CHECK (default_semester >= 1 AND default_semester <= 14),
    prasyarat_matkul UUID[] DEFAULT '{}', -- Array of mata_kuliah IDs
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create table for rencana_studi (study plans)
CREATE TABLE rencana_studi (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    semester INTEGER NOT NULL CHECK (semester >= 1 AND semester <= 14),
    tahun_akademik VARCHAR(10) NOT NULL, -- e.g., "2024/2025"
    target_sks INTEGER DEFAULT 24,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, semester, tahun_akademik)
);

-- Create table for ambil_matkul (course enrollments/transactions)
CREATE TABLE ambil_matkul (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    mata_kuliah_id UUID REFERENCES mata_kuliah(id) ON DELETE CASCADE NOT NULL,
    rencana_studi_id UUID REFERENCES rencana_studi(id) ON DELETE CASCADE NOT NULL,
    nilai VARCHAR(2) CHECK (nilai IN ('A', 'AB', 'B', 'BC', 'C', 'D', 'E', NULL)),
    nilai_angka DECIMAL(3,2) CHECK (nilai_angka >= 0 AND nilai_angka <= 4),
    status VARCHAR(20) DEFAULT 'rencana' CHECK (status IN ('rencana', 'sedang_ambil', 'lulus', 'tidak_lulus')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, mata_kuliah_id, rencana_studi_id)
);

-- Create indexes for better performance
CREATE INDEX idx_mata_kuliah_kode ON mata_kuliah(kode_matkul);
CREATE INDEX idx_mata_kuliah_jenis ON mata_kuliah(jenis_matkul);
CREATE INDEX idx_rencana_studi_user ON rencana_studi(user_id);
CREATE INDEX idx_rencana_studi_semester ON rencana_studi(semester);
CREATE INDEX idx_ambil_matkul_user ON ambil_matkul(user_id);
CREATE INDEX idx_ambil_matkul_mata_kuliah ON ambil_matkul(mata_kuliah_id);

-- Enable Row Level Security
ALTER TABLE mata_kuliah ENABLE ROW LEVEL SECURITY;
ALTER TABLE rencana_studi ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambil_matkul ENABLE ROW LEVEL SECURITY;

-- RLS Policies for mata_kuliah (public read, admin write)
CREATE POLICY "mata_kuliah_select_policy" ON mata_kuliah
    FOR SELECT USING (true);

CREATE POLICY "mata_kuliah_insert_policy" ON mata_kuliah
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "mata_kuliah_update_policy" ON mata_kuliah
    FOR UPDATE USING (auth.role() = 'authenticated');

-- RLS Policies for rencana_studi (user-specific)
CREATE POLICY "rencana_studi_select_policy" ON rencana_studi
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "rencana_studi_insert_policy" ON rencana_studi
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "rencana_studi_update_policy" ON rencana_studi
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "rencana_studi_delete_policy" ON rencana_studi
    FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for ambil_matkul (user-specific)
CREATE POLICY "ambil_matkul_select_policy" ON ambil_matkul
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "ambil_matkul_insert_policy" ON ambil_matkul
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "ambil_matkul_update_policy" ON ambil_matkul
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "ambil_matkul_delete_policy" ON ambil_matkul
    FOR DELETE USING (auth.uid() = user_id);

-- Insert sample mata kuliah data
INSERT INTO mata_kuliah (kode_matkul, nama_matkul, jumlah_sks, jenis_matkul, default_semester, prasyarat_matkul) VALUES
('IF101', 'Pengantar Teknologi Informasi', 3, 'wajib', 1, '{}'),
('IF102', 'Algoritma dan Pemrograman', 4, 'wajib', 1, '{}'),
('IF103', 'Matematika Diskrit', 3, 'wajib', 1, '{}'),
('IF201', 'Struktur Data', 4, 'wajib', 2, ARRAY[(SELECT id FROM mata_kuliah WHERE kode_matkul = 'IF102')]),
('IF202', 'Basis Data', 3, 'wajib', 2, '{}'),
('IF301', 'Pemrograman Web', 3, 'wajib', 3, ARRAY[(SELECT id FROM mata_kuliah WHERE kode_matkul = 'IF201')]),
('IF401', 'Pemrograman Web Lanjut', 3, 'wajib', 5, ARRAY[(SELECT id FROM mata_kuliah WHERE kode_matkul = 'IF301')]),
('IF501', 'Kecerdasan Buatan', 3, 'pilihan', 6, ARRAY[(SELECT id FROM mata_kuliah WHERE kode_matkul = 'IF201')]),
('IF502', 'Keamanan Sistem', 3, 'pilihan', 6, ARRAY[(SELECT id FROM mata_kuliah WHERE kode_matkul = 'IF202')]);

-- Remove is_active column if it exists
ALTER TABLE rencana_studi DROP COLUMN IF EXISTS is_active;

-- Ensure nilai_angka column exists with proper type
ALTER TABLE ambil_matkul 
ADD COLUMN IF NOT EXISTS nilai_angka DECIMAL(3,2) CHECK (nilai_angka >= 0 AND nilai_angka <= 4);

-- Update existing records to calculate nilai_angka
UPDATE ambil_matkul 
SET nilai_angka = CASE nilai
    WHEN 'A' THEN 4.0
    WHEN 'B+' THEN 3.5
    WHEN 'B' THEN 3.0
    WHEN 'C+' THEN 2.5
    WHEN 'C' THEN 2.0
    WHEN 'D' THEN 1.0
    WHEN 'E' THEN 0.0
    ELSE NULL
END
WHERE nilai IS NOT NULL AND nilai_angka IS NULL;

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_mata_kuliah_updated_at BEFORE UPDATE ON mata_kuliah FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rencana_studi_updated_at BEFORE UPDATE ON rencana_studi FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambil_matkul_updated_at BEFORE UPDATE ON ambil_matkul FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update constraint untuk nilai mata kuliah
ALTER TABLE ambil_matkul DROP CONSTRAINT IF EXISTS ambil_matkul_nilai_check;
ALTER TABLE ambil_matkul ADD CONSTRAINT ambil_matkul_nilai_check 
CHECK (nilai IN ('A', 'AB', 'B', 'BC', 'C', 'D', 'E', NULL));

-- Create function to automatically update status based on nilai
CREATE OR REPLACE FUNCTION update_status_based_on_nilai()
RETURNS TRIGGER AS $$
BEGIN
    -- Update status based on nilai
    IF NEW.nilai IS NULL THEN
        NEW.status = 'rencana';
        NEW.nilai_angka = NULL;
    ELSE
        -- Calculate nilai_angka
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
        
        -- Set status based on nilai_angka
        IF NEW.nilai_angka >= 2.0 THEN
            NEW.status = 'lulus';
        ELSE
            NEW.status = 'tidak_lulus';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for automatic status update
CREATE TRIGGER trigger_update_status_based_on_nilai
    BEFORE UPDATE OF nilai ON ambil_matkul
    FOR EACH ROW
    EXECUTE FUNCTION update_status_based_on_nilai();

-- Also apply to INSERT
CREATE TRIGGER trigger_insert_status_based_on_nilai
    BEFORE INSERT ON ambil_matkul
    FOR EACH ROW
    EXECUTE FUNCTION update_status_based_on_nilai();
