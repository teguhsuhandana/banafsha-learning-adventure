"use client";

import type { SupabaseRow } from "@/lib/supabase-row";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { BookOpen, Compass, Printer, Sparkles, Swords, Trophy, Zap, Star, NotebookPen } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ScoreBars, ScoreLegend } from "@/components/kid/charts";
import { SubjectIcon } from "@/components/kid/subject-icon";
import {
  HowToRead,
  MasterySummary,
  PracticeButton,
} from "@/components/kid/mastery-panels";
import { skillLabel } from "@/lib/skill-label";
import { computeBadges } from "@/lib/badges";
import { resolveActiveStudent } from "@/lib/active-student";
import {
  LEVEL_INFO,
  computeMastery,
  percentOf,
  type ResultRow,
} from "@/lib/mastery";

type Attempt = {
  score_pct: number;
  subject: string | null;
  created_at: string;
  correct_count: number;
  total_questions: number;
};

const QUICK_LINKS = [
  { href: "/adventure", Icon: Swords, title: "Mulai Misi", note: "Pilih dunia dan misi", tone: "violet" },
  { href: "/skills", Icon: Compass, title: "Peta Materi", note: "Jelajahi kemampuan", tone: "blue" },
  { href: "/tasks", Icon: BookOpen, title: "Perpustakaan", note: "Kumpulan soal", tone: "amber" },
  { href: "/print", Icon: Printer, title: "Cetak Latihan", note: "Belajar di kertas", tone: "green" },
  { href: "/history", Icon: Trophy, title: "Jejak Juara", note: "Lihat pencapaian", tone: "pink" },
  { href: "/generator", Icon: Sparkles, title: "Buat Tantangan", note: "Soal petualangan baru", tone: "orange" },
];

const toneClass: Record<string, string> = {
  violet: "from-violet-500 to-indigo-600",
  blue: "from-sky-400 to-blue-600",
  amber: "from-amber-400 to-orange-500",
  green: "from-emerald-400 to-green-600",
  pink: "from-pink-400 to-rose-500",
  orange: "from-orange-400 to-red-500",
};

