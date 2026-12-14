"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Check, ClipboardList, UserRound, WandSparkles } from "lucide-react";
import { SubjectIcon } from "@/components/kid/subject-icon";

const SUBJECTS = [
  { value: "Matematika", label: "Matematika", detail: "Angka, pola, dan logika", color: "var(--kid-blue)" },
  { value: "Bahasa Indonesia", label: "Bahasa Indonesia", detail: "Membaca dan bercerita", color: "var(--kid-pink)" },
  { value: "English", label: "Bahasa Inggris", detail: "Words and conversations", color: "var(--kid-yellow)" },
  { value: "IPAS", label: "IPAS", detail: "Sains dan lingkungan", color: "var(--kid-green)" },
  { value: "Pendidikan Pancasila", label: "Pendidikan Pancasila", detail: "Nilai dan kebersamaan", color: "var(--kid-orange)" },
  { value: "Seni & Budaya", label: "Seni & Budaya", detail: "Kreativitas dan karya", color: "var(--kid-purple)" },
];

const COUNTS = [
  { value: "5", label: "5 soal", hint: "Pemanasan" },
  { value: "10", label: "10 soal", hint: "Latihan santai" },
  { value: "20", label: "20 soal", hint: "Tantangan seru" },
  { value: "50", label: "50 soal", hint: "Petualangan panjang" },
];

