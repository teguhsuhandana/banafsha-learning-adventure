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
type QuestionResultRecord = { question_id: string | null; is_correct: boolean | null; created_at: string };
type QuestionOutcomeRecord = { id: string; curriculum_outcome_id: string | null };
type SkillNameRecord = { skill_id: string; name: string };
type ReferenceBook = { id: string; subject: string; grade_min: number; grade_max: number; title: string; publisher: string; isbn: string | null; edition: string | null; document_type: string; source_url: string; notes: string };
type CurriculumUnit = {
  id: string; framework_id: string; outcome_id: string; subject: string; grade_level: number; unit_code: string;
  unit_order: number; unit_title: string; learning_track: string; primary_skill_id: string | null; skill_ids: string[]; prerequisite_skill_ids: string[];
  source_basis: string; content_summary: string; learning_objectives: string[]; key_concepts: string[];
  teaching_sequence: { phase: string; teacher_action: string; child_action: string }[];
  worked_examples: { problem: string; solution: string; explanation: string }[];
  practice_types: string[]; common_misconceptions: { misconception: string; repair: string }[];
  home_activities: string[]; mastery_evidence: string[]; source_url: string | null;
};
const frameworkLabel = (id: string) => {
  if (id === "ID-CP-SD-046-2025") return "CP Nasional";
  if (id.startsWith("BANAFSHA-YUDHISTIRA")) return "Peta buku Yudhistira";
  if (id.startsWith("SG-MOE")) return "Singapore MOE · Pengayaan";
  if (id.includes("MATH")) return id.includes("LEGACY") ? "Cambridge Mathematics 0845 · Legacy" : "Cambridge Mathematics 0096 · Overview";
  if (id.startsWith("CAMBRIDGE")) return "Cambridge English · Pengayaan";
  if (id.startsWith("IB-PYP")) return "Pendekatan IB PYP";
  if (id.startsWith("LIA-GEYL")) return "Program GEYL LIA";
  if (id.startsWith("BANAFSHA-SCHOOLBOOK")) return "Peta buku pemerintah";
  if (id.startsWith("BANAFSHA")) return "Adaptasi BANAFSHA";
  return "Acuan kurikulum";
};

const SUBJECTS = ["Matematika", "Bahasa Indonesia", "Pendidikan Pancasila", "IPAS", "English", "Seni & Budaya", "Lintas Mata Pelajaran"];
const phaseForGrade = (grade: number) => grade <= 2 ? "A" : grade <= 4 ? "B" : "C";
const phaseLabel = (grade: number) => grade <= 2 ? "Fase A" : grade <= 4 ? "Fase B" : "Fase C";
const roleLabel: Record<string, string> = { school_core: "Materi inti sekolah", school_support: "Penguatan sekolah", enrichment: "Pengayaan", teacher_reference: "Referensi pendidik" };
const statusLabel: Record<string, string> = { approved: "Disetujui", needs_review: "Perlu diperiksa", rejected: "Ditolak", legacy: "Edisi lama", overview_only: "Ringkasan publik", verified: "Terverifikasi" };
type Framework = { id: string; title: string; authority: string; version_label: string; source_status: string; source_url: string; notes: string; is_official: boolean };
type FrameworkOutcome = { id: string; framework_id: string; source_stage: string | null; domain: string; outcome_title: string; mapping_status: string };

