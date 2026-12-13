"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type World = "math" | "english";
type UnlockState = { answered: number; accuracy: number; nextQuestionCount: number; loading: boolean };

const missions = {
  math: [
    { icon: "🔢", title: "Hutan Angka", detail: "Pilih keterampilan dari katalog, lalu langsung mulai latihan.", level: "Pilih keterampilan", href: "/skills?subject=Matematika" },
    { icon: "➕", title: "Jembatan Penjumlahan", detail: "Mainkan 10 soal penjumlahan sampai 20 yang sudah tersedia di bank soal.", level: "MISI SIAP DIMAINKAN", href: "/analytics/quiz?subject=Matematika&skill=MTH-04&count=10&student=Banafsha&level=buku&mode=pintar" },
    { icon: "🧩", title: "Gua Teka-Teki", detail: "Pilih keterampilan pola, bentuk, dan logika dari katalog.", level: "Pilih keterampilan", href: "/skills?subject=Matematika" },
  ],
  english: [
    { icon: "🔤", title: "Kebun Kosakata", detail: "Pilih kosakata dari katalog dan mulai bermain.", level: "Pilih keterampilan", href: "/skills?subject=English" },
    { icon: "🎧", title: "Danau Mendengar", detail: "Pilih keterampilan mendengar dari katalog.", level: "Pilih keterampilan", href: "/skills?subject=English" },
    { icon: "💬", title: "Desa Percakapan", detail: "Pilih keterampilan percakapan dari katalog.", level: "Pilih keterampilan", href: "/skills?subject=English" },
  ],
};

