"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ScoreBars, ScoreLegend, TrendLine } from "@/components/kid/charts";
import { HowToRead, MasteryMap, MasterySummary } from "@/components/kid/mastery-panels";
import { SubjectIcon } from "@/components/kid/subject-icon";
import { skillLabel } from "@/lib/skill-label";
import { LEVEL_INFO, computeMastery, dayKey, percentOf, type ResultRow } from "@/lib/mastery";
import { resolveActiveStudent } from "@/lib/active-student";

type LearningEvidenceRow = { id: string; evidence_type: string; subject: string; title: string; description: string | null; score: number | null; confidence: string; observed_at: string };
type SkillNameRow = { skill_id: string; name: string };

type Attempt = { student_id: string; student_name: string; subject: string | null; total_questions: number; correct_count: number; score_pct: number; created_at: string };

export default function ReportPage() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [evidence, setEvidence] = useState<LearningEvidenceRow[]>([]);
  const [skillNames, setSkillNames] = useState<Record<string, string>>({});
  const [student, setStudent] = useState("");
  const [students, setStudents] = useState<{ id: string; full_name: string; grade_level: number }[]>([]);
  const [noTable, setNoTable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<{ student_id: string; student_name: string; note: string; created_at: string }[]>([]);
  const [noteText, setNoteText] = useState("");
  const [flagged, setFlagged] = useState<{ id: string; prompt: string }[]>([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function load() {
      const { data: profiles } = await supabase.from("students").select("id, full_name, grade_level").order("created_at", { ascending: true });
      setStudents(profiles || []);
      const activeProfile = await resolveActiveStudent(supabase);
      if (activeProfile) setStudent(activeProfile.id);
      const allAttempts: Attempt[] = [];
      for (let from = 0; from < 100000; from += 1000) {
        const { data: batch, error: attemptsError } = await supabase.from("quiz_attempts").select("*")
          .order("created_at", { ascending: false }).range(from, from + 999);
        if (attemptsError) { setLoadError("Riwayat sesi gagal dibaca: " + attemptsError.message); break; }
        allAttempts.push(...((batch || []) as Attempt[]));
        if (!batch || batch.length < 1000) break;
      }
      setAttempts(allAttempts);
      const { data: sk, error: skillsError } = await supabase.from("skills").select("skill_id, name");
      if (skillsError) setLoadError((old) => old || "Katalog keterampilan gagal dibaca: " + skillsError.message);
      setSkillNames(Object.fromEntries((sk || []).map((k: SkillNameRow) => [k.skill_id, k.name])));
      const allResults: ResultRow[] = [];
      for (let from = 0; from < 100000; from += 1000) {
        const { data: batch, error: resultError } = await supabase.from("question_results")
          .select("student_id, student_name, subject, skill_id, question_id, is_correct, created_at")
          .order("created_at", { ascending: false }).range(from, from + 999);
        if (resultError) {
          setNoTable(true);
          setLoadError((old) => old || "Rincian jawaban gagal dibaca: " + resultError.message);
          break;
        }
        allResults.push(...((batch || []) as ResultRow[]));
        if (!batch || batch.length < 1000) break;
      }
      setResults(allResults);
      const nt = await supabase.from("learning_notes").select("student_id, student_name, note, created_at").order("created_at", { ascending: false }).limit(100);
      if (nt.error) setLoadError((old) => old || "Catatan orang tua gagal dibaca: " + nt.error.message);
      else setNotes((nt.data || []) as typeof notes);
      const fl = await supabase.from("question_flags").select("question_id").limit(200);
      const ids = [...new Set((fl.error ? [] : fl.data || []).map((f: { question_id: string }) => f.question_id))].slice(0, 100);
      if (ids.length > 0) {
        const qs = await supabase.from("questions").select("id, prompt").in("id", ids);
        setFlagged(((qs.data || []) as { id: string; prompt: string }[]));
      }
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    let active = true;
    async function loadEvidence() {
      if (!student) { setEvidence([]); return; }
      const { data, error } = await supabase.from("learning_evidence")
        .select("id,evidence_type,subject,title,description,score,confidence,observed_at")
        .eq("student_id", student).order("observed_at", { ascending: false }).limit(100);
      if (!active) return;
      if (!error) setEvidence(data || []);
      else setLoadError((old) => old || "Portofolio belum dapat dimuat: " + error.message);
    }
    loadEvidence();
    return () => { active = false; };
  }, [student]);

  if (loading) return <div className="mt-10 p-8 text-center">Menyusun laporan...</div>;

  const selectedProfile = students.find((profile) => profile.id === student);
  const name = selectedProfile?.full_name || "";
  const myAttempts = attempts.filter((x) => x.student_id === student);
  const myResults = results.filter((x) => x.student_id === student);

  // Per-question answer records are the source of truth for accuracy and mastery.
  // Session summaries are shown separately and may differ if a session was interrupted.
  const totalQ = myResults.length;
  const totalOk = myResults.filter((x) => x.is_correct).length;
  const masteries = computeMastery(myResults);
  const weak = masteries.filter((m) => m.level === "perlu").sort((a, b) => a.recentAccuracy - b.recentAccuracy);
  const strong = masteries.filter((m) => m.level === "dikuasai");
  const due = masteries.filter((m) => m.dueNow && m.level !== "baru");
  const nm = (id: string) => skillLabel(id, skillNames);

  // Akurasi mapel dan tren harian dihitung dari setiap jawaban tersimpan,
  // bukan agregat sesi, sehingga angka selaras dengan peta penguasaan.
  const bySubject = new Map<string, { c: number; t: number; n: number }>();
  myResults.forEach((x) => {
    if (!x.subject || x.subject === "ALL") return;
    const v = bySubject.get(x.subject) ?? { c: 0, t: 0, n: 0 };
    v.c += x.is_correct ? 1 : 0;
    v.t += 1;
    bySubject.set(x.subject, v);
  });
  myAttempts.forEach((x) => {
    if (!x.subject || x.subject === "ALL") return;
    const v = bySubject.get(x.subject) ?? { c: 0, t: 0, n: 0 };
    v.n += 1;
    bySubject.set(x.subject, v);
  });

  // Perkembangan harian (14 hari belajar terakhir): persen jawaban benar per hari.
  const perDay = new Map<string, { c: number; t: number }>();
  myResults.forEach((x) => {
    const k = dayKey(new Date(x.created_at));
    const v = perDay.get(k) ?? { c: 0, t: 0 };
    v.c += x.is_correct ? 1 : 0;
    v.t += 1;
    perDay.set(k, v);
  });
  const dayKeys = [...perDay.keys()].sort().slice(-14);
  const points = dayKeys.map((k) => {
    const v = perDay.get(k)!;
    return { label: new Date(k + "T12:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "numeric" }), pct: percentOf(v.c, v.t), note: v.c + " dari " + v.t + " soal benar" };
  });
  const last8 = [...myAttempts].slice(0, 8).reverse();

  return (
    <main className="mx-auto mt-2 w-full min-w-0 max-w-5xl space-y-6 overflow-x-clip p-0 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="break-words text-2xl font-bold sm:text-3xl">📄 Laporan Perkembangan Belajar</h1>
          <p className="text-muted-foreground">Ringkasan untuk orang tua. Dibuat {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}.</p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 print:hidden">
          {students.length > 0 && (
            <select aria-label="Pilih profil anak" value={student} onChange={(e) => setStudent(e.target.value)} className="w-full min-w-0 max-w-full rounded-2xl border bg-card px-3 py-2 text-sm sm:w-auto">
              {students.map((profile) => (
                <option key={profile.id} value={profile.id}>{profile.full_name} · Kelas {profile.grade_level}</option>
              ))}
            </select>
          )}
          <button onClick={() => window.print()} className="rounded-full bg-primary px-5 py-2 font-bold text-primary-foreground hover:opacity-90">🖨️ Cetak</button>
        </div>
      </div>
      {name && <p className="text-lg font-bold">Nama: {name}</p>}
      {loadError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">Database melaporkan masalah: {loadError}</p>}

      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {[
          { l: "Sesi latihan", v: String(myAttempts.length) },
          { l: "Soal dijawab", v: String(totalQ) },
          { l: "Soal benar", v: totalOk + " (" + percentOf(totalOk, totalQ) + "%)" },
          { l: "Materi dikuasai", v: strong.length + " dari " + masteries.length },
          { l: "Bukti belajar / portofolio", v: String(evidence.length) },
        ].map((k) => (
          <div key={k.l} className="min-w-0 rounded-2xl bg-card p-4 text-center shadow-sm sm:rounded-3xl">
            <p className="break-words text-sm font-medium text-muted-foreground">{k.l}</p>
            <p className="break-words text-xl font-bold text-primary sm:text-2xl">{k.v}</p>
          </div>
        ))}
      </div>

      <section className="min-w-0 rounded-2xl bg-card p-4 shadow-sm sm:rounded-3xl sm:p-6">
        <h2 className="text-xl font-bold">Portofolio dan bukti belajar</h2>
        {evidence.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Belum ada bukti aktivitas non-kuis yang tercatat untuk profil ini.</p> : (
          <div className="mt-3 space-y-2">{evidence.slice(0, 10).map((item) => <article key={item.id} className="rounded-xl border p-3"><div className="flex flex-wrap justify-between gap-2"><strong className="text-sm">{item.title}</strong><span className="text-xs text-muted-foreground">{new Date(item.observed_at).toLocaleDateString("id-ID")}</span></div><p className="mt-1 text-xs text-muted-foreground">{item.evidence_type} · {item.subject}{item.score == null ? "" : ` · ${item.score}/100`}</p>{item.description && <p className="mt-2 text-sm">{item.description}</p>}</article>)}</div>
        )}
      </section>

      <section className="rounded-3xl bg-card p-6 shadow-sm">
        <h2 className="text-xl font-bold">📈 Perkembangan per hari belajar</h2>
        <p className="mb-3 text-sm text-muted-foreground">Tiap titik = persen soal benar pada hari itu (semua mapel digabung). Garis putus-putus = target 80%.</p>
        {points.length > 0 ? <TrendLine points={points} /> : <p className="py-6 text-center text-muted-foreground">Belum ada data latihan.</p>}
      </section>

      {last8.length > 0 && (
        <section className="rounded-3xl bg-card p-6 shadow-sm">
          <h2 className="text-xl font-bold">📊 8 latihan terakhir</h2>
          <p className="mb-3 text-sm text-muted-foreground">Persen = soal benar dibagi jumlah soal di latihan itu.</p>
          <ScoreBars items={last8.map((x) => ({ label: new Date(x.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }), sub: <SubjectIcon subject={x.subject ?? ""} size={26} className="rounded-md" />, pct: x.score_pct, note: (x.subject ?? "Campuran") + ": " + x.correct_count + " dari " + x.total_questions + " benar" }))} />
          <ScoreLegend />
        </section>
      )}

      <section className="min-w-0 rounded-3xl bg-card p-4 shadow-sm sm:p-6">
        <h2 className="mb-3 text-lg font-bold sm:text-xl">📚 Ringkasan per mata pelajaran</h2>
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
          {[...bySubject.entries()].map(([subject, v]) => {
            const ms = masteries.filter((m) => m.subject === subject);
            return (
              <article key={subject} className="min-w-0 rounded-2xl border bg-background p-3">
                <div className="flex min-w-0 items-center gap-2 border-b pb-2">
                  <SubjectIcon subject={subject} size={26} className="shrink-0 rounded-md" />
                  <h3 className="min-w-0 break-words font-bold">{subject}</h3>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-xs text-muted-foreground">Latihan</dt><dd className="font-bold">{v.n}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Soal benar</dt><dd className="font-bold">{v.c} dari {v.t}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Persen benar</dt><dd className="font-bold">{percentOf(v.c, v.t)}%</dd></div>
                  <div><dt className="text-xs text-muted-foreground">🌟 Dikuasai</dt><dd className="font-bold">{ms.filter((m) => m.level === "dikuasai").length}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">🚀 Berkembang</dt><dd className="font-bold">{ms.filter((m) => m.level === "berkembang").length}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">💪 Perlu pendalaman</dt><dd className="font-bold">{ms.filter((m) => m.level === "perlu").length}</dd></div>
                </dl>
              </article>
            );
          })}
          {bySubject.size === 0 && <p className="text-sm text-muted-foreground">Belum ada data latihan per mata pelajaran.</p>}
        </div>
      </section>

      {noTable ? (
        <p className="rounded-3xl bg-amber-100 p-4 text-amber-800">Rincian per materi belum aktif. Database BANAFSHA Learning 2.0 perlu disiapkan dengan mengikuti docs/PANDUAN-SETUP-SUPABASE-BANAFSHA.md.</p>
      ) : masteries.length === 0 ? (
        <p className="rounded-3xl bg-card p-6 text-center text-muted-foreground">Rincian per materi muncul setelah latihan berikutnya.</p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-xl font-bold">🧭 Penguasaan materi</h2>
            <div className="rounded-3xl bg-card p-5 shadow-sm"><MasterySummary masteries={masteries} /></div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-3xl bg-green-100 p-5 text-green-900">
                <h3 className="font-bold">🌟 Sudah dikuasai</h3>
                <p className="mt-1 text-sm">{strong.length > 0 ? strong.map((m) => nm(m.skillId)).join(", ") : "Belum ada. Terus berlatih."}</p>
              </div>
              <div className="rounded-3xl bg-rose-100 p-5 text-rose-900">
                <h3 className="font-bold">💪 Perlu pendampingan</h3>
                <p className="mt-1 text-sm">
                  {weak.length > 0 ? weak.map((m) => nm(m.skillId) + " (" + m.recentAccuracy + "%)").join(", ") : "Tidak ada saat ini."}
                </p>
              </div>
              <div className="rounded-3xl bg-amber-100 p-5 text-amber-900">
                <h3 className="font-bold">⏰ Jadwal mengulang</h3>
                <p className="mt-1 text-sm">{due.length > 0 ? due.slice(0, 6).map((m) => nm(m.skillId)).join(", ") : "Belum ada yang jatuh tempo."}</p>
              </div>
            </div>
            {weak.length > 0 && (
              <div className="rounded-3xl bg-primary/10 p-5">
                <h3 className="font-bold">👨‍👩‍👧 Saran untuk orang tua</h3>
                <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
                  {weak.slice(0, 3).map((m) => (
                    <li key={m.skillId}>
                      <b>{nm(m.skillId)}</b>: ajak berlatih 10 soal, 2-3 kali seminggu, dengan Latihan Pintar. Bacakan penjelasan jawaban yang salah, lalu minta anak menjelaskan kembali.
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <section className="space-y-3">
            <h2 className="text-xl font-bold">📋 Rincian per mapel</h2>
            <MasteryMap rows={myResults} skillNames={skillNames} />
          </section>
        </>
      )}

      <section className="space-y-3 print:break-inside-avoid">
        <h2 className="text-xl font-bold">📝 Catatan Orang Tua</h2>
        <div className="space-y-2 rounded-3xl bg-card p-5 shadow-sm">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            rows={3}
            placeholder="Contoh: Hari ini masih bingung perkalian 3. Besok diulang pakai kelereng."
            className="w-full rounded-2xl border bg-background p-3 text-sm print:hidden"
          />
          <button
            type="button"
            disabled={!noteText.trim() || !name}
            onClick={async () => {
              const { error } = await supabase.from("learning_notes").insert({ student_id: student, student_name: name, note: noteText.trim() });
              if (error) {
                alert("Catatan belum bisa disimpan. Periksa apakah migrasi database BANAFSHA Learning 2.0 sudah dijalankan sesuai panduan setup.");
                return;
              }
              setNotes([{ student_id: student, student_name: name, note: noteText.trim(), created_at: new Date().toISOString() }, ...notes]);
              setNoteText("");
            }}
            className="rounded-full bg-primary px-5 py-2 font-bold text-primary-foreground disabled:opacity-50 print:hidden"
          >
            Simpan catatan
          </button>
          {notes.filter((n) => n.student_id === student).slice(0, 8).map((n, i) => (
            <p key={i} className="rounded-2xl bg-muted p-3 text-sm">
              <b>{new Date(n.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}:</b> {n.note}
            </p>
          ))}
        </div>
      </section>

      {flagged.length > 0 && (
        <section className="space-y-3 print:hidden">
          <h2 className="text-xl font-bold">🚩 Soal yang ditandai aneh ({flagged.length})</h2>
          <div className="space-y-2 rounded-3xl bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Soal ini tidak muncul lagi di latihan dan cetak. Periksa, lalu hapus dari bank soal lewat Supabase kalau memang salah.</p>
            {flagged.map((f) => (
              <p key={f.id} className="rounded-2xl bg-muted p-3 text-sm">{f.prompt}</p>
            ))}
          </div>
        </section>
      )}

      <HowToRead />
      <p className="text-xs text-muted-foreground print:block">
        Tingkat: {Object.values(LEVEL_INFO).map((l: { emoji: string; label: string }) => l.emoji + " " + l.label).join(" • ")}. Laporan ini dihitung otomatis dari jawaban anak dan bukan pengganti penilaian guru.
      </p>
    </main>
  );
}
