"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { SubjectIcon } from "@/components/kid/subject-icon";
import { resolveActiveStudent } from "@/lib/active-student";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  Compass,
  Headphones,
  Heart,
  MessageCircle,
  Plus,
  Puzzle,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from "lucide-react";

type World = "math" | "english";

const missions = {
  math: [
    { icon: Calculator, title: "Hutan Angka", detail: "Pilih keterampilan dari katalog, lalu langsung mulai latihan.", level: "PILIH KETERAMPILAN", href: "/skills?subject=Matematika" },
    { icon: Plus, title: "Jembatan Penjumlahan", detail: "Mainkan 10 soal penjumlahan sampai 20 yang sudah tersedia di bank soal.", level: "MISI SIAP DIMAINKAN", href: "/analytics/quiz?subject=Matematika&skill=MTH-04&count=10&level=inti&mode=pintar" },
    { icon: Sparkles, title: "Teka-Teki Hitung", detail: "Pohon angka, rantai hitung, dan hitung kotak. Jawaban dihitung otomatis dan tidak masuk riwayat.", level: "5 SOAL SEKALI MAIN", href: "/teka-teki" },
    { icon: Puzzle, title: "Gua Teka-Teki", detail: "Pilih keterampilan pola, bentuk, dan logika dari katalog.", level: "PILIH KETERAMPILAN", href: "/skills?subject=Matematika" },
  ],
  english: [
    { icon: BookOpen, title: "Kebun Kosakata", detail: "Pilih kosakata dari katalog dan mulai bermain.", level: "PILIH KETERAMPILAN", href: "/skills?subject=English" },
    { icon: Headphones, title: "Danau Mendengar", detail: "Pilih keterampilan mendengar dari katalog.", level: "PILIH KETERAMPILAN", href: "/skills?subject=English" },
    { icon: MessageCircle, title: "Desa Percakapan", detail: "Pilih keterampilan percakapan dari katalog.", level: "PILIH KETERAMPILAN", href: "/skills?subject=English" },
  ],
};

