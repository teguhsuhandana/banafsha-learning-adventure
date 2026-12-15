"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { resolveActiveStudent } from "@/lib/active-student";
import { BookOpenCheck, ExternalLink, GraduationCap, ShieldAlert, Sparkles } from "lucide-react";

type Outcome = {
  id: string; framework_id: string; subject: string; phase: string; grade_min: number; grade_max: number;
  element: string; outcome_title: string; outcome_summary: string; source_page: string | null;
  source_url: string | null; is_official: boolean;
};
type Material = {
  id: string; subject: string; title: string; original_filename: string; extraction_status: string;
  grade_min: number | null; grade_max: number | null; material_role: string; source_authority: string | null;
  source_is_official: boolean; alignment_status: string; extraction_notes: string[] | null;
};
type Alignment = { id: string; material_id: string; outcome_id: string; alignment_type: string; coverage_status: string; rationale: string; source_section: string; confidence: number | null };
type OutcomeProgress = { answered: number; correct: number };
type ReferenceBook = { id: string; subject: string; grade_min: number; grade_max: number; title: string; publisher: string; isbn: string | null; edition: string | null; document_type: string; source_url: string; notes: string };

const SUBJECTS = ["Matematika", "Bahasa Indonesia", "Pendidikan Pancasila", "IPAS", "English", "Seni & Budaya"];
const phaseForGrade = (grade: number) => grade <= 2 ? "A" : grade <= 4 ? "B" : "C";
const phaseLabel = (grade: number) => grade <= 2 ? "Fase A" : grade <= 4 ? "Fase B" : "Fase C";
const roleLabel: Record<string, string> = { school_core: "Materi inti sekolah", school_support: "Penguatan sekolah", enrichment: "Pengayaan", teacher_reference: "Referensi pendidik" };
const statusLabel: Record<string, string> = { approved: "Disetujui", needs_review: "Perlu diperiksa", rejected: "Ditolak" };

