"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { resolveActiveStudent, type ActiveStudent } from "@/lib/active-student";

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
    <div className="mx-auto mt-2 w-full min-w-0 max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold">🌟 Profil Siswa</h1>

      <div className="flex min-w-0 flex-col items-center gap-4 rounded-3xl border bg-card p-4 text-center shadow-sm sm:flex-row sm:gap-6 sm:p-6 sm:text-left">
        <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary/10 text-3xl font-bold text-primary sm:size-24 sm:text-4xl">{student?.full_name?.charAt(0).toUpperCase() ?? "?"}</div>
        <div>
          <h2 className="break-words text-xl font-bold text-foreground sm:text-2xl">{studentLoaded ? (student?.full_name ?? "Belum ada profil siswa") : "Memuat..."}</h2>
          {student && <p className="text-muted-foreground">Kelas {student.grade_level} SD - Kurikulum Merdeka</p>}
        </div>
      </div>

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
