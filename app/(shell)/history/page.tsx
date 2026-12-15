"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { HowToRead, LearningJournal, MasteryMap } from "@/components/kid/mastery-panels";
import { computeMastery, LEVEL_INFO } from "@/lib/mastery";
import { curriculumPathForSkill } from "@/lib/curriculum";
import { resolveActiveStudent } from "@/lib/active-student";
import Link from "next/link";
import type { ResultRow } from "@/lib/mastery";
import { AlertCircle, CheckCircle2, History } from "lucide-react";

export default function HistoryPage() {
  const [results, setResults] = useState<ResultRow[]>([]);
  const [skillNames, setSkillNames] = useState<Record<string, string>>({});
  const [noTable, setNoTable] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [student, setStudent] = useState("");
  const [students, setStudents] = useState<{ id: string; full_name: string; grade_level: number }[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [mistakes, setMistakes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [playableSkillIds, setPlayableSkillIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function fetchHistory() {
      const { data: profiles } = await supabase.from("students").select("id, full_name, grade_level").order("created_at", { ascending: true });
      setStudents(profiles || []);
      const activeProfile = await resolveActiveStudent(supabase);
      if (activeProfile) setStudent(activeProfile.id);
      // 1. Ambil riwayat nilai
      const { data: attempts, error: attemptsError } = await supabase
        .from("quiz_attempts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);
      if (attemptsError) setLoadError("Riwayat sesi gagal dimuat: " + attemptsError.message);
      if (attempts) setHistory(attempts);

      // 2. Ambil riwayat kesalahan (miskonsepsi)
      const { data: errors, error: mistakesError } = await supabase
        .from("mistakes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(15);
      if (mistakesError) setLoadError((old) => old || "Catatan kesalahan gagal dimuat: " + mistakesError.message);
        
      if (errors) setMistakes(errors);
      
      const { data: skills } = await supabase.from("skills").select("skill_id, name");
      setSkillNames(Object.fromEntries((skills || []).map((k: any) => [k.skill_id, k.name])));

      // A recommendation is shown only when the skill has a playable reviewed bank
      // or a ready curriculum unit that the quiz generator can use as a fallback.
      const playable = new Set<string>();
      for (let from = 0; from < 50000; from += 1000) {
        const { data: bank, error: bankError } = await supabase.from("questions")
          .select("skill_id").eq("quality_status", "reviewed_pass").range(from, from + 999);
        if (bankError || !bank) break;
        bank.forEach((q: { skill_id: string | null }) => { if (q.skill_id) playable.add(q.skill_id); });
        if (bank.length < 1000) break;
      }
      const { data: readyUnits, error: unitError } = await supabase.from("curriculum_unit_content")
        .select("primary_skill_id, skill_ids").eq("content_status", "ready");
      const performanceOnlySkills = new Set(["ENG-CAM-S2-LIS", "ENG-CAM-S2-SPK", "ENG-CAM-S2-WRITE"]);
      if (!unitError) (readyUnits || []).forEach((unit: any) => {
        if (unit.primary_skill_id && !performanceOnlySkills.has(unit.primary_skill_id)) playable.add(unit.primary_skill_id);
        (Array.isArray(unit.skill_ids) ? unit.skill_ids : []).forEach((id: string) => {
          if (!performanceOnlySkills.has(id)) playable.add(id);
        });
      });
      setPlayableSkillIds(playable);

      const allResults: ResultRow[] = [];
      for (let from = 0; from < 100000; from += 1000) {
        const { data: batch, error: resultError } = await supabase.from("question_results")
          .select("student_id, student_name, subject, skill_id, question_id, is_correct, created_at")
          .order("created_at", { ascending: false }).range(from, from + 999);
        if (resultError) {
          setNoTable(true);
          setLoadError((old) => old || "Rincian jawaban gagal dimuat: " + resultError.message);
          break;
        }
        allResults.push(...((batch || []) as ResultRow[]));
        if (!batch || batch.length < 1000) break;
      }
      setResults(allResults);

      setLoading(false);
    }
    fetchHistory();
  }, []);

  const shown = student ? results.filter((x) => x.student_id === student) : [];
  const shownHistory = history.filter((x) => x.student_id === student);
  const shownMistakes = mistakes.filter((x) => x.student_id === student);
  const selectedProfile = students.find((profile) => profile.id === student);
  const recommendations = computeMastery(shown)
    .filter((m) => playableSkillIds.has(m.skillId) && Boolean(skillNames[m.skillId]))
    .sort((a, b) => {
      const rank = (m: typeof a) => m.level === "perlu" ? 0 : m.dueNow ? 1 : m.level === "berkembang" ? 2 : m.level === "baru" ? 3 : 4;
      return rank(a) - rank(b) || a.recentAccuracy - b.recentAccuracy;
    })
    .slice(0, 3);

  if (loading) return <div className="p-8 text-center mt-10">Memuat riwayat...</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto mt-4 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">🏆 Riwayat Belajar</h1>
        <p className="text-muted-foreground mt-1">Pantau skor dan pelajari kembali kesalahan yang pernah dibuat.</p>
        {loadError && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">Ada masalah saat memuat data: {loadError}</p>}
      </div>

      {recommendations.length > 0 && (
        <section className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-sky-50 p-5 space-y-3">
          <div>
            <h2 className="text-xl font-black text-indigo-950">🧭 Saran Petualangan Berikutnya</h2>
            <p className="mt-1 text-sm text-indigo-800">Saran dibuat dari hasil latihan. Tidak ada batas waktu atau hukuman jika jawaban salah.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((m) => {
              const info = LEVEL_INFO[m.level];
              const label = skillNames[m.skillId] || m.skillId;
              const reason = m.level === "perlu" ? "Perlu latihan tambahan" : m.dueNow ? "Waktunya mengulang" : m.level === "baru" ? "Mulai kenali materi" : "Lanjutkan latihan";
              const href = "/analytics/quiz?subject=" + encodeURIComponent(m.subject) + "&skill=" + encodeURIComponent(m.skillId) + "&count=10&student=" + encodeURIComponent(selectedProfile?.full_name || "") + "&studentId=" + encodeURIComponent(student) + "&level=" + curriculumPathForSkill(m.skillId) + "&mode=pintar";
              return (
                <article key={m.subject + m.skillId} className="rounded-2xl border border-indigo-100 bg-white p-4">
                  <p className="text-xs font-bold text-indigo-700">{m.subject}</p>
                  <h3 className="mt-1 font-bold text-slate-900">{label}</h3>
                  <p className="mt-2 text-sm text-slate-600">{info.emoji} {reason} · {m.recentAccuracy}% dari {m.recentCount} soal terakhir</p>
                  <Link href={href} className="mt-3 inline-flex w-full justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white">Mulai latihan santai →</Link>
                </article>
              );
            })}
          </div>
        </section>
      )}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-2">
          <h2 className="text-xl font-bold text-foreground">🧭 Peta Materi per Mapel</h2>
          {students.length > 0 && (
            <select aria-label="Pilih profil anak" value={student} onChange={(e) => setStudent(e.target.value)} className="rounded-2xl border bg-card px-3 py-2 text-sm">
              {students.map((profile) => <option key={profile.id} value={profile.id}>{profile.full_name} · Kelas {profile.grade_level}</option>)}
            </select>
          )}
        </div>
        <HowToRead />
        {noTable ? (
          <p className="rounded-3xl bg-amber-100 p-4 text-amber-800">Rincian jawaban belum dapat dibaca dari database. Pesan kesalahan di atas menunjukkan penyebab teknisnya; jangan anggap ini berarti belum ada aktivitas belajar.</p>
        ) : shown.length === 0 ? (
          <p className="rounded-3xl bg-card p-6 text-center text-muted-foreground">Belum ada rincian jawaban per soal. Setelah misi selesai dan penyimpanan berhasil, peta penguasaan keterampilan akan muncul di sini.</p>
        ) : (
          <MasteryMap rows={shown} skillNames={skillNames} />
        )}
      </section>

      {shown.length > 0 && (
        <section className="space-y-4">
          <h2 className="border-b pb-2 text-xl font-bold text-foreground">📔 Jurnal Belajar (7 hari belajar terakhir)</h2>
          <LearningJournal rows={shown} skillNames={skillNames} />
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* KOLOM KIRI: Riwayat Skor */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b pb-2">
            <History className="text-primary" />
            <h2 className="text-xl font-bold text-foreground">Sesi Latihan Terakhir</h2>
          </div>
          
          <div className="bg-card border rounded-3xl shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted border-b">
                  <th className="p-4 font-semibold text-muted-foreground text-sm">Tanggal</th>
                  <th className="p-4 font-semibold text-muted-foreground text-sm">Mapel</th>
                  <th className="p-4 font-semibold text-muted-foreground text-sm">Skor</th>
                </tr>
              </thead>
              <tbody>
                {shownHistory.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center text-muted-foreground">Belum ada riwayat.</td>
                  </tr>
                ) : (
                  shownHistory.map((h, i) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-muted">
                      <td className="p-4 text-foreground text-sm">{new Date(h.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td>
                      <td className="p-4 font-medium text-foreground text-sm">{h.subject}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${h.score_pct >= 80 ? 'bg-green-100 text-green-700' : (h.score_pct >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700')}`}>
                          {h.score_pct}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* KOLOM KANAN: Analisis Kesalahan (Miskonsepsi) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b pb-2">
            <AlertCircle className="text-red-500" />
            <h2 className="text-xl font-bold text-foreground">Analisis Kesalahan Terakhir</h2>
          </div>
          
          <div className="space-y-3">
            {shownMistakes.length === 0 ? (
              <div className="bg-green-50 border border-green-200 text-green-700 p-6 rounded-3xl flex items-center gap-3">
                <CheckCircle2 size={32} />
                <p className="font-medium">Luar biasa! Belum ada kesalahan yang tercatat. Pertahankan!</p>
              </div>
            ) : (
              shownMistakes.map((m, i) => (
                <div key={i} className="bg-card border-l-4 border-l-red-500 p-4 rounded-r-xl shadow-sm">
                  <p className="font-medium text-foreground text-sm mb-3">{m.question_prompt}</p>
                  <div className="flex flex-col gap-1 text-xs">
                    <p className="text-muted-foreground">Mapel: <span className="font-semibold text-foreground">{m.subject}</span></p>
                    <p className="text-red-600">Jawaban Anak: <span className="font-bold">{m.wrong_answer}</span></p>
                    <p className="text-green-600">Jawaban Benar: <span className="font-bold">{m.correct_answer}</span></p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
