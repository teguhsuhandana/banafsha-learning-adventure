"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { resolveActiveStudent } from "@/lib/active-student";

type Bridge = { getMisi?: () => number };

/** Jika aplikasi Android menandai misi harian, langsung arahkan ke latihan materi yang perlu diperbaiki. */
export function MisiHarian() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const bridge = (window as unknown as { BanafshaNative?: Bridge }).BanafshaNative;
    if (!bridge?.getMisi || bridge.getMisi() <= 0) return;
    if (pathname.startsWith("/analytics/quiz")) return;
    let batal = false;
    (async () => {
      const st = await resolveActiveStudent(supabase);
      const { data: hasil } = st
        ? await supabase.from("question_results").select("skill_id, is_correct").eq("student_id", st.id).limit(20000)
        : { data: [] };
      const per: Record<string, { benar: number; total: number }> = {};
      (hasil ?? []).forEach((r: { skill_id: string | null; is_correct: boolean }) => {
        if (!r.skill_id) return;
        per[r.skill_id] ??= { benar: 0, total: 0 };
        per[r.skill_id].total++;
        if (r.is_correct) per[r.skill_id].benar++;
      });
      const { data: daftar } = await supabase.from("skills").select("skill_id, name, subject").order("skill_id");
      const info = (daftar ?? []) as { skill_id: string; name: string; subject: string }[];
      const ketepatan = (id: string) => (per[id] ? per[id].benar / per[id].total : null);
      // Prioritas: perlu diperkuat (ketepatan < 70%, minimal 3 jawaban), lalu belum dipelajari, lalu paling lemah.
      const perlu = info.filter((k) => per[k.skill_id] && per[k.skill_id].total >= 3 && (ketepatan(k.skill_id) ?? 1) < 0.7)
        .sort((a, b) => (ketepatan(a.skill_id) ?? 1) - (ketepatan(b.skill_id) ?? 1))[0];
      const belum = info.find((k) => !per[k.skill_id]);
      const pilih = perlu ?? belum ?? info[0];
      if (!pilih || batal) return;
      router.replace(`/analytics/quiz?subject=${encodeURIComponent(pilih.subject)}&skill=${encodeURIComponent(pilih.skill_id)}&count=5&misi=1`);
    })();
    return () => { batal = true; };
  }, [pathname, router]);

  return null;
}
