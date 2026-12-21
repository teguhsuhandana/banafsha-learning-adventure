"use client";

import type { SupabaseRow } from "@/lib/supabase-row";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Loader2, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SubjectIcon } from "@/components/kid/subject-icon";
import { computeMastery, LEVEL_INFO, type ResultRow } from "@/lib/mastery";
import { resolveActiveStudent } from "@/lib/active-student";
import { curriculumBandLabel, getCurriculumBand, type CurriculumPath } from "@/lib/curriculum";

const KID_COLORS = [
  "var(--kid-pink)", "var(--kid-blue)", "var(--kid-green)",
  "var(--kid-yellow)", "var(--kid-purple)", "var(--kid-orange)",
];

type SkillRow = {
  skill_id: string;
  subject: string;
  name: string;
  domain: string | null;
  grade_level: number | null;
  questionCount: number;
  mastery?: ReturnType<typeof computeMastery>[number];
};

export default function SkillsPage() {
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [pathFilter, setPathFilter] = useState<CurriculumPath>("inti");
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchSkills() {
      setLoading(true);
      const requestedSubject = new URLSearchParams(window.location.search).get("subject");
      if (active) setSubjectFilter(requestedSubject);
      const child = await resolveActiveStudent(supabase);
      if (!child) {
        if (active) {
          setErrorText("Pilih profil anak terlebih dahulu melalui menu Latihan Interaktif.");
          setLoading(false);
        }
        return;
      }
      if (active) {
        setStudentName(child.full_name);
        setStudentId(child.id);
      }

      const { data: skillData, error: skillError } = await supabase.from("skills")
        .select("skill_id, subject, name, domain, grade_level")
        .order("subject").order("skill_id");

      if (!active) return;
      if (skillError) {
        setErrorText("Katalog keterampilan belum dapat dibaca: " + skillError.message);
        setLoading(false);
        return;
      }
      const allResults: ResultRow[] = [];
      let resultError: { message: string } | null = null;
      for (let from = 0; from < 100000; from += 1000) {
        const { data: batch, error } = await supabase.from("question_results")
          .select("student_id, student_name, subject, skill_id, question_id, is_correct, created_at")
          .eq("student_id", child.id)
          .order("created_at", { ascending: false }).range(from, from + 999);
        if (error) { resultError = error; break; }
        allResults.push(...((batch || []) as ResultRow[]));
        if (!batch || batch.length < 1000) break;
      }

      const questionRows: { skill_id: string | null }[] = [];
      for (let from = 0; from < 50000; from += 1000) {
        const { data: batch, error: questionError } = await supabase
          .from("questions")
          .select("skill_id")
          .eq("quality_status", "reviewed_pass")
          .range(from, from + 999);
        if (questionError || !batch) break;
        questionRows.push(...batch);
        if (batch.length < 1000) break;
      }

      const counts = new Map<string, number>();
      questionRows.forEach((row) => {
        if (row.skill_id) counts.set(row.skill_id, (counts.get(row.skill_id) || 0) + 1);
      });
      const masteryRows = resultError ? [] : allResults;
      const masteryBySkill = new Map(computeMastery(masteryRows).map((item) => [item.skillId, item]));
      const enriched = (skillData || []).map((skill: SupabaseRow) => ({
        ...skill,
        skill_id: String(skill.skill_id ?? ""),
        subject: String(skill.subject ?? ""),
        name: String(skill.name ?? ""),
        domain: typeof skill.domain === "string" ? skill.domain : null,
        grade_level: typeof skill.grade_level === "number" ? skill.grade_level : null,
        questionCount: counts.get(String(skill.skill_id ?? "")) || 0,
        mastery: masteryBySkill.get(String(skill.skill_id ?? "")),
      }));

      if (active) {
        setSkills(enriched);
        if (resultError) setErrorText("Data progress sementara tidak dapat dibaca: " + resultError.message);
        setLoading(false);
      }
    }

    fetchSkills();
    return () => { active = false; };
  }, []);

  const visibleSkills = useMemo(
    () => skills.filter((skill) => (!subjectFilter || skill.subject === subjectFilter) && (pathFilter === "semua" || getCurriculumBand(skill.skill_id) === pathFilter)),
    [skills, pathFilter, subjectFilter],
  );
  const groupedSkills = useMemo(() => visibleSkills.reduce((groups: Record<string, SkillRow[]>, skill) => {
    (groups[skill.subject] ||= []).push(skill);
    return groups;
  }, {}), [visibleSkills]);

  if (loading) {
    return <div className="mt-10 flex justify-center p-8"><Loader2 className="animate-spin" size={32} /></div>;
  }

  return (
    <main className="mx-auto mt-4 mx-auto mt-2 w-full min-w-0 max-w-6xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground">Katalog Keterampilan</h1>
          {subjectFilter && <Link href="/skills" className="mt-2 inline-block text-xs font-bold text-indigo-700 hover:underline">Tampilkan semua mata pelajaran</Link>}
          <p className="mt-2 text-muted-foreground">Pilih satu keterampilan. Pelajari materinya, coba kegiatan singkat, lalu kerjakan latihan yang hasilnya tercatat.</p>
          <p className="mt-1 text-sm text-muted-foreground">Progress dihitung dari jawaban anak pada keterampilan itu sendiri, bukan dipinjam dari nilai mapel lain.</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800">Profil: {studentName}</span>
      </header>

      {errorText && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{errorText}</p>}

      <section className="rounded-3xl border bg-card p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-black text-foreground">Pilih jalur pembelajaran</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {([
            ["inti", "Materi inti kelas 2", "Fondasi yang dipelajari lebih dahulu."],
            ["pengayaan", "Jembatan menuju kelas 3", "Tantangan tambahan setelah fondasi."],
            ["semua", "Tampilkan semua", "Materi inti, pengayaan, dan tambahan."],
          ] as const).map(([value, label, hint]) => (
            <button key={value} type="button" onClick={() => setPathFilter(value)}
              aria-pressed={pathFilter === value}
              className={"rounded-2xl border-2 p-3 text-left transition " + (pathFilter === value ? "border-indigo-600 bg-indigo-50" : "border-border hover:border-indigo-300")}>
              <span className="block font-bold text-foreground">{label}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
            </button>
          ))}
        </div>
      </section>

      {Object.keys(groupedSkills).length === 0 ? (
        <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">Belum ada keterampilan pada jalur ini.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groupedSkills).map(([subject, subjectSkills], index) => (
            <section key={subject} className="rounded-3xl border-t-8 bg-card p-5 shadow-sm"
              style={{ borderTopColor: KID_COLORS[index % KID_COLORS.length] }}>
              <div className="mb-4 flex items-center gap-3 border-b pb-3">
                <SubjectIcon subject={subject} size={64} className="rounded-2xl" />
                <div>
                  <h2 className="text-lg font-black text-foreground">{subject}</h2>
                  <p className="text-xs text-muted-foreground">{subjectSkills.length} keterampilan</p>
                </div>
              </div>
              <ul className="space-y-3">
                {subjectSkills.map((skill) => {
                  const mastery = skill.mastery;
                  const info = mastery ? LEVEL_INFO[mastery.level] : null;
                  const band = getCurriculumBand(skill.skill_id);
                  const lessonUrl = "/lesson?" + new URLSearchParams({
                    skill: skill.skill_id,
                    subject: skill.subject,
                    student: studentName,
                    studentId,
                  }).toString();
                  return (
                    <li key={skill.skill_id} className="rounded-2xl border bg-background p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-foreground">{skill.name}</h3>
                          <p className="mt-1 text-xs text-muted-foreground">{skill.domain || "Keterampilan dasar"}</p>
                          <span className={"mt-2 inline-block rounded-full px-2 py-1 text-[10px] font-bold " + (band === "inti" ? "bg-emerald-50 text-emerald-800" : band === "pengayaan" ? "bg-amber-50 text-amber-800" : "bg-muted text-muted-foreground")}>{curriculumBandLabel(skill.skill_id)}</span>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-bold text-foreground">{skill.questionCount} soal</p>
                          <p className="text-muted-foreground">{mastery ? mastery.total + " jawaban" : "Belum latihan"}</p>
                        </div>
                      </div>
                      <div className="mt-3 rounded-xl bg-muted/60 p-2.5">
                        {mastery && info ? (
                          <>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-foreground">{info.emoji} {info.label}</span>
                              <span className="font-bold tabular-nums text-foreground">{mastery.recentAccuracy}%</span>
                            </div>
                            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-background">
                              <div className="h-full rounded-full bg-indigo-500" style={{ width: mastery.recentAccuracy + "%" }} />
                            </div>
                            <p className="mt-1 text-[11px] text-muted-foreground">{mastery.recentCount} jawaban terakhir · {mastery.days} hari latihan</p>
                          </>
                        ) : <p className="text-xs text-muted-foreground">Belum ada data. Hasil latihan akan muncul di sini.</p>}
                      </div>
                      <Link href={lessonUrl} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-bold text-white hover:bg-indigo-700">
                        <BookOpen className="size-4" /> Belajar singkat & mulai latihan
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <p className="flex items-start gap-2 rounded-2xl border border-sky-100 bg-sky-50 p-4 text-xs leading-5 text-sky-900">
        <Sparkles className="mt-0.5 size-4 shrink-0" /> Pengayaan tidak menggantikan materi inti. Mulai dari jalur inti; buka pengayaan saat anak sudah nyaman dengan fondasinya.
      </p>
    </main>
  );
}