export default function LatihanSetup() {
  const router = useRouter();
  type StudentProfile = { id: string; full_name: string; grade_level: number };
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentGrade, setNewStudentGrade] = useState("2");
  const [profileError, setProfileError] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [subject, setSubject] = useState("Matematika");
  const [questionCount, setQuestionCount] = useState("10");
  const [level, setLevel] = useState("inti");
  const [mode, setMode] = useState("pintar");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadStudents() {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        setProfileError("Sesi akun tidak ditemukan. Silakan masuk kembali.");
        setProfileLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("students")
        .select("id, full_name, grade_level")
        .order("created_at", { ascending: true });
      if (error) {
        setProfileError("Profil anak gagal dimuat: " + error.message);
        setProfileLoading(false);
        return;
      }
      const profiles = (data || []) as StudentProfile[];
      setStudents(profiles);
      let savedId = "";
      try {
        savedId = localStorage.getItem("banafsha-active-student-id") || "";
      } catch {
        // Penyimpanan browser bersifat opsional.
      }
      setSelectedStudentId(profiles.some((profile) => profile.id === savedId) ? savedId : profiles[0]?.id || "");
      setProfileLoading(false);
    }
    void loadStudents();
  }, []);

  async function handleAddStudent() {
    const cleanName = newStudentName.trim();
    if (!cleanName || cleanName.length > 100) return;
    if (students.some((profile) => profile.full_name.toLocaleLowerCase() === cleanName.toLocaleLowerCase())) {
      setProfileError("Nama anak tersebut sudah ada. Silakan pilih profil yang tersedia.");
      return;
    }
    setProfileLoading(true);
    setProfileError("");
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      setProfileError("Sesi akun tidak ditemukan. Silakan masuk kembali.");
      setProfileLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("students")
      .insert({ parent_id: authData.user.id, full_name: cleanName, grade_level: Number(newStudentGrade) })
      .select("id, full_name, grade_level")
      .single();
    if (error || !data) {
      setProfileError(error?.code === "23505" ? "Nama anak tersebut sudah terdaftar." : "Profil anak gagal dibuat: " + (error?.message || "Kesalahan tidak diketahui."));
      setProfileLoading(false);
      return;
    }
    const profile = data as StudentProfile;
    setStudents((current) => [...current, profile]);
    setSelectedStudentId(profile.id);
    setNewStudentName("");
    try {
      localStorage.setItem("banafsha-active-student-id", profile.id);
    } catch {
      // Penyimpanan browser bersifat opsional.
    }
    setProfileLoading(false);
  }

  function handleStart() {
    const selectedProfile = students.find((profile) => profile.id === selectedStudentId);
    if (!selectedProfile) {
      setProfileError("Pilih atau tambahkan profil anak terlebih dahulu.");
      return;
    }
    setLoading(true);
    try {
      localStorage.setItem("banafsha-active-student-id", selectedProfile.id);
      localStorage.setItem("banafsha-active-student", selectedProfile.full_name);
    } catch {
      // Penyimpanan browser bersifat opsional.
    }
    const params = new URLSearchParams({ subject, count: questionCount, student: selectedProfile.full_name, studentId: selectedProfile.id, level, mode });
    router.push("/analytics/quiz?" + params.toString());
  }

  return (
    <main className="mx-auto mt-3 w-full max-w-6xl space-y-6 px-4 pb-12 sm:px-7">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-950 via-indigo-900 to-sky-800 p-5 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-fuchsia-400/15 blur-3xl" />
        <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row">
          <div className="grid size-28 shrink-0 place-items-center rounded-[1.75rem] border border-white/20 bg-white/10 p-2 shadow-inner backdrop-blur sm:size-32">
            <Image src="/banafsha-owl.webp" alt="Olli, teman belajar BANAFSHA" width={112} height={112} priority className="h-full w-full object-contain drop-shadow-xl" />
          </div>
          <div className="text-center sm:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-extrabold uppercase tracking-[.18em] text-sky-100">
              <WandSparkles className="size-4" /> Ruang belajar interaktif
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Latihan Interaktif</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base">
              Tentukan pelajaran dan tantanganmu. Belajar dengan tenang, tanpa timer dan tanpa nyawa.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-white/80 bg-white/95 p-5 shadow-lg shadow-indigo-950/5 sm:p-7" aria-labelledby="nama-siswa">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><UserRound className="size-5" /></span>
          <div>
            <h2 id="nama-siswa" className="text-lg font-black text-slate-900">1. Pilih profil anak</h2>
            <p className="text-sm text-slate-500">Setiap anak memiliki riwayat dan perkembangan belajar sendiri.</p>
          </div>
        </div>
        {profileLoading ? (
          <p className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-800">Memuat profil anak...</p>
        ) : students.length > 0 ? (
          <select
            id="profil-anak"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-base font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            {students.map((profile) => (
              <option key={profile.id} value={profile.id}>{profile.full_name} · Kelas {profile.grade_level} SD</option>
            ))}
          </select>
        ) : (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Belum ada profil anak. Tambahkan profil terlebih dahulu untuk mulai belajar.</p>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <select
            aria-label="Kelas anak"
            value={newStudentGrade}
            onChange={(e) => setNewStudentGrade(e.target.value)}
            className="rounded-2xl border-2 border-slate-200 bg-white p-3 text-base font-semibold text-slate-900 outline-none focus:border-indigo-500"
          >
            {[2, 3, 4, 5, 6].map((grade) => <option key={grade} value={String(grade)}>Kelas {grade} SD</option>)}
          </select>
          <input
            id="nama-anak-baru"
            type="text"
            maxLength={100}
            value={newStudentName}
            onChange={(e) => setNewStudentName(e.target.value)}
            placeholder="Nama anak untuk profil baru"
            className="min-w-0 flex-1 rounded-2xl border-2 border-slate-200 bg-white p-3 text-base font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={() => void handleAddStudent()}
            disabled={profileLoading || !newStudentName.trim()}
            className="rounded-2xl bg-indigo-100 px-5 py-3 font-bold text-indigo-800 transition hover:bg-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Tambah profil anak
          </button>
        </div>
        {profileError && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{profileError}</p>}
      </section>

      <section className="rounded-[1.75rem] border border-white/80 bg-white/95 p-5 shadow-lg shadow-indigo-950/5 sm:p-7" aria-labelledby="pilih-pelajaran">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600">Pilih petualangan</p>
            <h2 id="pilih-pelajaran" className="mt-1 text-2xl font-black text-slate-900">2. Mau belajar apa hari ini?</h2>
            <p className="mt-1 text-sm text-slate-500">Pilih gambar pelajaran untuk melihat pilihan latihan.</p>
          </div>
          <span className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800">{SUBJECTS.length} mata pelajaran</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SUBJECTS.map((s) => {
            const active = subject === s.value;
            return (
              <button
                key={s.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSubject(s.value)}
                className={"group relative flex min-h-40 flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl border-2 p-3 text-center transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 " + (active ? "border-indigo-600 bg-indigo-50 shadow-md shadow-indigo-950/10" : "border-slate-200 bg-white hover:border-indigo-200")}
              >
                <span className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: s.color }} />
                {active && <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-indigo-600 text-white shadow"><Check className="size-4" strokeWidth={3} /></span>}
                <SubjectIcon subject={s.value} size={82} className="rounded-2xl transition duration-200 group-hover:scale-105" />
                <span className="text-sm font-black leading-tight text-slate-900">{s.label}</span>
                <span className="text-[11px] leading-4 text-slate-500">{s.detail}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-white/80 bg-white/95 p-5 shadow-lg shadow-indigo-950/5 sm:p-7" aria-labelledby="pilih-jumlah">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber-700"><ClipboardList className="size-5" /></span>
          <div>
            <h2 id="pilih-jumlah" className="text-lg font-black text-slate-900">3. Berapa soal?</h2>
            <p className="text-sm text-slate-500">Kamu boleh mulai dari jumlah yang nyaman.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COUNTS.map((c) => {
            const active = questionCount === c.value;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={active}
                onClick={() => setQuestionCount(c.value)}
                className={"rounded-2xl border-2 p-4 text-center transition hover:-translate-y-0.5 " + (active ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-200 hover:bg-indigo-50")}
              >
                <span className="block text-xl font-black">{c.label}</span>
                <span className={"text-xs font-semibold " + (active ? "text-indigo-100" : "text-slate-500")}>{c.hint}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-white/80 bg-white/95 p-5 shadow-lg shadow-indigo-950/5 sm:p-7" aria-labelledby="pilih-tingkat">
        <h2 id="pilih-tingkat" className="mb-2 text-lg font-black text-slate-900">4. Pilih jalur belajar</h2>
        <p className="mb-4 text-sm text-slate-500">Materi inti menjadi jalur awal. Pengayaan adalah tantangan tambahan ketika fondasi sudah cukup kuat.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { v: "inti", t: "Materi inti kelas 2", h: "Fokus pada fondasi dan materi sesuai tingkat." },
            { v: "pengayaan", t: "Pengayaan menuju kelas 3", h: "Materi jembatan dan tantangan bertahap." },
            { v: "semua", t: "Gabungan semua jalur", h: "Latihan campuran dari inti dan pengayaan." },
          ].map((o) => (
            <button
              key={o.v}
              type="button"
              aria-pressed={level === o.v}
              onClick={() => setLevel(o.v)}
              className={"rounded-2xl border-2 p-4 text-left transition " + (level === o.v ? "border-indigo-600 bg-indigo-50" : "border-slate-200 bg-white hover:border-indigo-200")}
            >
              <span className="block text-base font-black text-slate-900">{o.t}</span>
              <span className="mt-1 block text-sm text-slate-500">{o.h}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-white/80 bg-white/95 p-5 shadow-lg shadow-indigo-950/5 sm:p-7" aria-labelledby="pilih-cara">
        <h2 id="pilih-cara" className="mb-4 text-lg font-black text-slate-900">{subject === "Matematika" ? "5" : "4"}. Cara latihan</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { v: "pintar", t: "Latihan Pintar", h: "Menguatkan materi yang masih perlu latihan dan mengulang soal yang pernah salah" },
            { v: "biasa", t: "Latihan Acak", h: "Mencoba variasi soal dari materi yang dipilih" },
          ].map((o) => (
            <button
              key={o.v}
              type="button"
              aria-pressed={mode === o.v}
              onClick={() => setMode(o.v)}
              className={"rounded-2xl border-2 p-4 text-left transition " + (mode === o.v ? "border-indigo-600 bg-indigo-50" : "border-slate-200 bg-white hover:border-indigo-200")}
            >
              <span className="block font-black text-slate-900">{o.t}</span>
              <span className="mt-1 block text-sm leading-5 text-slate-500">{o.h}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-[1.75rem] border border-sky-100 bg-gradient-to-r from-sky-50 to-indigo-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="font-black text-slate-900">Belajar dengan nyaman</p>
          <p className="mt-1 text-sm leading-5 text-slate-600">Setelah setiap jawaban, kamu akan melihat hasil dan penjelasannya. Tidak ada timer atau nyawa.</p>
        </div>
        <button
          type="button"
          onClick={handleStart}
          disabled={loading || profileLoading || !selectedStudentId}
          className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-7 py-4 text-lg font-black text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Menyiapkan latihan..." : "Mulai latihan"}
          {!loading && <WandSparkles className="size-5" />}
        </button>
      </section>
    </main>
  );
}