export default function CurriculumPage() {
  const [grade, setGrade] = useState(2);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [alignments, setAlignments] = useState<Alignment[]>([]);
  const [progressByOutcome, setProgressByOutcome] = useState<Record<string, OutcomeProgress>>({});
  const [studentName, setStudentName] = useState("");
  const [referenceBooks, setReferenceBooks] = useState<ReferenceBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [o, m, a, b] = await Promise.all([
        supabase.from("curriculum_outcomes").select("*").order("subject").order("phase"),
        supabase.from("material_sources").select("id,subject,title,original_filename,extraction_status,grade_min,grade_max,material_role,source_authority,source_is_official,alignment_status,extraction_notes").order("created_at", { ascending: false }).limit(100),
        supabase.from("material_curriculum_alignments").select("*").order("created_at"),
        supabase.from("curriculum_reference_books").select("*").order("subject"),
      ]);
      if (!active) return;
      if (o.error || m.error || a.error || b.error) setError((o.error || m.error || a.error || b.error)?.message || "Data kurikulum belum dapat dimuat.");
      setOutcomes((o.data || []) as Outcome[]);
      setMaterials((m.data || []) as Material[]);
      setAlignments((a.data || []) as Alignment[]);
      setReferenceBooks((b.data || []) as ReferenceBook[]);

      const profile = await resolveActiveStudent(supabase);
      if (profile && active) {
        setStudentName(profile.full_name);
        setGrade(Number(profile.grade_level || 2));
        const { data: resultRows } = await supabase.from("question_results")
          .select("question_id,is_correct,created_at")
          .eq("student_id", profile.id)
          .order("created_at", { ascending: false })
          .limit(10000);
        const latestByQuestion = new Map<string, boolean>();
        (resultRows || []).forEach((row: any) => {
          if (row.question_id && !latestByQuestion.has(String(row.question_id))) latestByQuestion.set(String(row.question_id), Boolean(row.is_correct));
        });
        const questionIds = [...latestByQuestion.keys()];
        const progress: Record<string, OutcomeProgress> = {};
        for (let offset = 0; offset < questionIds.length; offset += 500) {
          const batch = questionIds.slice(offset, offset + 500);
          const { data: questionRows } = await supabase.from("questions").select("id,curriculum_outcome_id").in("id", batch);
          (questionRows || []).forEach((question: any) => {
            if (!question.curriculum_outcome_id) return;
            const item = progress[question.curriculum_outcome_id] || { answered: 0, correct: 0 };
            item.answered += 1;
            if (latestByQuestion.get(String(question.id))) item.correct += 1;
            progress[question.curriculum_outcome_id] = item;
          });
        }
        if (active) setProgressByOutcome(progress);
      }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  const phase = phaseForGrade(grade);
  const visibleOutcomes = useMemo(() => outcomes.filter((item) => item.grade_min <= grade && item.grade_max >= grade), [outcomes, grade]);
  const approved = materials.filter((item) => item.extraction_status === "approved").length;
  const pending = materials.filter((item) => item.extraction_status === "needs_review").length;
  const mappedMaterialIds = new Set(alignments.map((item) => item.material_id));
  const unmapped = materials.filter((item) => item.extraction_status === "approved" && !mappedMaterialIds.has(item.id)).length;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-7">
      <header className="rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-sky-900 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-center gap-3 text-sky-200"><GraduationCap size={24} /><span className="text-xs font-bold uppercase tracking-[.18em]">Pusat Kendali Kurikulum</span></div>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Peta Kurikulum & Progres Belajar</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-indigo-100">Kurikulum sekolah menjadi jalur utama. Materi penguatan dan pengayaan ditempatkan sebagai pendukung, lalu ditautkan ke kompetensi dan bukti belajar—bukan berjalan sebagai kumpulan topik yang terpisah.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/generator" className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-950">Buka Perpustakaan Materi</Link>
          <a href="https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-sm font-semibold text-white">Dokumen CP resmi <ExternalLink size={14} /></a>
        </div>
      </header>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4"><p className="text-sm text-muted-foreground">Materi disetujui</p><p className="mt-1 text-3xl font-black">{loading ? "…" : approved}</p></div>
        <div className="rounded-2xl border bg-card p-4"><p className="text-sm text-muted-foreground">Menunggu pemeriksaan</p><p className="mt-1 text-3xl font-black">{loading ? "…" : pending}</p></div>
        <div className="rounded-2xl border bg-card p-4"><p className="text-sm text-muted-foreground">Materi approved belum dipetakan</p><p className="mt-1 text-3xl font-black">{loading ? "…" : unmapped}</p></div>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-xl font-extrabold">Jalur kurikulum berdasarkan kelas</h2><p className="mt-1 text-sm text-muted-foreground">Pilih kelas untuk melihat fase dan kompetensi yang relevan.</p></div>
          <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} className="rounded-xl border bg-background px-4 py-3 font-bold">
            {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>Kelas {n}</option>)}
          </select>
        </div>
        <div className="mt-4 rounded-2xl bg-sky-50 p-4 text-sky-950">
          <p className="text-lg font-black">{phaseLabel(grade)} · Kelas {grade}</p>
          <p className="mt-1 text-sm leading-6">Fase {phase} mencakup kelas {phase === "A" ? "I–II" : phase === "B" ? "III–IV" : "V–VI"} SD/MI. CP adalah capaian akhir fase, bukan daftar bab mingguan. Urutan bab sekolah tetap perlu mengikuti ATP dan buku yang dipakai sekolah.</p>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {SUBJECTS.map((subject) => {
            const rows = visibleOutcomes.filter((item) => item.subject === subject);
            return <article key={subject} className="rounded-2xl border p-4">
              <h3 className="font-extrabold">{subject}</h3>
              {rows.length ? rows.map((item) => <div key={item.id} className="mt-3 border-t pt-3">
                <div className="flex flex-wrap items-center gap-2"><span className="font-semibold text-sm">{item.outcome_title}</span><span className={"rounded-full px-2 py-1 text-[10px] font-bold " + (item.is_official ? "bg-emerald-100 text-emerald-800" : "bg-violet-100 text-violet-800")}>{item.is_official ? "Acuan resmi" : "Rancangan BANAFSHA"}</span></div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.outcome_summary}</p>
                {item.source_page && <p className="mt-1 text-xs text-muted-foreground">Rujukan bagian: {item.source_page}</p>}
                <div className="mt-3 rounded-xl bg-muted/60 p-3 text-xs">
                  <p className="font-bold">Bukti latihan {studentName ? "· " + studentName : "siswa aktif"}</p>
                  {progressByOutcome[item.id] ? <p className="mt-1">{progressByOutcome[item.id].answered} soal berbeda · {progressByOutcome[item.id].correct} benar · {Math.round((progressByOutcome[item.id].correct / Math.max(1, progressByOutcome[item.id].answered)) * 100)}% ketepatan.</p> : <p className="mt-1 text-muted-foreground">Belum ada bukti latihan yang tertaut pada kompetensi ini.</p>}
                  {progressByOutcome[item.id] && progressByOutcome[item.id].answered < 5 ? <p className="mt-1 text-amber-700">Bukti masih sedikit; belum cukup untuk menyimpulkan penguasaan.</p> : progressByOutcome[item.id] && <p className="mt-1 text-muted-foreground">Ini indikator latihan, bukan keputusan mastery tunggal. Evaluasi juga variasi soal dan penerapan mandiri.</p>}
                </div>
                {item.source_url && <a href={item.source_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">Sumber / dokumen <ExternalLink size={12} /></a>}
              </div>) : <p className="mt-2 text-sm text-muted-foreground">{subject === "English" && grade <= 2 ? "CP Bahasa Inggris nasional dimulai Fase B (kelas III). Untuk kelas ini, materi English hanya jalur pengayaan/opsional dan tidak menggantikan literasi Bahasa Indonesia." : subject === "IPAS" && grade <= 2 ? "IPAS pada CP SD/MI mulai Fase B. Materi sains awal di kelas ini perlu diperlakukan sebagai pengayaan atau integrasi tematik, bukan diklaim sebagai CP IPAS Fase A." : "Pemetaan capaian untuk kelas ini belum tersedia pada basis data."}</p>}
            </article>;
          })}
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2"><BookOpenCheck size={21} /><h2 className="text-xl font-extrabold">Rujukan buku dan program resmi yang ditemukan</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Daftar rujukan resmi SIBI/Pusat Perbukuan dan bahan ajar program LIA untuk kelas yang dipilih. Buku program LIA berbeda dari buku teks kurikulum nasional; cocokkan buku sekolah anak dengan edisi dan ATP yang benar-benar digunakan sekolah.</p>
        <div className="mt-4 space-y-3">
          {referenceBooks.filter((book) => book.grade_min <= grade && book.grade_max >= grade).map((book) => (
            <article key={book.id} className="rounded-2xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><p className="font-bold">{book.title}</p><p className="mt-1 text-xs text-muted-foreground">{book.subject} · {book.document_type === "teacher_guide" ? "Panduan guru" : book.document_type === "student_textbook" ? "Buku siswa" : "Bahan ajar program"} · {book.publisher}</p></div>
                <span className={"rounded-full px-3 py-1 text-xs font-bold " + (book.id.startsWith("LIA-") ? "bg-violet-100 text-violet-800" : "bg-emerald-100 text-emerald-800")}>{book.id.startsWith("LIA-") ? "Program resmi LIA" : "Katalog resmi SIBI"}</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">ISBN: {book.isbn || "Tidak tercantum"} · {book.edition || "Edisi tidak tercantum"}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{book.notes}</p>
              <a href={book.source_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">Buka katalog / sumber resmi <ExternalLink size={12} /></a>
            </article>
          ))}
          {!referenceBooks.some((book) => book.grade_min <= grade && book.grade_max >= grade) && <p className="text-sm text-muted-foreground">Belum ada judul buku rujukan yang dimasukkan untuk kelas ini.</p>}
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2"><BookOpenCheck size={21} /><h2 className="text-xl font-extrabold">Audit perpustakaan materi</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Status ekstraksi dan keselarasan kurikulum ditampilkan terpisah. Materi yang sudah dibaca belum otomatis berarti sudah selaras.</p>
        <div className="mt-4 space-y-3">
          {loading ? <p className="text-sm text-muted-foreground">Memuat materi…</p> : materials.map((material) => {
            const mapped = alignments.filter((item) => item.material_id === material.id);
            return <article key={material.id} className="rounded-2xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h3 className="font-bold">{material.title}</h3><p className="mt-1 text-xs text-muted-foreground">{material.subject} · {material.original_filename}</p></div>
                <span className={"rounded-full px-3 py-1 text-xs font-bold " + (material.extraction_status === "approved" ? "bg-emerald-100 text-emerald-800" : material.extraction_status === "rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800")}>{statusLabel[material.extraction_status] || material.extraction_status}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-muted px-3 py-1">{roleLabel[material.material_role] || material.material_role}</span>
                <span className="rounded-full bg-muted px-3 py-1">{material.grade_min && material.grade_max ? "Kelas " + material.grade_min + (material.grade_max !== material.grade_min ? "–" + material.grade_max : "") : "Rentang kelas belum diatur"}</span>
                <span className="rounded-full bg-muted px-3 py-1">{material.source_is_official ? "Sumber resmi" : "Sumber non-resmi / adaptasi"}</span>
                <span className="rounded-full bg-muted px-3 py-1">{mapped.length} pemetaan kompetensi</span>
              </div>
              {material.source_authority && <p className="mt-2 text-xs text-muted-foreground">Penerbit/sumber: {material.source_authority}</p>}
              {mapped.length > 0 && <div className="mt-3 space-y-2">{mapped.map((item) => {
                const outcome = outcomes.find((entry) => entry.id === item.outcome_id);
                return <div key={item.id} className="rounded-xl bg-muted/60 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{outcome?.outcome_title || item.outcome_id}</p><span className="text-[10px] font-bold uppercase tracking-wide text-amber-700">{item.coverage_status} · {item.alignment_type}</span></div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.rationale}</p>
                  {item.source_section && <p className="mt-1 text-xs">Bagian sumber: {item.source_section}</p>}
                </div>;
              })}</div>}
              {material.extraction_notes?.length ? <p className="mt-2 flex gap-2 text-xs text-amber-800"><ShieldAlert size={14} className="shrink-0" />{material.extraction_notes.join(" · ")}</p> : null}
            </article>;
          })}
          {!loading && materials.length === 0 && <p className="text-sm text-muted-foreground">Belum ada materi tersimpan.</p>}
        </div>
      </section>

      <section className="rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm text-violet-950">
        <div className="flex items-center gap-2 font-bold"><Sparkles size={18} /> Aturan jalur belajar</div>
        <ul className="mt-2 list-disc space-y-1 pl-5 leading-6">
          <li>Materi inti sekolah dikerjakan lebih dahulu sesuai urutan buku dan ATP sekolah.</li>
          <li>Materi penguatan mengulang kompetensi yang belum dikuasai dengan cara/soal berbeda.</li>
          <li>Materi pengayaan dibuka setelah prasyaratnya siap; level kursus bukan pengganti kelas sekolah.</li>
          <li>Soal baru harus memiliki tujuan belajar, kelas sasaran, sumber, dan kompetensi yang dapat ditelusuri.</li>
          <li>Satu hasil kuis tidak cukup untuk menyatakan mastery; gunakan bukti berulang lintas bentuk tugas.</li>
        </ul>
      </section>
    </main>
  );
}
