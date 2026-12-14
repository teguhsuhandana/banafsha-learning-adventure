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
  const [studentName, setStudentName] = useState("Banafsha");
  const [subject, setSubject] = useState("Matematika");
  const [questionCount, setQuestionCount] = useState("10");
  const [level, setLevel] = useState("inti");
  const [mode, setMode] = useState("pintar");
  const [loading, setLoading] = useState(false);
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    async function loadNames() {
      let local: string[] = [];
      try {
        local = JSON.parse(localStorage.getItem("banafsha-names") || "[]");
      } catch {
        local = [];
      }
      const { data } = await supabase
        .from("quiz_attempts")
        .select("student_name")
        .order("created_at", { ascending: false })
        .limit(500);
      const fromDb = (data || []).map((r: { student_name: string | null }) => (r.student_name || "").trim());
      setNames([...new Set([...local, ...fromDb].filter((n) => n && n !== "Siswa"))].slice(0, 12));
    }
    loadNames();
  }, []);

  function handleStart() {
    const cleanName = studentName.trim();
    if (!cleanName || cleanName.length > 100) return;
    setLoading(true);
    try {
      const saved: string[] = JSON.parse(localStorage.getItem("banafsha-names") || "[]");
      localStorage.setItem("banafsha-names", JSON.stringify([cleanName, ...saved.filter((n) => n !== cleanName)].slice(0, 20)));
      localStorage.setItem("banafsha-active-student", cleanName);
    } catch {
      // Penyimpanan browser bersifat opsional.
    }
    const params = new URLSearchParams({ subject, count: questionCount, student: cleanName, level, mode });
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
            <h2 id="nama-siswa" className="text-lg font-black text-slate-900">1. Siapa namamu?</h2>
            <p className="text-sm text-slate-500">Pilih nama atau tulis namamu sendiri.</p>
          </div>
        </div>
        <input
          id="nama"
          type="text"
          maxLength={100}
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Tulis namamu di sini"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-base font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
        />
        {names.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold text-slate-500">Nama yang pernah digunakan:</p>
            <div className="flex flex-wrap gap-2">
              {names.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStudentName(n)}
                  className={"rounded-full border px-4 py-2 text-sm font-bold transition " + (studentName === n ? "border-indigo-600 bg-indigo-600 text-white shadow-md" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50")}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}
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
          disabled={loading || !studentName.trim()}
          className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-7 py-4 text-lg font-black text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Menyiapkan latihan..." : "Mulai latihan"}
          {!loading && <WandSparkles className="size-5" />}
        </button>
      </section>
    </main>
  );
}