export default function AdventurePage() {
  const [world, setWorld] = useState<World>("math");
  const [gameStats, setGameStats] = useState({ xp: 0, stars: 0, missions: 0 });
  const [owlMessage, setOwlMessage] = useState("Hai, penjelajah! Aku Olli. Kita belajar sedikit demi sedikit, ya. Pilih satu misi untuk memulai!");
  const [cheer, setCheer] = useState(false);
  const [activeStudentId, setActiveStudentId] = useState("");
  const [activeStudentName, setActiveStudentName] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProgress() {
      const activeStudent = await resolveActiveStudent(supabase);
      if (!activeStudent) return;
      setActiveStudentId(activeStudent.id);
      setActiveStudentName(activeStudent.full_name);
      const { data, error } = await supabase
        .from("quiz_attempts")
        .select("correct_count, total_questions")
        .eq("student_id", activeStudent.id)
        .order("created_at", { ascending: false })
        .limit(2000);
      if (!active || error) return;
      const rows = data || [];
      const xp = rows.reduce((sum, row) => {
        const correct = row.correct_count || 0;
        const total = row.total_questions || 0;
        const pct = total > 0 ? (correct / total) * 100 : 0;
        const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
        return sum + correct * 10 + (stars === 3 ? 20 : stars === 2 ? 10 : 0);
      }, 0);
      const stars = rows.reduce((sum, row) => {
        const pct = row.total_questions > 0 ? (row.correct_count / row.total_questions) * 100 : 0;
        return sum + (pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0);
      }, 0);
      setGameStats({ xp, stars, missions: rows.length });
    }
    loadProgress();
    return () => { active = false; };
  }, []);

  const playerLevel = Math.floor(gameStats.xp / 100) + 1;
  const levelProgress = gameStats.xp % 100;

  const chooseWorld = (next: World) => {
    setWorld(next);
    setCheer(false);
    setOwlMessage(next === "math"
      ? "Asyik! Kita akan menjelajahi Pulau Matematika. Mulai dari misi yang paling mudah, ya!"
      : "Wonderful! Kita akan masuk ke Hutan Bahasa Inggris. Tidak perlu takut salah, kita belajar bersama!");
  };

  return (
    <main className="adventure-hub mx-auto w-full max-w-7xl min-w-0 space-y-7 py-2 sm:py-4">
      <section className="hub-hero relative overflow-hidden rounded-[2.25rem] p-6 text-white shadow-2xl sm:p-9">
        <div className="hub-glow hub-glow-one" />
        <div className="hub-glow hub-glow-two" />
        <Sparkles className="hub-star hub-star-one" />
        <Star className="hub-star hub-star-two" />
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-black tracking-[.18em] text-indigo-50 shadow-inner">
              <Compass className="size-4" /> BANAFSHA LEARNING ADVENTURE
            </span>
            <p className="mt-6 text-sm font-bold text-sky-100">SELAMAT DATANG, {activeStudentName || "PENJELAJAH"}!</p>
            <h1 className="mt-2 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Belajar jadi <span className="text-amber-300">petualangan</span> yang seru.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
              Pilih dunia, jalankan misi, dan temukan kemampuan baru. Setiap langkah kecil adalah kemajuan.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#pilih-dunia" className="inline-flex items-center gap-2 rounded-2xl bg-amber-300 px-5 py-3 font-black text-indigo-950 shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-amber-200">
                Pilih petualangan <ArrowDown className="size-4" />
              </a>
              <Link href="/history" className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 font-bold text-white backdrop-blur transition hover:bg-white/20">
                <Trophy className="size-4" /> Prestasiku
              </Link>
            </div>
          </div>

          <div className="owl-stage mx-auto flex w-full max-w-sm flex-col items-center">
            <div className="owl-art-wrap relative grid size-56 place-items-center rounded-[2.25rem] border border-white/25 bg-white/10 p-3 shadow-2xl shadow-indigo-950/30 backdrop-blur sm:size-64">
              <Image src="/banafsha-owl.webp" alt="Olli, maskot burung hantu BANAFSHA" width={232} height={232} priority className="h-full w-full rounded-[1.75rem] object-contain drop-shadow-2xl" />
              <span className="owl-glint absolute -right-2 -top-2 grid size-12 place-items-center rounded-2xl border border-white/30 bg-white/20 text-amber-200 shadow-lg backdrop-blur"><Sparkles className="size-6" /></span>
            </div>
            <p className="mt-4 text-sm font-black tracking-[.22em] text-white">OLLI <span className="font-semibold tracking-normal text-indigo-200">· TEMAN BELAJAR</span></p>
            <div className="owl-bubble mt-4">{owlMessage}</div>
            <button
              type="button"
              onClick={() => {
                setCheer(true);
                setOwlMessage("Yeay! Aku percaya kamu bisa. Tarik napas, baca soal pelan-pelan, lalu coba jawab. Aku temani!");
              }}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-white/20"
            >
              <Heart className="size-4" /> {cheer ? "Semangat terus!" : "Sapa Olli"}
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 rounded-[1.9rem] border border-white/80 bg-white/95 p-4 shadow-xl shadow-indigo-950/5 sm:grid-cols-3 sm:p-6">
        {[
          { label: "XP petualangan", value: gameStats.xp.toLocaleString("id-ID") + " XP", Icon: Zap, tone: "bg-violet-50 text-violet-700" },
          { label: "Bintang terkumpul", value: String(gameStats.stars), Icon: Star, tone: "bg-amber-50 text-amber-700" },
          { label: "Level " + playerLevel + " · Misi dicoba", value: gameStats.missions + " misi", Icon: Trophy, tone: "bg-sky-50 text-sky-700" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-4">
            <span className={"grid size-14 shrink-0 place-items-center rounded-2xl " + item.tone}><item.Icon className="size-7" strokeWidth={2.1} /></span>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">{item.label}</p>
              <p className="mt-1 text-2xl font-black tracking-tight text-slate-900">{item.value}</p>
            </div>
          </div>
        ))}
        <div className="sm:col-span-3">
          <div className="mb-2 flex justify-between text-xs font-bold text-slate-600"><span>Menuju Level {playerLevel + 1}</span><span>{levelProgress}/100 XP</span></div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-sky-400 transition-all duration-500" style={{ width: levelProgress + "%" }} />
          </div>
        </div>
      </section>

      <section id="pilih-dunia" className="space-y-4 scroll-mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Pilih arah perjalanan</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Dunia mana yang ingin kamu jelajahi?</h2>
            <p className="mt-2 text-sm text-slate-500">Kamu bisa kembali dan berganti dunia kapan saja.</p>
          </div>
          <span className="rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-extrabold text-indigo-700"><Compass className="mr-1 inline size-4" /> 2 dunia tematik · 6 mapel</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => chooseWorld("math")}
            aria-pressed={world === "math"}
            className={"world-choice math-world " + (world === "math" ? "world-selected" : "")}
          >
            <span className="world-art"><SubjectIcon subject="Matematika" size={92} /></span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block text-xs font-black uppercase tracking-[.16em] text-white/70">Dunia pertama</span>
              <span className="mt-1 block text-2xl font-black">Pulau Matematika</span>
              <span className="mt-2 block max-w-sm text-sm leading-5 text-white/85">Angka, hitungan, pola, pengukuran, dan teka-teki logika.</span>
            </span>
            <span className="world-check">{world === "math" ? <Check className="size-5" strokeWidth={3} /> : <ArrowRight className="size-5" />}</span>
          </button>
          <button
            type="button"
            onClick={() => chooseWorld("english")}
            aria-pressed={world === "english"}
            className={"world-choice english-world " + (world === "english" ? "world-selected" : "")}
          >
            <span className="world-art"><SubjectIcon subject="English" size={92} /></span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block text-xs font-black uppercase tracking-[.16em] text-white/70">Dunia kedua</span>
              <span className="mt-1 block text-2xl font-black">Hutan Bahasa Inggris</span>
              <span className="mt-2 block max-w-sm text-sm leading-5 text-white/85">Kosakata, membaca, mendengar, dan percakapan sederhana.</span>
            </span>
            <span className="world-check">{world === "english" ? <Check className="size-5" strokeWidth={3} /> : <ArrowRight className="size-5" />}</span>
          </button>
        </div>
      </section>

      <section className="mission-map overflow-hidden rounded-[2rem] border border-indigo-100 bg-white p-5 shadow-xl shadow-indigo-950/5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Peta perjalanan</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">{world === "math" ? "Rute Pulau Matematika" : "Rute Hutan Bahasa Inggris"}</h2>
            <p className="mt-1 text-sm text-slate-500">Pilih sebuah tempat untuk melihat materi dan latihan yang tersedia.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800"><Compass className="size-4" /> 3 tempat petualangan</span>
        </div>

        <div className="mission-path mt-6 grid gap-4 md:grid-cols-3">
          {missions[world].map((mission, index) => {
            const Icon = mission.icon;
            return (
              <article key={mission.title} className="mission-card group relative flex flex-col rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-indigo-50/60 p-5">
                <div className="flex items-center justify-between">
                  <span className="mission-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mission-icon"><Icon className="size-8" strokeWidth={1.9} /></span>
                </div>
                <p className="mt-5 text-[10px] font-black uppercase tracking-[.18em] text-indigo-600">{mission.level}</p>
                <h3 className="mt-1 text-lg font-black text-slate-900">{mission.title}</h3>
                <p className="mt-2 min-h-12 flex-1 text-sm leading-5 text-slate-600">{mission.detail}</p>
                <Link href={mission.href + (mission.href.includes("?") ? "&" : "?") + "studentId=" + encodeURIComponent(activeStudentId)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-extrabold text-white shadow-md shadow-indigo-600/15 transition hover:-translate-y-0.5 hover:bg-indigo-700">
                  {mission.title === "Jembatan Penjumlahan" ? "Mainkan misi ini" : "Jelajahi tempat ini"}
                  <ArrowRight className="size-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[2rem] border border-indigo-100 bg-white p-5 shadow-lg shadow-indigo-950/5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600">Enam jalur belajar</p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">Mau menjelajahi pelajaran yang mana?</h2>
            <p className="mt-1 text-sm text-slate-500">Setiap pelajaran punya keterampilan, materi singkat, dan latihan sendiri.</p>
          </div>
          <Link href="/skills" className="text-sm font-bold text-indigo-700 hover:underline">Lihat semua keterampilan</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { subject: "Matematika", label: "Matematika", detail: "Angka dan logika" },
            { subject: "Bahasa Indonesia", label: "Bahasa Indonesia", detail: "Membaca dan menulis" },
            { subject: "English", label: "English", detail: "Listen, speak, read, write" },
            { subject: "IPAS", label: "IPAS", detail: "Amati dan temukan" },
            { subject: "Pendidikan Pancasila", label: "Pancasila", detail: "Nilai dan tindakan" },
            { subject: "Seni & Budaya", label: "Seni & Budaya", detail: "Kreasi dan apresiasi" },
          ].map((item) => (
            <Link key={item.subject} href={"/skills?subject=" + encodeURIComponent(item.subject)}
              className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center transition hover:-translate-y-1 hover:border-indigo-300 hover:bg-indigo-50 hover:shadow-md">
              <SubjectIcon subject={item.subject} size={68} className="rounded-2xl" />
              <span className="mt-2 text-sm font-black text-slate-900">{item.label}</span>
              <span className="mt-1 text-[11px] leading-4 text-slate-500">{item.detail}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5 overflow-hidden rounded-[2rem] border border-amber-100 bg-gradient-to-br from-amber-50 via-orange-50 to-pink-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[.18em] text-amber-800">Pesan dari Olli</p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">Tidak apa-apa kalau belum bisa.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Kesalahan bukan kegagalan. Itu petunjuk tentang hal yang perlu kita pelajari lagi. Yang penting berani mencoba!</p>
        </div>
        <div className="grid size-20 shrink-0 place-items-center self-center rounded-3xl border border-pink-100 bg-white/80 text-pink-500 shadow-lg"><Heart className="size-10" strokeWidth={1.7} /></div>
      </section>

      <style jsx>{`
        .hub-hero { background: radial-gradient(circle at 76% 16%, rgba(56,189,248,.20), transparent 26%), linear-gradient(125deg,#171554 0%,#3730a3 48%,#075985 100%); }
        .hub-glow { position:absolute; border-radius:9999px; pointer-events:none; filter:blur(2px); }
        .hub-glow-one { width:300px;height:300px;right:-90px;top:-150px;background:rgba(255,255,255,.08); }
        .hub-glow-two { width:250px;height:250px;left:42%;bottom:-180px;background:rgba(217,70,239,.12); }
        .hub-star { position:absolute;pointer-events:none;color:rgba(255,255,255,.55); }
        .hub-star-one { right:8%;top:13%;width:34px;height:34px;animation:hub-twinkle 2.4s ease-in-out infinite; }
        .hub-star-two { left:48%;bottom:13%;width:22px;height:22px;animation:hub-twinkle 3s ease-in-out infinite reverse; }
        .owl-art-wrap { animation:hub-float 4s ease-in-out infinite; }
        .owl-bubble { position:relative;max-width:320px;border:1px solid rgba(255,255,255,.3);border-radius:18px;background:white;padding:14px 17px;color:#312e81;font-size:13px;line-height:1.6;text-align:center;box-shadow:0 14px 35px rgba(15,23,42,.18); }
        .owl-bubble:before { content:"";position:absolute;top:-7px;left:calc(50% - 7px);width:14px;height:14px;transform:rotate(45deg);background:white;border-left:1px solid rgba(255,255,255,.3);border-top:1px solid rgba(255,255,255,.3); }
        .world-choice { display:flex;align-items:center;gap:18px;width:100%;padding:20px;border-radius:28px;color:white;text-align:left;box-shadow:0 12px 30px -20px rgba(15,23,42,.65);transition:transform .2s,box-shadow .2s,outline-color .2s;position:relative;overflow:hidden; }
        .world-choice:hover { transform:translateY(-3px);box-shadow:0 22px 42px -24px rgba(15,23,42,.55); }
        .math-world { background:radial-gradient(circle at 90% 15%,rgba(255,255,255,.16),transparent 32%),linear-gradient(120deg,#075985,#4338ca); }
        .english-world { background:radial-gradient(circle at 90% 15%,rgba(255,255,255,.16),transparent 32%),linear-gradient(120deg,#047857,#4d7c0f); }
        .world-selected { outline:4px solid #fbbf24;outline-offset:3px; }
        .world-art { display:grid;place-items:center;width:112px;height:112px;flex:none;border-radius:26px;background:rgba(255,255,255,.96);padding:8px;box-shadow:0 8px 24px rgba(15,23,42,.18); }
        .world-check { margin-left:auto;display:grid;place-items:center;width:40px;height:40px;flex:none;border-radius:14px;background:rgba(255,255,255,.17); }
        .mission-card { transition:transform .2s,box-shadow .2s; }
        .mission-card:hover { transform:translateY(-4px);box-shadow:0 18px 34px -24px rgba(49,46,129,.5); }
        .mission-number { display:grid;place-items:center;width:38px;height:38px;border-radius:14px;background:#eef2ff;color:#4338ca;font-size:12px;font-weight:1000;letter-spacing:.05em; }
        .mission-icon { display:grid;place-items:center;width:58px;height:58px;border-radius:20px;background:linear-gradient(145deg,#eef2ff,#e0f2fe);color:#4338ca; }
        @keyframes hub-float { 0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-8px) rotate(1deg)} }
        @keyframes hub-twinkle { 0%,100%{opacity:.45;transform:scale(.92)}50%{opacity:1;transform:scale(1.12)} }
        @media(prefers-reduced-motion:reduce) { .owl-art-wrap,.hub-star-one,.hub-star-two{animation:none}.world-choice,.mission-card{transition:none} }
        @media(max-width:480px) { .world-choice{gap:12px;padding:15px}.world-art{width:82px;height:82px;border-radius:20px}.world-art img{width:66px;height:66px}.world-choice .text-2xl{font-size:1.15rem;line-height:1.4} }
      `}</style>
    </main>
  );
}