export default function CurriculumPage() {
  const [grade, setGrade] = useState(2);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [frameworkOutcomes, setFrameworkOutcomes] = useState<FrameworkOutcome[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [alignments, setAlignments] = useState<Alignment[]>([]);
  const [progressByOutcome, setProgressByOutcome] = useState<Record<string, OutcomeProgress>>({});
  const [studentName, setStudentName] = useState("");
  const [referenceBooks, setReferenceBooks] = useState<ReferenceBook[]>([]);
  const [units, setUnits] = useState<CurriculumUnit[]>([]);
  const [skillNames, setSkillNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [o, f, fo, m, a, b] = await Promise.all([
        supabase.from("curriculum_outcomes").select("*").order("subject").order("phase"),
        supabase.from("curriculum_frameworks").select("id,title,authority,version_label,source_status,source_url,notes,is_official").order("title"),
        supabase.from("curriculum_framework_outcomes").select("id,framework_id,source_stage,domain,outcome_title,mapping_status").order("domain"),
        supabase.from("material_sources").select("id,subject,title,original_filename,extraction_status,grade_min,grade_max,material_role,source_authority,source_is_official,alignment_status,extraction_notes").order("created_at", { ascending: false }).limit(100),
        supabase.from("material_curriculum_alignments").select("*").order("created_at"),
        supabase.from("curriculum_reference_books").select("*").order("subject"),
      ]);
      if (!active) return;
      if (o.error || f.error || fo.error || m.error || a.error || b.error) setError((o.error || f.error || fo.error || m.error || a.error || b.error)?.message || "Data kurikulum belum dapat dimuat.");
      setOutcomes((o.data || []) as Outcome[]);
      setFrameworks((f.data || []) as Framework[]);
      setFrameworkOutcomes((fo.data || []) as FrameworkOutcome[]);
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
        (resultRows || []).forEach((row: QuestionResultRecord) => {
          if (row.question_id && !latestByQuestion.has(String(row.question_id))) latestByQuestion.set(String(row.question_id), Boolean(row.is_correct));
        });
        const questionIds = [...latestByQuestion.keys()];
        const progress: Record<string, OutcomeProgress> = {};
        for (let offset = 0; offset < questionIds.length; offset += 500) {
          const batch = questionIds.slice(offset, offset + 500);
          const { data: questionRows } = await supabase.from("questions").select("id,curriculum_outcome_id").in("id", batch);
          (questionRows || []).forEach((question: QuestionOutcomeRecord) => {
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

  useEffect(() => {
    let active = true;
    async function loadUnits() {
      const { data, error } = await supabase.from("curriculum_unit_content").select("*")
        .eq("grade_level", grade).eq("content_status", "ready")
        .order("subject").order("unit_order");
      if (!active) return;
      if (error) setError(error.message);
      setUnits((data || []) as CurriculumUnit[]);
      const { data: skillRows } = await supabase.from("skills").select("skill_id,name");
      if (active) setSkillNames(Object.fromEntries((skillRows || []).map((row: SkillNameRecord) => [row.skill_id, row.name])));
    }
    loadUnits();
    return () => { active = false; };
  }, [grade]);

  const phase = phaseForGrade(grade);
  const visibleOutcomes = useMemo(() => outcomes.filter((item) => item.grade_min <= grade && item.grade_max >= grade), [outcomes, grade]);
  const visibleUnits = useMemo(() => units.filter((item) => item.grade_level === grade), [units, grade]);
  const approved = materials.filter((item) => item.extraction_status === "approved").length;
  const pending = materials.filter((item) => item.extraction_status === "needs_review").length;
  const mappedMaterialIds = new Set(alignments.filter((item) => item.coverage_status === "approved").map((item) => item.material_id));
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

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <h2 className="text-xl font-extrabold">Sumber kurikulum dan edisi</h2>
        <p className="mt-1 text-sm text-muted-foreground">Setiap kerangka tetap memiliki identitas, otoritas, edisi, dan status verifikasinya sendiri. Tahapan antarnegara tidak otomatis disamakan dengan kelas Indonesia.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {frameworks.map((framework) => {
            const sourceOutcomes = frameworkOutcomes.filter((outcome) => outcome.framework_id === framework.id);
            return (
              <article key={framework.id} className="rounded-2xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm">{framework.title}</strong>
                  <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-bold">{statusLabel[framework.source_status] || framework.source_status}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{framework.authority} · {framework.version_label}</p>
                <p className="mt-2 text-xs leading-5">{framework.notes}</p>
                {sourceOutcomes.length > 0 && <div className="mt-3 border-t pt-3"><p className="text-xs font-bold">{sourceOutcomes.length} area / capaian sumber</p><ul className="mt-1 space-y-1">{sourceOutcomes.slice(0, 6).map((outcome) => <li key={outcome.id} className="text-xs text-muted-foreground">{outcome.source_stage ? outcome.source_stage + " · " : ""}{outcome.domain}: {outcome.outcome_title}</li>)}</ul></div>}
                {framework.source_url && <a className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary" href={framework.source_url} target="_blank" rel="noreferrer">Sumber resmi <ExternalLink size={12}/></a>}
              </article>
            );
          })}
        </div>
      </section>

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
                <div className="flex flex-wrap items-center gap-2"><span className="font-semibold text-sm">{item.outcome_title}</span><span className={"rounded-full px-2 py-1 text-[10px] font-bold " + (item.is_official ? "bg-emerald-100 text-emerald-800" : "bg-violet-100 text-violet-800")}>{frameworkLabel(item.framework_id)}</span></div>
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
        <div className="flex items-center gap-2"><Sparkles size={21} /><h2 className="text-xl font-extrabold">Materi belajar rinci kelas {grade}</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Setiap unit memuat tujuan, konsep, urutan mengajar, contoh orisinal, bentuk latihan, miskonsepsi, aktivitas rumah, dan bukti penguasaan. Materi inti Yudhistira dipisahkan dari pengayaan internasional.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {visibleUnits.map((unit) => (
            <article key={unit.id} className="rounded-2xl border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={"rounded-full px-2.5 py-1 text-[10px] font-bold " + (unit.learning_track === "school_core" ? "bg-blue-100 text-blue-800" : unit.learning_track === "enrichment" ? "bg-violet-100 text-violet-800" : "bg-amber-100 text-amber-800")}>{roleLabel[unit.learning_track] || unit.learning_track}</span>
                <span className="text-[10px] font-bold text-muted-foreground">{frameworkLabel(unit.framework_id)}</span>
              </div>
              <h3 className="mt-2 font-extrabold">{unit.unit_title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{unit.content_summary}</p>
              <details className="mt-3 rounded-xl bg-muted/50 p-3">
                <summary className="cursor-pointer text-sm font-bold">Buka materi, contoh, dan indikator lengkap</summary>
                <div className="mt-3 space-y-3 text-sm">
                  <div><p className="font-bold">Tujuan belajar</p><ul className="mt-1 list-disc space-y-1 pl-5">{(unit.learning_objectives || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                  <div><p className="font-bold">Konsep kunci</p><div className="mt-1 flex flex-wrap gap-1.5">{(unit.key_concepts || []).map((x, i) => <span key={i} className="rounded-full bg-background px-2 py-1 text-xs">{x}</span>)}</div></div>
                  <div><p className="font-bold">Kompetensi terukur</p><ul className="mt-1 space-y-1">{(unit.skill_ids || []).map((id) => <li key={id} className="text-xs"><span className="font-mono font-semibold">{id}</span> — {skillNames[id] || "Nama kompetensi"}</li>)}</ul></div>
                  {!!(unit.prerequisite_skill_ids || []).length && <div><p className="font-bold">Prasyarat sebelum unit</p><ul className="mt-1 list-disc space-y-1 pl-5">{unit.prerequisite_skill_ids.map((id) => <li key={id}>{skillNames[id] || id}</li>)}</ul></div>}
                  <div><p className="font-bold">Urutan pembelajaran</p><ol className="mt-1 list-decimal space-y-2 pl-5">{(unit.teaching_sequence || []).map((x, i) => <li key={i}><b>{x.phase}:</b> {x.teacher_action}<p className="mt-1 text-xs text-muted-foreground">Peran anak: {x.child_action}</p></li>)}</ol></div>
                  <div><p className="font-bold">Contoh kerja</p>{(unit.worked_examples || []).map((x, i) => <div key={i} className="mt-1 rounded-lg border bg-background p-2"><p>{x.problem}</p><p className="font-semibold">{x.solution}</p><p className="text-xs text-muted-foreground">{x.explanation}</p></div>)}</div>
                  <div><p className="font-bold">Variasi latihan</p><ul className="mt-1 list-disc pl-5">{(unit.practice_types || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                  <div><p className="font-bold">Miskonsepsi dan perbaikan</p>{(unit.common_misconceptions || []).map((x, i) => <div key={i} className="mt-1"><p className="text-amber-800">Risiko: {x.misconception}</p><p className="text-muted-foreground">Perbaikan: {x.repair}</p></div>)}</div>
                  <div><p className="font-bold">Aktivitas rumah</p><ul className="mt-1 list-disc pl-5">{(unit.home_activities || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                  <div><p className="font-bold">Bukti penguasaan</p><ul className="mt-1 list-disc pl-5">{(unit.mastery_evidence || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                  <p className="border-t pt-2 text-xs text-muted-foreground">{unit.source_basis}</p>
                  {unit.source_url && <a href={unit.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">Buka sumber rujukan <ExternalLink size={12} /></a>}
                </div>
              </details>
              {unit.primary_skill_id && <Link href={`/generator?subject=${encodeURIComponent(unit.subject)}&skill=${encodeURIComponent(unit.primary_skill_id)}&unit=${encodeURIComponent(unit.id)}`} className="mt-3 inline-flex rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">Buat soal dari unit ini</Link>}
            </article>
          ))}
          {!visibleUnits.length && <p className="text-sm text-muted-foreground">Materi terkurasi untuk kelas ini belum tersedia.</p>}
        </div>
        <p className="mt-4 rounded-xl bg-muted p-3 text-xs leading-5 text-muted-foreground">Catatan: peta Yudhistira mengikuti foto/daftar topik yang tersedia; ISBN, edisi, nomor halaman dan judul cetak setiap bab tetap perlu dicocokkan dengan buku fisik. Singapore Math dan Cambridge ESL ditempatkan sebagai pengayaan bertahap setelah prasyarat inti dikuasai. IB PYP dipakai sebagai pendekatan proyek/inquiry, bukan silabus bab.</p>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2"><BookOpenCheck size={21} /><h2 className="text-xl font-extrabold">Rujukan buku dan program resmi yang ditemukan</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Rujukan dipisahkan menjadi buku sekolah Yudhistira, sumber nasional pemerintah, dan kerangka internasional. Kerangka internasional adalah pengayaan, bukan pengganti CP nasional atau urutan buku sekolah.</p>
        <div className="mt-4 space-y-3">
          {referenceBooks.filter((book) => book.grade_min <= grade && book.grade_max >= grade).map((book) => (
            <article key={book.id} className="rounded-2xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><p className="font-bold">{book.title}</p><p className="mt-1 text-xs text-muted-foreground">{book.subject} · {book.document_type === "teacher_guide" ? "Panduan guru" : book.document_type === "student_textbook" ? "Buku siswa" : "Bahan ajar program"} · {book.publisher}</p></div>
                <span className={"rounded-full px-3 py-1 text-xs font-bold " + (book.id.startsWith("LIA-") ? "bg-violet-100 text-violet-800" : "bg-emerald-100 text-emerald-800")}>{book.id.startsWith("YUDH-") ? "Penerbit Yudhistira" : book.id.startsWith("SG-") ? "Singapore MOE" : book.id.startsWith("CAM-") ? "Cambridge International" : book.id.startsWith("IB-") ? "IB PYP" : book.id.startsWith("LIA-") ? "Program resmi LIA" : "Katalog resmi SIBI"}</span>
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
