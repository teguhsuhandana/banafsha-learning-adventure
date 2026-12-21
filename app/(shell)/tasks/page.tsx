"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BookOpen, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

type QuestionRow = { id: string; subject: string; prompt: string; answer: string; skill_id: string | null };
const PAGE_SIZE = 20;

export default function BankSoalPage() {
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [subjectStats, setSubjectStats] = useState<{ subject: string; count: number }[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("ALL");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    let active = true;
    async function loadSubjectStats() {
      const subjectRows: { subject: string }[] = [];
      for (let from = 0; from < 200000; from += 1000) {
        const { data, error } = await supabase.from("questions").select("subject").order("id", { ascending: true }).range(from, from + 999);
        if (error) {
          if (active) setErrorText("Ringkasan bank soal gagal dimuat: " + error.message);
          return;
        }
        subjectRows.push(...(data || []));
        if (!data || data.length < 1000) break;
      }
      if (!active) return;
      const counts = new Map<string, number>();
      subjectRows.forEach((row) => counts.set(row.subject, (counts.get(row.subject) || 0) + 1));
      setSubjectStats([...counts.entries()].map(([subject, count]) => ({ subject, count })).sort((a, b) => b.count - a.count));
    }
    void loadSubjectStats();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPage() {
      setLoading(true);
      setErrorText("");
      const from = (page - 1) * PAGE_SIZE;
      let query = supabase.from("questions").select("id, subject, prompt, answer, skill_id", { count: "exact" });
      if (selectedSubject !== "ALL") query = query.eq("subject", selectedSubject);
      const { data, error, count } = await query.order("subject").order("id").range(from, from + PAGE_SIZE - 1);
      if (!active) return;
      if (error) {
        setErrorText("Bank soal gagal dimuat: " + error.message);
        setQuestions([]);
        setTotal(0);
      } else {
        setQuestions((data || []) as QuestionRow[]);
        setTotal(count || 0);
      }
      setLoading(false);
    }
    void loadPage();
    return () => { active = false; };
  }, [selectedSubject, page]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  function chooseSubject(subject: string) {
    setSelectedSubject(subject);
    setPage(1);
  }

  return (
    <main className="mx-auto mt-4 w-full min-w-0 max-w-6xl space-y-6 overflow-x-clip p-0 sm:space-y-7">
      <header>
        <h1 className="break-words text-2xl font-bold text-foreground sm:text-3xl">📚 Bank Soal</h1>
        <p className="mt-2 max-w-full break-words text-sm text-muted-foreground sm:text-base">Telusuri seluruh soal BANAFSHA. Daftar dimuat bertahap agar tetap ringan dan tidak berhenti di 100 soal pertama.</p>
        <p className="mt-2 text-sm font-semibold text-primary">Total soal: {subjectStats.reduce((sum, item) => sum + item.count, 0).toLocaleString("id-ID")}</p>
      </header>

      <section className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <button onClick={() => chooseSubject("ALL")} aria-pressed={selectedSubject === "ALL"} className={"min-w-0 rounded-2xl border p-3 text-center transition sm:p-4 " + (selectedSubject === "ALL" ? "border-primary bg-primary/10" : "bg-card hover:bg-muted")}>
          <BookOpen className="mx-auto mb-2 text-primary" size={24} />
          <p className="text-xs font-bold uppercase text-muted-foreground">Semua</p>
          <p className="break-words text-xl font-bold sm:text-2xl">{subjectStats.reduce((sum, item) => sum + item.count, 0)}</p>
        </button>
        {subjectStats.map((stat) => (
          <button key={stat.subject} onClick={() => chooseSubject(stat.subject)} aria-pressed={selectedSubject === stat.subject} className={"rounded-2xl border p-4 text-center transition " + (selectedSubject === stat.subject ? "border-primary bg-primary/10" : "bg-card hover:bg-muted")}>
            <BookOpen className="mx-auto mb-2 text-muted-foreground" size={24} />
            <p className="break-words text-xs font-bold uppercase text-muted-foreground">{stat.subject}</p>
            <p className="break-words text-xl font-bold sm:text-2xl">{stat.count}</p>
          </button>
        ))}
      </section>

      {errorText && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{errorText}</p>}
      <section className="space-y-4">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2 border-b pb-3">
          <h2 className="min-w-0 break-words text-lg font-bold sm:text-xl">Daftar Soal {selectedSubject === "ALL" ? "Semua Mapel" : selectedSubject}</h2>
          <span className="max-w-full break-words text-xs text-muted-foreground sm:text-sm">{total.toLocaleString("id-ID")} soal · Halaman {page} dari {pageCount}</span>
        </div>
        {loading ? <div className="flex justify-center p-10"><Loader2 className="animate-spin" size={30} /></div> : questions.length ? (
          <div className="grid gap-3">
            {questions.map((q, index) => (
              <article key={q.id} className="min-w-0 max-w-full rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 break-all text-xs font-bold text-primary">{q.subject} · {q.skill_id || "Tanpa skill"}</p>
                  <span className="text-xs text-muted-foreground">No. {(page - 1) * PAGE_SIZE + index + 1}</span>
                </div>
                <p className="mt-2 min-w-0 break-words font-medium text-foreground">{q.prompt}</p>
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer font-semibold text-green-700">Lihat kunci jawaban</summary>
                  <p className="mt-2 min-w-0 break-words rounded-lg bg-muted p-3">{q.answer}</p>
                </details>
              </article>
            ))}
          </div>
        ) : <p className="rounded-2xl bg-card p-8 text-center text-muted-foreground">Belum ada soal pada mata pelajaran ini.</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button disabled={loading || page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="inline-flex min-w-0 items-center justify-center gap-1 rounded-xl border px-3 py-2 text-sm font-semibold disabled:opacity-40 sm:gap-2 sm:px-4"><ChevronLeft size={18} /> Sebelumnya</button>
          <span className="order-first w-full text-center text-xs text-muted-foreground sm:order-none sm:w-auto sm:text-sm">Menampilkan {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} dari {total}</span>
          <button disabled={loading || page >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-semibold disabled:opacity-40">Berikutnya <ChevronRight size={18} /></button>
        </div>
      </section>
    </main>
  );
}
