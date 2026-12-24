"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { resolveActiveStudent, type ActiveStudent } from "@/lib/active-student";
import Link from "next/link";

export default function DataSiswaPage() {
  const [totalSoal, setTotalSoal] = useState<number | string>("...");
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<ActiveStudent | null>(null);
  const [studentLoaded, setStudentLoaded] = useState(false);

  useEffect(() => {
    async function fetchStats() {
      try {
        const { data, error } = await supabase.from("questions").select("id");
        if (error) setTotalSoal("Gagal");
        else if (data) setTotalSoal(data.length);
      } catch {
        setTotalSoal("Error");
      } finally {
        setLoading(false);
      }
    }
    async function fetchStudent() {
      try {
        setStudent(await resolveActiveStudent(supabase));
      } finally {
        setStudentLoaded(true);
      }
    }
    fetchStats();
    fetchStudent();
  }, []);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 mt-4">
      <h1 className="text-3xl font-bold">🌟 Profil Siswa</h1>

      <div className="flex items-center gap-6 p-6 bg-card border rounded-3xl shadow-sm">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center text-4xl font-bold">{student?.full_name?.charAt(0).toUpperCase() ?? "?"}</div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">{studentLoaded ? (student?.full_name ?? "Belum ada profil siswa") : "Memuat..."}</h2>
          {student && <p className="text-muted-foreground">Kelas {student.grade_level} SD - Kurikulum Merdeka</p>}
          {studentLoaded && !student && (
            <div className="mt-3 space-y-2">
              <p className="text-muted-foreground">Profil anak dibuat di halaman Latihan Interaktif, bagian &quot;1. Pilih profil anak&quot;.</p>
              <Link href="/analytics" className="inline-block rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground">Buat profil anak di Latihan Interaktif</Link>
            </div>
          )}
        </div>
      </div>

      {/* Batas waktu pakai per hari (hanya berlaku di aplikasi Android BANAFSHA). */}
      <BatasWaktuPakai />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-card border rounded-3xl shadow-sm text-center">
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">Total Soal Tersedia</h3>
          <p className="text-4xl font-bold text-primary">{loading ? "Memuat..." : totalSoal}</p>
          <p className="text-sm text-muted-foreground mt-2">Soal dari Bank Soal Cloud</p>
        </div>
        <div className="p-6 bg-card border rounded-3xl shadow-sm text-center">
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">Status Belajar</h3>
          <p className="text-2xl font-bold text-green-600 mt-2">{student ? "Aktif" : "-"}</p>
        </div>
      </div>
    </div>
  );
}

function BatasWaktuPakai() {
  const pilihan = [15, 30, 60, 120, 0];
  const [batas, setBatas] = useState<number | null>(null);
  const native = (typeof window !== "undefined" ? (window as unknown as { BanafshaNative?: { getBatas?: () => number; setBatas?: (m: number) => void } }).BanafshaNative : undefined);

  useEffect(() => {
    // Membaca nilai dari aplikasi Android setelah komponen dipasang.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBatas(native?.getBatas?.() ?? 30);
  }, [native]);

  if (!native?.setBatas) {
    return (
      <div className="rounded-3xl border bg-white p-5 text-sm text-muted-foreground">
        Batas waktu pakai hanya bisa diatur dari aplikasi BANAFSHA di Android.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-3xl border bg-white p-5">
      <p className="font-bold">⏱️ Batas waktu main per hari</p>
      <p className="text-sm text-muted-foreground">Setelah batas habis, layar penutup muncul. Jawaban benar memberi bonus 10 menit.</p>
      <div className="flex flex-wrap gap-2">
        {pilihan.map((m) => (
          <button
            key={m}
            onClick={() => { native.setBatas?.(m); setBatas(m); }}
            className={"rounded-2xl px-4 py-2 font-semibold " + (batas === m ? "bg-primary text-primary-foreground" : "border bg-white")}
          >
            {m === 0 ? "Tanpa batas" : m >= 60 ? `${m / 60} jam` : `${m} menit`}
          </button>
        ))}
      </div>
    </div>
  );
}
