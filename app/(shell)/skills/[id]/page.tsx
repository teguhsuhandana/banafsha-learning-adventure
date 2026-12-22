"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PlayCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

const SUBJECT_BY_SLUG: Record<string, { subject: string; label: string }> = {
  matematika: { subject: "Matematika", label: "Matematika" },
  "bahasa-indonesia": { subject: "Bahasa Indonesia", label: "Bahasa Indonesia" },
  "bahasa-inggris": { subject: "English", label: "Bahasa Inggris" },
  ipas: { subject: "IPAS", label: "IPAS (Sains)" },
  pancasila: { subject: "Pendidikan Pancasila", label: "Pendidikan Pancasila" },
  seni: { subject: "Seni & Budaya", label: "Seni & Budaya" },
};

type SkillRow = { skill_id: string; name: string };

export default function DetailMapel() {
  const params = useParams();
  const slug = String(params.id ?? "");
  const info = SUBJECT_BY_SLUG[slug];
  const [skills, setSkills] = useState<SkillRow[] | null>(null);

  useEffect(() => {
    if (!info) return;
    (async () => {
      const { data } = await supabase
        .from("skills")
        .select("skill_id, name")
        .eq("subject", info.subject)
        .order("skill_id");
      setSkills((data ?? []) as SkillRow[]);
    })();
  }, [info]);

  if (!info) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-4">
        <Link href="/skills" className="text-sm text-primary flex items-center gap-1 hover:underline"><ArrowLeft size={16} /> Kembali ke Katalog</Link>
        <p className="text-muted-foreground">Mata pelajaran tidak ditemukan.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 mt-4">
      <Link href="/skills" className="text-sm text-primary flex items-center gap-1 hover:underline mb-4">
        <ArrowLeft size={16} /> Kembali ke Katalog
      </Link>
      <h1 className="text-3xl font-bold text-foreground">{info.label}</h1>
      <p className="text-muted-foreground">Pilih keterampilan di bawah ini untuk mulai berlatih.</p>

      {skills === null && <p className="text-muted-foreground">Memuat keterampilan...</p>}
      {skills !== null && skills.length === 0 && <p className="text-muted-foreground">Belum ada keterampilan untuk mata pelajaran ini.</p>}

      <div className="grid gap-4 mt-8">
        {(skills ?? []).map((s) => (
          <div key={s.skill_id} className="p-6 bg-card border rounded-3xl shadow-sm flex justify-between items-center gap-4">
            <div>
              <h3 className="text-lg font-bold text-foreground">{s.name}</h3>
              <p className="text-sm text-muted-foreground">{s.skill_id}</p>
            </div>
            <Link
              href={`/analytics/quiz?subject=${encodeURIComponent(info.subject)}&skill=${encodeURIComponent(s.skill_id)}&count=10`}
              className="shrink-0 bg-primary text-primary-foreground px-4 py-2 rounded-2xl font-semibold hover:opacity-90 transition flex items-center gap-2"
            >
              <PlayCircle size={18} /> Mulai Latihan
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
