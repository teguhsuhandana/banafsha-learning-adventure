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
        const enriched = await Promise.all(filteredData.map(async (skill: any) => {
          const { count } = await supabase.from("questions").select("id", { count: "exact", head: true }).eq("skill_id", skill.skill_id);
          return { ...skill, questionCount: count || 0 };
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
            Daftar mata pelajaran dan indikator (diambil langsung dari database).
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
              <div className="text-3xl" aria-hidden="true">
                {SUBJECT_EMOJI[subject] ?? "📘"}
              </div>
              <h2 className="text-xl font-bold text-foreground">{subject}</h2>
            </div>
            <ul className="space-y-2">
              {groupedSkills[subject].map((skill: any) => (
                <li
                  key={skill.skill_id}
                  className="text-sm flex items-start gap-2 rounded-xl border p-3 justify-between"
                >
                  <span className="font-mono text-xs bg-muted px-2 py-1 rounded text-muted-foreground mt-0.5">
                    {skill.skill_id}
                  </span>
                  <span className="flex-1">{skill.name}<small className="block text-xs text-muted-foreground">{skill.questionCount || 0} soal siap dimainkan</small></span>
                  {skill.questionCount > 0 ? (
                    <Link
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white"
                      href={"/analytics/quiz?subject=" + encodeURIComponent(subject) + "&skill=" + encodeURIComponent(skill.skill_id) + "&count=10&student=Banafsha&level=buku&mode=pintar"}
                    >
                      ▶ Mainkan misi
                    </Link>
                  ) : (
                    <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                      Soal sedang disiapkan
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