export default function DashboardPage() {
  const [stats, setStats] = useState({ questions: 0, skills: 0, attempts: 0 });
  const [recent, setRecent] = useState<Attempt[]>([]);
  const [allAttempts, setAllAttempts] = useState<Attempt[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [skillNames, setSkillNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [activeStudentName, setActiveStudentName] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const profile = await resolveActiveStudent(supabase);
        if (!active) return;
        if (!profile) {
          setActiveStudentName("");
          setStats({ questions: 0, skills: 0, attempts: 0 });
          setRecent([]);
          setAllAttempts([]);
          setResults([]);
          return;
        }
        setActiveStudentName(profile.full_name);
        const [q, s, attempts, skills, resultRows] = await Promise.all([
          supabase.from("questions").select("*", { count: "exact", head: true }),
          supabase.from("skills").select("*", { count: "exact", head: true }),
          supabase
            .from("quiz_attempts")
            .select("score_pct, subject, created_at, correct_count, total_questions")
            .eq("student_id", profile.id)
            .order("created_at", { ascending: false })
            .limit(2000),
          supabase.from("skills").select("skill_id, name"),
          supabase
            .from("question_results")
            .select("student_id, student_name, subject, skill_id, question_id, is_correct, created_at")
            .eq("student_id", profile.id)
            .order("created_at", { ascending: false })
            .limit(5000),
        ]);

        if (!active) return;

        setStats({
          questions: q.count || 0,
          skills: s.count || 0,
          attempts: attempts.data?.length || 0,
        });

        const list = (attempts.data || []) as Attempt[];
        setAllAttempts(list);
        setRecent(list.slice(0, 8).reverse());
        setSkillNames(
          Object.fromEntries((skills.data || []).map((item: SupabaseRow) => [item.skill_id, item.name])),
        );
        if (!resultRows.error) setResults((resultRows.data || []) as ResultRow[]);
      } catch (error) {
        console.error("Gagal memuat ringkasan belajar:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const masteries = useMemo(() => computeMastery(results), [results]);
  const badges = useMemo(
    () => computeBadges(allAttempts, results, masteries),
    [allAttempts, results, masteries],
  );
  const weak = masteries
    .filter((item) => item.level === "perlu")
    .sort((a, b) => a.recentAccuracy - b.recentAccuracy)
    .slice(0, 3);
  const due = masteries
    .filter((item) => item.dueNow && item.level !== "perlu" && item.level !== "baru")
    .slice(0, 3);

  const bySubject = new Map<string, { c: number; t: number; n: number }>();
  allAttempts.forEach((attempt) => {
    if (!attempt.subject || attempt.subject === "ALL") return;
    const value = bySubject.get(attempt.subject) ?? { c: 0, t: 0, n: 0 };
    value.c += attempt.correct_count;
    value.t += attempt.total_questions;
    value.n += 1;
    bySubject.set(attempt.subject, value);
  });

  const totalXp = allAttempts.reduce((sum, item) => {
    const correct = item.correct_count || 0;
    const total = item.total_questions || 0;
    const pct = total > 0 ? (correct / total) * 100 : 0;
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
    return sum + correct * 10 + (total > 0 ? 20 : 0) + (stars === 3 ? 20 : stars === 2 ? 10 : 0);
  }, 0);
  const totalStars = allAttempts.reduce((sum, item) => {
    const pct = item.total_questions > 0 ? (item.correct_count / item.total_questions) * 100 : 0;
    return sum + (pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0);
  }, 0);
  const totalCorrect = allAttempts.reduce((sum, item) => sum + (item.correct_count || 0), 0);
  const totalAnswered = allAttempts.reduce((sum, item) => sum + (item.total_questions || 0), 0);
  const accuracy = percentOf(totalCorrect, totalAnswered);
  const earnedBadges = badges.filter((item) => item.earned).length;
  const nextMission = weak[0]
    ? `Ayo perkuat ${skillLabel(weak[0].skillId, skillNames)}`
    : due[0]
      ? `Saatnya mengulang ${skillLabel(due[0].skillId, skillNames)}`
      : "Pilih misi baru dan kumpulkan bintang";

  return (
    <main className="adventure-page mx-auto w-full max-w-7xl space-y-7 px-4 py-5 sm:px-7 sm:py-8">
      <section className="adventure-hero relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl sm:p-9">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="relative z-10 grid gap-7 lg:grid-cols-[1.25fr_.75fr] lg:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-white/90 backdrop-blur">
              <span className="text-amber-300">✦</span> DUNIA PETUALANGAN BANAFSHA
            </div>
            <p className="text-sm font-semibold text-indigo-100">Halo, {activeStudentName || "Penjelajah"}! 👋</p>
            <h1 className="mt-1 max-w-2xl text-3xl font-black leading-tight sm:text-5xl">
              Siap menjelajah dan menjadi <span className="text-amber-300">bintang belajar?</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              Setiap soal adalah tantangan. Setiap usaha membawa kamu selangkah lebih dekat ke level berikutnya.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/adventure"
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-300 px-5 py-3 font-extrabold text-indigo-950 shadow-lg transition hover:-translate-y-1 hover:bg-amber-200"
              >
                ⚔️ Mulai Petualangan <span aria-hidden>→</span>
              </Link>
              <Link
                href="/history"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3 font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                🏅 Koleksi Prestasi
              </Link>
            </div>
          </div>

          <div className="hero-mascot-wrap mx-auto flex w-full max-w-xs items-center justify-center">
            <div className="hero-mascot relative flex size-52 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 p-3 shadow-inner backdrop-blur sm:size-60">
              <Image src="/banafsha-owl.webp" alt="Olli, teman petualangan BANAFSHA" width={208} height={208} priority className="h-full w-full rounded-2xl object-contain drop-shadow-2xl" />
              <span className="mascot-star absolute right-5 top-4 text-2xl">✦</span>
              <span className="absolute -bottom-2 rounded-full border border-white/20 bg-indigo-950/80 px-4 py-2 text-xs font-extrabold tracking-wider">TEMAN PETUALANGAN</span>
            </div>
          </div>
        </div>
        <div className="relative z-10 mt-8 grid grid-cols-3 gap-2 border-t border-white/15 pt-5 sm:gap-4">
          <div><p className="text-2xl font-black sm:text-3xl">{loading ? "…" : stats.attempts}</p><p className="text-xs text-indigo-100 sm:text-sm">Misi dicoba</p></div>
          <div><p className="text-2xl font-black sm:text-3xl">{loading ? "…" : accuracy + "%"}</p><p className="text-xs text-indigo-100 sm:text-sm">Ketepatan jawaban</p></div>
          <div><p className="text-2xl font-black sm:text-3xl">{loading ? "…" : earnedBadges}</p><p className="text-xs text-indigo-100 sm:text-sm">Lencana didapat</p></div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "XP Petualangan", value: totalXp, Icon: Zap, color: "text-violet-700 bg-violet-100" },
          { label: "Bintang Terkumpul", value: totalStars, Icon: Star, color: "text-amber-700 bg-amber-100" },
          { label: "Gudang Soal", value: stats.questions, Icon: BookOpen, color: "text-sky-700 bg-sky-100" },
          { label: "Materi Dijelajahi", value: stats.skills, Icon: Compass, color: "text-emerald-700 bg-emerald-100" },
          { label: "Total Jawaban", value: totalAnswered, Icon: NotebookPen, color: "text-blue-700 bg-blue-100" },
        ].map((item) => (
          <div key={item.label} className="adventure-stat flex items-center gap-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${item.color}`}><item.Icon className="size-7" strokeWidth={2} /></div>
            <div><p className="text-sm font-semibold text-slate-500">{item.label}</p><p className="text-3xl font-black tracking-tight text-slate-900">{loading ? "…" : item.value.toLocaleString("id-ID")}</p></div>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div><p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Pilih tujuanmu</p><h2 className="text-2xl font-black text-slate-900 sm:text-3xl">Gerbang Petualangan</h2></div>
          <p className="text-sm text-slate-500">Dunia baru menunggu untuk dijelajahi!</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="adventure-gate group rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
              <span className={`mb-4 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${toneClass[item.tone]}`}><item.Icon className="size-7" strokeWidth={2} /></span>
              <span className="block text-sm font-extrabold text-slate-900">{item.title}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{item.note}</span>
              <span className="mt-3 inline-block text-xs font-bold text-indigo-600 transition group-hover:translate-x-1">Jelajahi →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="journey-panel overflow-hidden rounded-[2rem] border border-indigo-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Peta perjalanan</p><h2 className="mt-1 text-2xl font-black text-slate-900">Dua dunia, banyak kemungkinan</h2><p className="mt-1 text-sm text-slate-500">Pilih dunia yang ingin kamu taklukkan hari ini.</p></div>
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-800">🗺️ PETA MISI</span>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Link href="/skills" className="world-card world-math group relative overflow-hidden rounded-3xl p-5 text-white transition hover:-translate-y-1">
            <div className="relative z-10"><SubjectIcon subject="Matematika" size={76} className="rounded-2xl" /><p className="mt-4 text-xs font-black uppercase tracking-widest text-white/75">Dunia pertama</p><h3 className="text-2xl font-black">Pulau Matematika</h3><p className="mt-2 max-w-xs text-sm text-white/85">Taklukkan angka, pola, hitungan, dan teka-teki logika.</p><span className="mt-5 inline-flex rounded-xl bg-white/20 px-4 py-2 text-sm font-extrabold backdrop-blur">Masuk dunia →</span></div>
            <span className="world-decoration">➗</span>
          </Link>
          <Link href="/skills" className="world-card world-english group relative overflow-hidden rounded-3xl p-5 text-white transition hover:-translate-y-1">
            <div className="relative z-10"><SubjectIcon subject="English" size={76} className="rounded-2xl" /><p className="mt-4 text-xs font-black uppercase tracking-widest text-white/75">Dunia kedua</p><h3 className="text-2xl font-black">Hutan Bahasa Inggris</h3><p className="mt-2 max-w-xs text-sm text-white/85">Temukan kosakata, susun kalimat, dan berani berbicara.</p><span className="mt-5 inline-flex rounded-xl bg-white/20 px-4 py-2 text-sm font-extrabold backdrop-blur">Enter the forest →</span></div>
            <span className="world-decoration">ABC</span>
          </Link>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600">Perjalanan kemampuan</p><h2 className="mt-1 text-xl font-black text-slate-900">Grafik latihan terakhir</h2></div><span className="text-2xl">📈</span></div>
          {recent.length === 0 ? (
            <div className="py-9 text-center"><p className="text-5xl">🌱</p><p className="mt-3 font-bold text-slate-700">Petualangan pertamamu menunggu!</p><p className="mt-1 text-sm text-slate-500">Selesaikan satu misi untuk melihat perkembanganmu.</p><div className="mt-4"><PracticeButton>Mulai latihan</PracticeButton></div></div>
          ) : <><div className="mt-4"><ScoreBars items={recent.map((item) => ({ label: new Date(item.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }), sub: <SubjectIcon subject={item.subject ?? ""} size={22} className="rounded-md" />, pct: item.score_pct, note: `${item.subject ?? "Campuran"}: ${item.correct_count} dari ${item.total_questions} soal benar` }))} /></div><ScoreLegend /></>}
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600">Panduan berikutnya</p><h2 className="mt-1 text-xl font-black text-slate-900">Misi yang disarankan</h2></div><span className="text-2xl">🧠</span></div>
          <div className="mt-5 rounded-2xl bg-gradient-to-r from-indigo-50 to-sky-50 p-4"><p className="text-xs font-black uppercase tracking-wider text-indigo-600">Rekomendasi belajar</p><p className="mt-2 font-extrabold text-slate-900">{loading ? "Sedang mencari misi..." : nextMission}</p><p className="mt-1 text-sm text-slate-600">Belajar sedikit demi sedikit secara konsisten adalah cara menjadi juara.</p><div className="mt-4"><PracticeButton>Kerjakan misi sekarang</PracticeButton></div></div>
          {masteries.length > 0 ? <div className="mt-5"><p className="mb-3 text-sm font-bold text-slate-700">Peta penguasaan materi</p><MasterySummary masteries={masteries} /></div> : bySubject.size > 0 ? <div className="mt-4 space-y-3">{[...bySubject.entries()].map(([subject, value]) => <div key={subject} className="rounded-2xl bg-slate-50 p-3"><div className="flex justify-between text-sm font-bold text-slate-800"><span className="inline-flex items-center gap-2"><SubjectIcon subject={subject} size={24} className="rounded-md" />{subject}</span><span>{percentOf(value.c, value.t)}%</span></div><p className="mt-1 text-xs text-slate-500">{value.c} dari {value.t} jawaban benar · {value.n} sesi</p></div>)}</div> : <p className="mt-5 text-sm text-slate-500">Hasil penguasaan materi akan muncul setelah kamu menyelesaikan latihan.</p>}
          {(weak.length > 0 || due.length > 0) && <div className="mt-4 space-y-2 text-sm">{weak.length > 0 && <p className="rounded-xl bg-rose-50 p-3 text-rose-800">{LEVEL_INFO.perlu.emoji} <b>Perlu latihan:</b> {weak.map((item) => skillLabel(item.skillId, skillNames)).join(", ")}</p>}{due.length > 0 && <p className="rounded-xl bg-amber-50 p-3 text-amber-800">⏰ <b>Waktunya mengulang:</b> {due.map((item) => skillLabel(item.skillId, skillNames)).join(", ")}</p>}</div>}
        </div>
      </section>

      <section className="rounded-[2rem] border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-widest text-amber-700">Koleksi kebanggaan</p><h2 className="mt-1 text-2xl font-black text-slate-900">Galeri Lencana</h2><p className="mt-1 text-sm text-slate-600">Setiap lencana adalah bukti usaha dan keberanianmu.</p></div><div className="rounded-2xl bg-white/80 px-4 py-2 text-sm font-black text-amber-800 shadow-sm">{earnedBadges}/{badges.length} terkumpul</div></div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{badges.map((badge) => <div key={badge.id} className={`rounded-2xl border p-3 text-center ${badge.earned ? "border-amber-200 bg-white shadow-sm" : "border-slate-200 bg-white/60 opacity-65"}`}><div className={`text-4xl ${badge.earned ? "badge-earned" : "grayscale"}`}>{badge.emoji}</div><p className="mt-2 text-sm font-extrabold text-slate-800">{badge.title}</p><p className="mt-1 text-xs text-slate-500">{badge.earned ? "Berhasil didapat! 🎉" : `${badge.hint} (${badge.progress})`}</p></div>)}</div>
      </section>

      <div className="rounded-2xl bg-indigo-950 px-5 py-4 text-center text-sm text-indigo-100 shadow-sm"><span className="font-extrabold text-amber-300">Ingat, {activeStudentName || "Penjelajah"}:</span> kamu tidak harus langsung hebat. Kamu hanya perlu terus mencoba. 💜</div>
      <HowToRead />

      <style jsx>{`
        .adventure-page { color: #172554; }
        .adventure-hero { background: linear-gradient(120deg,#312e81 0%,#4338ca 48%,#0369a1 100%); }
        .hero-orb { position:absolute; border-radius:9999px; background:rgba(255,255,255,.08); pointer-events:none; }
        .hero-orb-one { width:300px;height:300px;right:-70px;top:-150px; }
        .hero-orb-two { width:220px;height:220px;left:42%;bottom:-170px; }
        .hero-mascot { animation: mascot-float 4s ease-in-out infinite; }
        .mascot-star { animation: star-pulse 2s ease-in-out infinite; }
        .adventure-stat { transition: transform .2s ease, box-shadow .2s ease; }
        .adventure-stat:hover { transform: translateY(-3px); box-shadow: 0 14px 28px -18px rgba(30,41,59,.45); }
        .world-card { min-height:230px; }
        .world-math { background:linear-gradient(120deg,#0e7490,#2563eb); }
        .world-english { background:linear-gradient(120deg,#047857,#65a30d); }
        .world-decoration { position:absolute; right:1rem;bottom:-2.5rem;font-size:9rem;font-weight:900;color:rgba(255,255,255,.12);transform:rotate(-12deg); }
        .badge-earned { animation: badge-pop .45s ease-out both; }
        @keyframes mascot-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes star-pulse { 0%,100%{transform:scale(1) rotate(0);opacity:.8} 50%{transform:scale(1.2) rotate(12deg);opacity:1} }
        @keyframes badge-pop { 0%{transform:scale(.85)} 70%{transform:scale(1.12)} 100%{transform:scale(1)} }
        @media (prefers-reduced-motion: reduce) { .hero-mascot,.mascot-star,.badge-earned { animation:none; } .adventure-stat { transition:none; } }
      `}</style>
    </main>
  );
}