export default function AdventurePage() {
  const [world, setWorld] = useState<World>("math");
  const [gameStats, setGameStats] = useState({ xp: 0, stars: 0, missions: 0 });
  const [unlockState, setUnlockState] = useState<UnlockState>({ answered: 0, accuracy: 0, nextQuestionCount: 0, loading: true });
  useEffect(() => {
    let active = true;
    async function loadProgress() {
      const { data, error } = await supabase
        .from("quiz_attempts")
        .select("correct_count, total_questions")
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
    async function loadMasteryGate() {
      const [result, nextBank] = await Promise.all([
        supabase.from("question_results").select("is_correct, created_at").eq("student_name", "Banafsha").eq("subject", "Matematika").eq("skill_id", "MTH-04").order("created_at", { ascending: false }).limit(10),
        supabase.from("questions").select("id", { count: "exact", head: true }).eq("subject", "Matematika").eq("skill_id", "MTH-06"),
      ]);
      if (!active) return;
      const rows = result.data || [];
      const answered = rows.length;
      const accuracy = answered ? Math.round(rows.filter((row) => row.is_correct).length / answered * 100) : 0;
      setUnlockState({ answered, accuracy, nextQuestionCount: nextBank.count || 0, loading: false });
    }
    loadMasteryGate();
    return () => { active = false; };
  }, []);
  const playerLevel = Math.floor(gameStats.xp / 100) + 1;
  const levelProgress = gameStats.xp % 100;
  const [owlMessage, setOwlMessage] = useState("Hai, penjelajah! Aku Olli. Kita belajar sedikit demi sedikit, ya. Pilih satu misi untuk memulai!");
  const [cheer, setCheer] = useState(false);

  const chooseWorld = (next: World) => {
    setWorld(next);
    setCheer(false);
    setOwlMessage(next === "math"
      ? "Asyik! Kita akan menjelajahi Pulau Matematika. Mulai dari misi yang paling mudah, ya!"
      : "Wonderful! Kita akan masuk ke Hutan Bahasa Inggris. Tidak perlu takut salah, kita belajar bersama!");
  };

  return (
    <main className="adventure-hub mx-auto w-full max-w-6xl space-y-7 px-4 py-6 sm:px-7 sm:py-9">
      <section className="hub-hero relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl sm:p-9">
        <span className="hub-spark spark-a">✦</span><span className="hub-spark spark-b">✧</span><span className="hub-cloud cloud-a">☁</span>
        <div className="relative z-10 grid gap-7 md:grid-cols-[1.2fr_.8fr] md:items-center">
          <div>
            <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-extrabold tracking-widest">🌈 BANAFSHA LEARNING ADVENTURE</span>
            <p className="mt-5 text-sm font-semibold text-white/80">Selamat datang, Penjelajah!</p>
            <h1 className="mt-2 max-w-xl text-4xl font-black leading-tight sm:text-5xl">Belajar jadi <span className="text-amber-300">petualangan</span> yang seru!</h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-white/85 sm:text-base">Pilih dunia, jalankan misi, temukan hal baru. Setiap usaha adalah kemajuan. Kamu pasti bisa!</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#pilih-dunia" className="rounded-2xl bg-amber-300 px-5 py-3 text-sm font-black text-indigo-950 shadow-lg transition hover:-translate-y-1 hover:bg-amber-200">Pilih petualangan ↓</a>
              <Link href="/history" className="rounded-2xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20">🏅 Prestasiku</Link>
            </div>
          </div>
          <div className="owl-stage mx-auto flex w-full max-w-xs flex-col items-center">
            <div className="owl-character" aria-label="Olli si burung hantu">🦉<span className="owl-glint">✨</span></div>
            <div className="owl-name">OLLI <span>• TEMAN BELAJAR</span></div>
            <div className="owl-bubble mt-4">{owlMessage}</div>
            <button onClick={() => { setCheer(true); setOwlMessage("Yeay! Aku percaya kamu bisa! Tarik napas, baca soal pelan-pelan, lalu coba jawab. Aku temani!"); }} className="mt-3 rounded-full bg-white/15 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-white/25">{cheer ? "💜 Semangat terus!" : "👋 Sapa Olli"}</button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 rounded-[1.75rem] border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-violet-50 p-4 shadow-sm sm:grid-cols-3 sm:p-5">
        <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-violet-100 text-2xl">⚡</span><div><p className="text-xs font-bold uppercase tracking-wider text-violet-700">XP petualangan</p><p className="text-2xl font-black text-slate-900">{gameStats.xp.toLocaleString("id-ID")} XP</p></div></div>
        <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-amber-100 text-2xl">⭐</span><div><p className="text-xs font-bold uppercase tracking-wider text-amber-700">Bintang terkumpul</p><p className="text-2xl font-black text-slate-900">{gameStats.stars}</p></div></div>
        <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-sky-100 text-2xl">🏅</span><div><p className="text-xs font-bold uppercase tracking-wider text-sky-700">Level {playerLevel} · Misi dicoba</p><p className="text-2xl font-black text-slate-900">{gameStats.missions} misi</p></div></div>
        <div className="sm:col-span-3"><div className="mb-1 flex justify-between text-xs font-bold text-slate-600"><span>Menuju Level {playerLevel + 1}</span><span>{levelProgress}/100 XP</span></div><div className="h-3 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-600 transition-all" style={{ width: levelProgress + "%" }} /></div></div>
      </section>

      <section id="pilih-dunia" className="space-y-4">
        <div><p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Langkah pertama</p><h2 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl">Dunia mana yang ingin kamu jelajahi?</h2><p className="mt-2 text-sm text-slate-500">Pilih salah satu. Kamu bisa kembali dan berganti dunia kapan saja.</p></div>
        <div className="grid gap-4 md:grid-cols-2">
          <button onClick={() => chooseWorld("math")} aria-pressed={world === "math"} className={`world-choice math-world ${world === "math" ? "world-selected" : ""}`}>
            <span className="world-emoji">🔢</span><span className="block text-left"><span className="block text-xl font-black">Pulau Matematika</span><span className="mt-1 block text-sm text-white/85">Angka, hitungan, pola, dan teka-teki.</span></span><span className="world-check">{world === "math" ? "✓" : "＋"}</span>
          </button>
          <button onClick={() => chooseWorld("english")} aria-pressed={world === "english"} className={`world-choice english-world ${world === "english" ? "world-selected" : ""}`}>
            <span className="world-emoji">🔤</span><span className="block text-left"><span className="block text-xl font-black">Hutan Bahasa Inggris</span><span className="mt-1 block text-sm text-white/85">Kosakata, mendengar, dan percakapan.</span></span><span className="world-check">{world === "english" ? "✓" : "＋"}</span>
          </button>
        </div>
      </section>

      <section className="mission-map rounded-[2rem] border border-indigo-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Peta perjalananmu</p><h2 className="mt-1 text-2xl font-black text-slate-900">{world === "math" ? "🗺️ Rute Pulau Matematika" : "🌳 Rute Hutan Bahasa Inggris"}</h2><p className="mt-1 text-sm text-slate-500">Pilih satu tempat untuk melihat materi dan latihan yang tersedia.</p></div>
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-800">3 TEMPAT MENUNGGU</span>
        </div>
        <div className="mission-path mt-7 grid gap-4 md:grid-cols-3">
          {missions[world].map((mission, index) => {
            const isNextMathMission = false;
            const hasMastery = unlockState.answered >= 5 && unlockState.accuracy >= 70;
            const hasNextBank = unlockState.nextQuestionCount > 0;
            const isLocked = isNextMathMission && (unlockState.loading || !hasMastery || !hasNextBank);
            const gateText = unlockState.loading
              ? "Memeriksa kemajuan..."
              : !hasMastery
                ? `Butuh 5 jawaban Jembatan Penjumlahan dan ketepatan minimal 70%. Saat ini ${unlockState.answered}/5 · ${unlockState.accuracy}%.`
                : !hasNextBank
                  ? "Materi tantangan berikutnya sedang disiapkan."
                  : "Terbuka! Kamu siap mencoba tantangan berikutnya.";
            return (
            <article key={mission.title} className={`mission-card relative rounded-3xl border p-5 ${isLocked ? "border-slate-200 bg-slate-100/80" : "border-slate-200 bg-gradient-to-b from-white to-indigo-50/70"}`}>
              <div className="flex items-center justify-between"><span className="mission-number">{index + 1}</span><span className="text-4xl">{isLocked ? "🔒" : mission.icon}</span></div>
              <p className="mt-5 text-[11px] font-black uppercase tracking-widest text-indigo-600">{isNextMathMission ? (isLocked ? "TERKUNCI · BUTUH PENGUASAAN" : "MISI TERBUKA") : mission.level}</p>
              <h3 className="mt-1 text-lg font-black text-slate-900">{mission.title}</h3>
              <p className="mt-2 min-h-10 text-sm leading-5 text-slate-600">{mission.detail}</p>
              {isNextMathMission && <div className="mt-3 rounded-xl bg-white/80 p-3 text-xs leading-5 text-slate-600"><p className="font-bold text-slate-800">{gateText}</p>{!unlockState.loading && <p className="mt-1">Penguasaan materi: {unlockState.accuracy}% · Soal lanjutan tersedia: {unlockState.nextQuestionCount}</p>}</div>}
              {isLocked
                ? <button type="button" disabled className="mt-5 inline-flex w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-300 px-4 py-3 text-sm font-extrabold text-slate-600">🔒 Selesaikan misi sebelumnya</button>
                : <Link href={mission.href} className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-indigo-700">{mission.title === "Jembatan Penjumlahan" ? "▶ Mainkan misi ini" : "Jelajahi tempat ini →"}</Link>}
            </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[2rem] bg-gradient-to-r from-amber-50 via-orange-50 to-pink-50 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-xs font-black uppercase tracking-widest text-amber-700">Pesan dari Olli</p><h2 className="mt-1 text-xl font-black text-slate-900">Tidak apa-apa kalau belum bisa.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Kesalahan bukan kegagalan. Itu petunjuk tentang hal yang perlu kita pelajari lagi. Yang penting berani mencoba!</p></div>
          <div className="text-6xl" aria-hidden="true">💖</div>
        </div>
      </section>

      <style jsx>{`
        .hub-hero{background:radial-gradient(circle at 82% 22%,rgba(251,191,36,.28),transparent 24%),linear-gradient(125deg,#312e81 0%,#4f46e5 48%,#0e7490 100%)}
        .hub-spark,.hub-cloud{position:absolute;pointer-events:none;color:rgba(255,255,255,.55)}
        .spark-a{top:12%;right:9%;font-size:2.5rem;animation:twinkle 2.4s ease-in-out infinite}
        .spark-b{top:65%;left:48%;font-size:2rem;animation:twinkle 3s ease-in-out infinite reverse}
        .cloud-a{top:7%;left:44%;font-size:4rem;opacity:.25}
        .owl-stage{min-height:300px}
        .owl-character{position:relative;display:grid;place-items:center;width:174px;height:174px;border-radius:9999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);font-size:7rem;box-shadow:inset 0 0 35px rgba(255,255,255,.12);animation:owl-float 3.8s ease-in-out infinite}
        .owl-glint{position:absolute;right:12px;top:12px;font-size:2rem;animation:twinkle 2s infinite}
        .owl-name{margin-top:12px;font-size:12px;font-weight:1000;letter-spacing:.22em}.owl-name span{font-size:9px;letter-spacing:.1em;color:rgba(255,255,255,.7)}
        .owl-bubble{position:relative;max-width:290px;border-radius:18px;background:white;padding:13px 16px;color:#312e81;font-size:13px;line-height:1.55;text-align:center;box-shadow:0 12px 30px rgba(15,23,42,.15)}
        .owl-bubble:before{content:"";position:absolute;top:-7px;left:calc(50% - 7px);width:14px;height:14px;transform:rotate(45deg);background:white}
        .world-choice{display:flex;align-items:center;gap:16px;width:100%;padding:22px;border-radius:24px;color:white;text-align:left;box-shadow:0 10px 24px -18px rgba(15,23,42,.5);transition:transform .2s,box-shadow .2s;position:relative;overflow:hidden}
        .world-choice:hover{transform:translateY(-3px);box-shadow:0 18px 30px -18px rgba(15,23,42,.5)}
        .math-world{background:linear-gradient(115deg,#0369a1,#4f46e5)}.english-world{background:linear-gradient(115deg,#047857,#65a30d)}
        .world-selected{outline:4px solid #fbbf24;outline-offset:3px}
        .world-emoji{display:grid;place-items:center;width:66px;height:66px;flex:none;border-radius:20px;background:rgba(255,255,255,.16);font-size:2.5rem}
        .world-check{margin-left:auto;display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:50%;background:rgba(255,255,255,.2);font-weight:900}
        .mission-card{transition:transform .2s,box-shadow .2s}.mission-card:hover{transform:translateY(-4px);box-shadow:0 16px 30px -22px rgba(49,46,129,.55)}
        .mission-number{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#e0e7ff;color:#3730a3;font-size:13px;font-weight:900}
        @keyframes owl-float{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-11px) rotate(2deg)}}
        @keyframes twinkle{0%,100%{opacity:.45;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}
        @media(prefers-reduced-motion:reduce){.owl-character,.owl-glint,.spark-a,.spark-b{animation:none}.world-choice,.mission-card{transition:none}}
      `}</style>
    </main>
  );
}
