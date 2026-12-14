"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Loader2 } from "lucide-react";

const KID_COLORS = [
  "var(--kid-pink)",
  "var(--kid-blue)",
  "var(--kid-green)",
  "var(--kid-yellow)",
  "var(--kid-purple)",
  "var(--kid-orange)",
];

const SUBJECT_EMOJI: Record<string, string> = {
  Matematika: "🔢",
  "Bahasa Indonesia": "📖",
  English: "🔤",
  IPAS: "🔬",
  "Pendidikan Pancasila": "🦅",
  "Seni & Budaya": "🎨",
};

const SUBJECT_ICON: Record<string, { x: number; y: number }> = {
  Matematika: { x: 48, y: 279 },
  English: { x: 261, y: 279 },
  "Bahasa Inggris": { x: 261, y: 279 },
  "Bahasa Indonesia": { x: 474, y: 279 },
  IPAS: { x: 686, y: 279 },
  "Pendidikan Pancasila": { x: 898, y: 279 },
  "Seni & Budaya": { x: 1110, y: 279 },
  "Seni Budaya": { x: 1110, y: 279 },
};

export default function SkillsPage() {
  const [skills, setSkills] = useState<any[]>([]);
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchSkills() {
      const subjectParam = new URLSearchParams(window.location.search).get("subject");
      if (active) {
        setSubjectFilter(subjectParam);
        setLoading(true);
      }

      const { data, error } = await supabase
        .from("skills")
        .select("*")
        .order("subject", { ascending: true });

      if (!active) return;

      if (!error && data) {
        const filteredData = subjectParam
          ? data.filter((item: any) => item.subject === subjectParam)
          : data;
        const questionRows: { skill_id: string | null }[] = [];
        for (let from = 0; from < 50000; from += 1000) {
          const { data: batch, error: questionError } = await supabase
            .from("questions")
            .select("skill_id")
            .range(from, from + 999);
          if (questionError || !batch) break;
          questionRows.push(...batch);
          if (batch.length < 1000) break;
        }
        const counts = new Map<string, number>();
        questionRows.forEach((row) => {
          if (row.skill_id) counts.set(row.skill_id, (counts.get(row.skill_id) || 0) + 1);
        });
        const enriched = filteredData.map((skill: any) => ({
          ...skill,
          questionCount: counts.get(skill.skill_id) || 0,
        }));
        if (active) setSkills(enriched);
      }

      if (active) {
        setLoading(false);
      }
    }

    fetchSkills();

    return () => {
      active = false;
    };
  }, []);

  // Kelompokkan berdasarkan Mapel
  const groupedSkills = skills.reduce((acc: any, skill: any) => {
    if (!acc[skill.subject]) acc[skill.subject] = [];
    acc[skill.subject].push(skill);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="p-8 flex justify-center mt-10">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 mt-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-foreground">🧩 Katalog Keterampilan</h1>
          <p className="text-muted-foreground mt-2">
            Pilih keterampilan untuk berlatih. Materi menggabungkan fondasi kelas 2, pengayaan, dan jembatan menuju kelas 3.
          </p>
          <p className="mt-2 max-w-3xl rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
            🌍 Jalur internasional adalah pengayaan bertahap yang terinspirasi dari cakupan Cambridge Primary, Singapore Mathematics, dan CEFR Pre-A1/A1 — bukan soal resmi dari lembaga tersebut. Anak tetap mulai dari konsep yang sudah dikuasai.
          </p>
        </div>
        {subjectFilter && (
          <Link
            href="/skills"
            className="rounded-lg border px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Tampilkan semua mapel ({subjectFilter}) ✕
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.keys(groupedSkills).map((subject, idx) => (
          <div
            key={subject}
            className="bg-card rounded-3xl p-6 border-t-8"
            style={{ borderTopColor: KID_COLORS[idx % KID_COLORS.length] }}
          >
            <div className="flex items-center gap-3 mb-4 border-b pb-3">
              <div className="flex size-14 shrink-0 items-center justify-center">
                {SUBJECT_ICON[subject] ? (
                  <span
                    role="img"
                    aria-label={"Ikon " + subject}
                    className="size-14 shrink-0 rounded-2xl"
                    style={{
                      backgroundImage: "url('/subjects/mapel-banner.webp')",
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "400px 225px",
                      backgroundPosition: `-${(SUBJECT_ICON[subject].x * 400) / 1344}px -${(SUBJECT_ICON[subject].y * 225) / 756}px`,
                    }}
                  />
                ) : (
                  <span className="text-3xl" aria-hidden="true">{SUBJECT_EMOJI[subject] ?? "📘"}</span>
                )}
              </div>
              <h2 className="text-xl font-bold text-foreground">{subject}</h2>
            </div>
            <ul className="space-y-2">
              {groupedSkills[subject].map((skill: any) => (
                <li
                  key={skill.skill_id}
                  className="text-sm flex items-start gap-2 rounded-xl border p-3 justify-between"
                >
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold">{skill.name}</span>
                    <small className="mt-1 inline-block rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">{skill.domain || "Keterampilan dasar"}</small>
                    <small className="block text-xs text-muted-foreground mt-1">{skill.questionCount > 0 ? skill.questionCount + " soal di bank" : "Soal disiapkan otomatis saat misi dimulai"}</small>
                  </span>
                  <Link
                    className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white"
                    href={"/analytics/quiz?subject=" + encodeURIComponent(subject) + "&skill=" + encodeURIComponent(skill.skill_id) + "&count=10&student=Banafsha&level=buku&mode=pintar"}
                  >
                    ▶ Mulai petualangan
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
