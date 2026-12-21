"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { AudioButton, QuestionVisual } from "@/components/kid/question-media";

type Q = {
  id: string;
  prompt: string;
  prompt_id: string | null;
  options_json: string[] | null;
  answer: string;
  explain: string | null;
  explain_id: string | null;
  audio: string | null;
  visual: unknown;
};

type Review = { question_id: string; tahap2_tinjauan_manusia: string; catatan_peninjau: string | null };

const SUBJECTS = ["Matematika", "English", "Bahasa Indonesia", "IPAS", "Pendidikan Pancasila", "Seni & Budaya"];
const PAGE = 30;
const LABEL: Record<string, string> = { belum: "Belum", layak: "Layak", perlu_diperbaiki: "Perlu diperbaiki", rusak: "Rusak" };

export default function ReviewPage() {
  const [subject, setSubject] = useState("Matematika");
  const [skills, setSkills] = useState<{ skill_id: string; name: string }[]>([]);
  const [skillId, setSkillId] = useState("");
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<Q[]>([]);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [jenis, setJenis] = useState<"semua" | "gambar" | "audio" | "teks">("semua");
  const [statusFilter, setStatusFilter] = useState<"semua" | "belum" | "layak" | "perlu_diperbaiki" | "rusak">("semua");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("skills").select("skill_id, name").eq("subject", subject).order("skill_id");
      setSkills(data ?? []);
      setSkillId((data ?? [])[0]?.skill_id ?? "");
      setPage(0);
    })();
  }, [subject]);

  useEffect(() => {
    if (!skillId) return;
    (async () => {
      let query = supabase
        .from("questions")
        .select("id, prompt, prompt_id, options_json, answer, explain, explain_id, audio, visual")
        .eq("skill_id", skillId)
        .eq("quality_status", "reviewed_pass");
      if (jenis === "gambar") query = query.not("visual", "is", null);
      if (jenis === "audio") query = query.not("audio", "is", null);
      if (jenis === "teks") query = query.is("visual", null).is("audio", null);
      const { data: qs, error } = await query.order("id").range(page * PAGE, page * PAGE + PAGE - 1);
      if (error) { setMessage("Gagal memuat soal: " + error.message); return; }
      const list = (qs ?? []) as Q[];
      setItems(list);
      const ids = list.map((q) => q.id);
      const { data: rv } = ids.length
        ? await supabase.from("question_review").select("question_id, tahap2_tinjauan_manusia, catatan_peninjau").in("question_id", ids)
        : { data: [] };
      const map: Record<string, Review> = {};
      (rv ?? []).forEach((r) => { map[r.question_id] = r as Review; });
      setReviews(map);
      setNotes(Object.fromEntries(list.map((q) => [q.id, map[q.id]?.catatan_peninjau ?? ""])));
      const { data: all } = await supabase.from("question_review").select("tahap2_tinjauan_manusia").eq("skill_id", skillId);
      const s: Record<string, number> = { belum: 0, layak: 0, perlu_diperbaiki: 0, rusak: 0 };
      (all ?? []).forEach((r) => { s[r.tahap2_tinjauan_manusia] = (s[r.tahap2_tinjauan_manusia] ?? 0) + 1; });
      setSummary(s);
    })();
  }, [skillId, page, jenis]);

  async function save(q: Q, status: string) {
    const row = {
      question_id: q.id,
      subject,
      skill_id: skillId,
      tahap2_tinjauan_manusia: status,
      catatan_peninjau: notes[q.id] ?? "",
      diperiksa_pada: new Date().toISOString(),
    };
    const { error } = await supabase.from("question_review").upsert(row, { onConflict: "question_id" });
    if (error) { setMessage("Gagal menyimpan: " + error.message); return; }
    setReviews((r) => ({ ...r, [q.id]: { question_id: q.id, tahap2_tinjauan_manusia: status, catatan_peninjau: notes[q.id] ?? "" } }));
    setMessage("Tersimpan.");
  }

  return (
    <main className="mx-auto w-full min-w-0 max-w-4xl space-y-5 overflow-x-clip p-3 sm:p-6">
      <header className="space-y-1">
        <h1 className="break-words text-xl font-bold sm:text-2xl">Tinjauan Soal (untuk orang tua dan guru)</h1>
        <p className="text-sm text-muted-foreground">
          Halaman ini tidak mencatat ke riwayat atau laporan anak. Setiap soal ditandai Layak, Perlu diperbaiki, atau Rusak.
        </p>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <select className="w-full min-w-0 max-w-full rounded-xl border p-2 text-sm" value={subject} onChange={(e) => setSubject(e.target.value)}>
          {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="w-full min-w-0 max-w-full rounded-xl border p-2 text-sm" value={skillId} onChange={(e) => { setSkillId(e.target.value); setPage(0); }}>
          {skills.map((s) => <option key={s.skill_id} value={s.skill_id}>{s.skill_id} · {s.name}</option>)}
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <select className="w-full min-w-0 max-w-full rounded-xl border p-2 text-sm" value={jenis} onChange={(e) => { setJenis(e.target.value as typeof jenis); setPage(0); }}>
          <option value="semua">Semua jenis soal</option>
          <option value="gambar">Hanya soal bergambar</option>
          <option value="audio">Hanya soal audio</option>
          <option value="teks">Hanya soal teks</option>
        </select>
        <select className="w-full min-w-0 max-w-full rounded-xl border p-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
          <option value="semua">Semua status</option>
          <option value="belum">Belum ditinjau</option>
          <option value="layak">Layak</option>
          <option value="perlu_diperbaiki">Perlu diperbaiki</option>
          <option value="rusak">Rusak</option>
        </select>
      </div>

      <div className="min-w-0 break-words rounded-xl border bg-white p-3 text-xs leading-6 sm:text-sm">
        Progres keterampilan ini: Layak {summary.layak ?? 0} · Perlu diperbaiki {summary.perlu_diperbaiki ?? 0} · Rusak {summary.rusak ?? 0} · Belum {summary.belum ?? 0}
      </div>

      {message && <p className="rounded-xl bg-amber-50 p-2 text-sm">{message}</p>}

      <div className="space-y-4">
        {items.filter((q) => statusFilter === "semua" || (reviews[q.id]?.tahap2_tinjauan_manusia ?? "belum") === statusFilter).map((q, i) => {
          const status = reviews[q.id]?.tahap2_tinjauan_manusia ?? "belum";
          return (
            <section key={q.id} className="min-w-0 max-w-full space-y-3 rounded-2xl border bg-white p-3 shadow-sm sm:p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="min-w-0 break-all">{q.id}</span>
                <span className="font-semibold">Status: {LABEL[status] ?? status}</span>
              </div>
              {q.visual ? <QuestionVisual visual={q.visual} /> : null}
              {q.audio ? <AudioButton key={q.id} text={String(q.audio)} /> : null}
              <p className="min-w-0 break-words whitespace-pre-line font-semibold">{PAGE * page + i + 1}. {q.prompt}</p>
              {q.prompt_id ? <p className="text-sm text-muted-foreground">({q.prompt_id})</p> : null}
              <ul className="grid gap-2 sm:grid-cols-2">
                {(q.options_json ?? []).map((o, idx) => (
                  <li key={idx} className={"min-w-0 break-words rounded-xl border p-2 text-sm " + (o === q.answer ? "border-green-500 bg-green-50" : "")}>{o}</li>
                ))}
              </ul>
              <p className="min-w-0 break-words text-sm"><b>Kunci:</b> {q.answer}</p>
              {q.explain ? <p className="min-w-0 break-words text-sm"><b>Penjelasan:</b> {q.explain}</p> : null}
              {q.explain_id ? <p className="text-sm text-muted-foreground">({q.explain_id})</p> : null}
              <textarea
                className="w-full min-w-0 max-w-full rounded-xl border p-2 text-sm"
                placeholder="Catatan (opsional): apa yang perlu diperbaiki?"
                value={notes[q.id] ?? ""}
                onChange={(e) => setNotes((n) => ({ ...n, [q.id]: e.target.value }))}
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button onClick={() => save(q, "layak")} className="w-full rounded-xl bg-green-600 px-3 py-3 text-sm font-semibold text-white">Layak</button>
                <button onClick={() => save(q, "perlu_diperbaiki")} className="w-full rounded-xl bg-amber-500 px-3 py-3 text-sm font-semibold text-white">Perlu diperbaiki</button>
                <button onClick={() => save(q, "rusak")} className="w-full rounded-xl bg-red-600 px-3 py-3 text-sm font-semibold text-white">Rusak</button>
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-between gap-2">
        <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded-xl border px-4 py-2 disabled:opacity-40">Sebelumnya</button>
        <button disabled={items.length < PAGE} onClick={() => setPage((p) => p + 1)} className="rounded-xl border px-4 py-2 disabled:opacity-40">Berikutnya</button>
      </div>
    </main>
  );
}
