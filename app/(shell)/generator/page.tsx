"use client";

import type { QuestionRow, SupabaseRow } from "@/lib/supabase-row";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { resolveActiveStudent, type ActiveStudent } from "@/lib/active-student";
import { Loader2 } from "lucide-react";
import { dedupeNearDuplicates, hasEnglishQuestionSentence, isGoodQuestion, normalizeText, questionKey, templateKey } from "@/lib/question-pool";
import { AUTO_KINDS, makeMixed } from "@/lib/auto-questions";
import { MATERI } from "@/lib/materi-map";
import { downloadTable } from "@/lib/backup";
import {
  SCOPES,
  buildGenerationPrompt,
  checkMath,
  mapDifficulty,
  scopesFor,
  type Scope,
} from "@/lib/assessment-prompt";

type AiTask = "generate_v3" | "generate_generic" | "solve";

async function askAI(prompt: string, task: AiTask, temperature: number): Promise<string> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session) throw new Error("Silakan masuk kembali sebelum menggunakan AI.");
  const response = await fetch("/api/generate-soal", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + sessionData.session.access_token,
    },
    body: JSON.stringify({ prompt, task, temperature }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Gagal menghubungi server AI");
  return String(data.text);
}

function parseArray(text: string): SupabaseRow[] {
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) throw new Error("Format dari AI tidak valid.");
  const value = JSON.parse(match[0]);
  if (!Array.isArray(value)) throw new Error("Format dari AI tidak valid.");
  return value;
}

function formatCurriculumUnitForQuestionGeneration(unit: SupabaseRow) {
  const lines = [
    "MATERI TERKURASI BANAFSHA — gunakan sebagai sumber utama untuk soal orisinal.",
    "UNIT: " + String(unit.unit_title || ""),
    "RINGKASAN: " + String(unit.content_summary || ""),
    "TUJUAN BELAJAR:",
    ...(unit.learning_objectives || []).map((x: string) => "- " + x),
    "KONSEP KUNCI:",
    ...(unit.key_concepts || []).map((x: string) => "- " + x),
    "URUTAN PEMBELAJARAN:",
    ...(unit.teaching_sequence || []).map((x: SupabaseRow) => "- " + x.phase + ": " + x.teacher_action + " Peran anak: " + x.child_action),
    "CONTOH ORISINAL:",
    ...(unit.worked_examples || []).map((x: SupabaseRow) => "- " + x.problem + " Jawaban/model: " + x.solution + " Penjelasan: " + x.explanation),
    "VARIASI LATIHAN:",
    ...(unit.practice_types || []).map((x: string) => "- " + x),
    "MISKONSEPSI DAN PERBAIKAN:",
    ...(unit.common_misconceptions || []).map((x: SupabaseRow) => "- Risiko: " + x.misconception + " Perbaikan: " + x.repair),
    "BUKTI PENGUASAAN:",
    ...(unit.mastery_evidence || []).map((x: string) => "- " + x),
    "ATURAN PENULISAN: buat soal baru dengan konteks dan angka/nama yang bervariasi; jangan menyalin teks buku berhak cipta; hindari pola template berulang; sertakan penjelasan jawaban yang ramah anak."
  ];
  return lines.join("\n");
}

type GeneratorSkillRow = SupabaseRow & { skill_id: string; subject: string; name: string };

export default function GeneratorPage() {
  const [skills, setSkills] = useState<GeneratorSkillRow[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [subject, setSubject] = useState("");
  const [anak, setAnak] = useState<ActiveStudent | null>(null);
  const [rekomendasi, setRekomendasi] = useState<{ perlu: { skill_id: string; name: string; subject: string; benar: number; total: number }[]; tipis: { skill_id: string; name: string; subject: string; jumlah: number }[]; lanjut: { skill_id: string; name: string; subject: string }[] } | null>(null);
  const [skillCode, setSkillCode] = useState("");
  const [babId, setBabId] = useState("");
  const [difficulty, setDifficulty] = useState("Campuran");
  const [extraText, setExtraText] = useState("");
  const [autoKind, setAutoKind] = useState("campur");
  const [autoCount, setAutoCount] = useState(10);
  const [aiCount, setAiCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [stats, setStats] = useState<{ n: number; patterns: number } | null>(null);
  const [auditBusy, setAuditBusy] = useState(false);
  const [auditResult, setAuditResult] = useState<{ total: number; valid: number; invalid: number; englishMath: number; duplicates: number; exactDuplicates: number; nearDuplicates: number; sourceDerived: number; unitMapped: number; unitGenerated: number; missingExplanation: number; wrongMath: number; missingDifficulty: number; samples: string[]; englishSamples: string[]; wrongMathSamples: string[]; bySubject: string[]; byDifficulty: string[]; byType: string[] } | null>(null);
  const [materials, setMaterials] = useState<SupabaseRow[]>([]);
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [materialBusy, setMaterialBusy] = useState(false);
  const [reviewingMaterial, setReviewingMaterial] = useState<SupabaseRow | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewSummary, setReviewSummary] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [topicBusy, setTopicBusy] = useState(false);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [selectedMaterialSections, setSelectedMaterialSections] = useState<Record<string, string>>({});
  const [selectedMaterialSectionLabel, setSelectedMaterialSectionLabel] = useState("");
  const [curriculumOutcomes, setCurriculumOutcomes] = useState<SupabaseRow[]>([]);
  const [selectedOutcomeId, setSelectedOutcomeId] = useState("");
  const [selectedCurriculumUnit, setSelectedCurriculumUnit] = useState<SupabaseRow | null>(null);
  const [kompetensiFase, setKompetensiFase] = useState<{ id: string; title: string; summary: string }[]>([]);
  const [materialRoleOverride, setMaterialRoleOverride] = useState<string | null>(null);
  const [targetGrade, setTargetGrade] = useState(2);
  const chosenSkillForRole = skills.find((item) => item.skill_id === skillCode);
  const inferredMaterialRole = chosenSkillForRole?.learning_track === "enrichment" || String(chosenSkillForRole?.domain || "").toLocaleLowerCase().includes("pengayaan") || ((subject === "English" || subject === "IPAS") && targetGrade <= 2)
    ? "enrichment"
    : chosenSkillForRole?.learning_track === "school_support" ? "school_support" : "school_core";
  const materialRole = materialRoleOverride ?? inferredMaterialRole;

  useEffect(() => {
    if (!skillCode) return;
    let batal = false;
    (async () => {
      const { data } = await supabase.from("curriculum_unit_content").select("*")
        .contains("skill_ids", [skillCode]).eq("content_status", "ready").order("id", { ascending: true }).limit(1);
      if (batal) return;
      const { data: tautan } = await supabase.from("skill_outcome_link").select("outcome_id").eq("skill_id", skillCode);
      const idFase = (tautan ?? []).map((t: { outcome_id: string }) => t.outcome_id);
      if (batal) return;
      if (idFase.length > 0) {
        const { data: fase } = await supabase.from("curriculum_outcomes").select("id, outcome_title, outcome_summary").in("id", idFase);
        setKompetensiFase((fase ?? []).map((f: { id: string; outcome_title: string; outcome_summary: string }) => ({ id: f.id, title: f.outcome_title, summary: f.outcome_summary })));
      } else {
        setKompetensiFase([]);
      }
      const unit = data && data.length > 0 ? (data[0] as SupabaseRow) : null;
      setSelectedCurriculumUnit(unit);
      setSelectedOutcomeId(unit?.outcome_id ? String(unit.outcome_id) : "");
    })();
    return () => { batal = true; };
  }, [skillCode]);

  useEffect(() => {
    (async () => {
      const st = await resolveActiveStudent(supabase);
      setAnak(st);
      if (!st) { setRekomendasi({ perlu: [], tipis: [], lanjut: [] }); return; }
      const { data: hasil } = await supabase.from("question_results").select("skill_id, is_correct").eq("student_id", st.id).limit(20000);
      const per: Record<string, { benar: number; total: number }> = {};
      (hasil ?? []).forEach((r: { skill_id: string | null; is_correct: boolean }) => {
        if (!r.skill_id) return;
        per[r.skill_id] ??= { benar: 0, total: 0 };
        per[r.skill_id].total++;
        if (r.is_correct) per[r.skill_id].benar++;
      });
      const { data: daftar } = await supabase.from("skills").select("skill_id, name, subject");
      const { data: bank } = await supabase.from("questions").select("skill_id").eq("quality_status", "reviewed_pass").limit(20000);
      const jumlah: Record<string, number> = {};
      (bank ?? []).forEach((q: { skill_id: string | null }) => { if (q.skill_id) jumlah[q.skill_id] = (jumlah[q.skill_id] ?? 0) + 1; });
      const info = (daftar ?? []) as { skill_id: string; name: string; subject: string }[];
      const perlu = info
        .filter((k) => per[k.skill_id] && per[k.skill_id].total >= 3 && per[k.skill_id].benar / per[k.skill_id].total < 0.7)
        .map((k) => ({ skill_id: k.skill_id, name: k.name, subject: k.subject, benar: per[k.skill_id].benar, total: per[k.skill_id].total }))
        .sort((a, b) => a.benar / a.total - b.benar / b.total);
      const tipis = info
        .filter((k) => (jumlah[k.skill_id] ?? 0) < 15 && (jumlah[k.skill_id] ?? 0) > 0 || (jumlah[k.skill_id] ?? 0) === 0 && (k.subject === "Matematika" || k.subject === "English"))
        .map((k) => ({ skill_id: k.skill_id, name: k.name, subject: k.subject, jumlah: jumlah[k.skill_id] ?? 0 }))
        .sort((a, b) => a.jumlah - b.jumlah);
      const sudahKuasai = (id: string) => !!per[id] && per[id].total >= 3 && per[id].benar / per[id].total >= 0.7;
      const lanjut: { skill_id: string; name: string; subject: string }[] = [];
      const mapel = Array.from(new Set(info.map((k) => k.subject)));
      mapel.forEach((m) => {
        const urut = info.filter((k) => k.subject === m).sort((a, b) => a.skill_id.localeCompare(b.skill_id));
        let terakhirKuasai = -1;
        urut.forEach((k, i) => { if (sudahKuasai(k.skill_id)) terakhirKuasai = i; });
        const berikut = urut.slice(terakhirKuasai + 1).find((k) => !sudahKuasai(k.skill_id));
        if (berikut) lanjut.push({ skill_id: berikut.skill_id, name: berikut.name, subject: berikut.subject });
      });
      setRekomendasi({ perlu, tipis, lanjut });
    })();
  }, []);

  useEffect(() => {
    async function fetchSkills() {
      const params = new URLSearchParams(window.location.search);
      const requestedSubject = params.get("subject");
      const requestedSkill = params.get("skill");
      const requestedUnit = params.get("unit");
      const { data } = await supabase.from("skills").select("*").order("skill_id", { ascending: true });
      const { data: customData } = await supabase.from("custom_learning_topics").select("*").order("created_at", { ascending: false });
      const custom = (customData || []).map((item: SupabaseRow) => ({
        skill_id: item.id, subject: item.subject, domain: "Materi tambahan",
        name: item.name, grade_level: item.grade_level, grade_min: item.grade_min, grade_max: item.grade_max, learning_track: item.learning_track, placement_required: item.placement_required, is_custom: true,
      }));
      const catalogue = [...(data || []), ...custom];
      if (catalogue.length > 0) {
        setSkills(catalogue);
        const chosen = catalogue.find((s: SupabaseRow) => s.skill_id === requestedSkill) || catalogue.find((s: SupabaseRow) => s.subject === requestedSubject) || catalogue[0];
        setSubject(chosen.subject);
        setSkillCode(chosen.skill_id);
      }
      if (requestedUnit) {
        const { data: unit } = await supabase.from("curriculum_unit_content").select("*").eq("id", requestedUnit).eq("content_status", "ready").maybeSingle();
        if (unit) {
          setSelectedCurriculumUnit(unit);
          setSubject(unit.subject);
          if (unit.primary_skill_id) setSkillCode(unit.primary_skill_id);
          setTargetGrade(Number(unit.grade_level || 2));
          setSelectedOutcomeId(unit.outcome_id);
          setExtraText(formatCurriculumUnitForQuestionGeneration(unit));
          setMaterialRoleOverride(unit.learning_track === "school_core" ? "school_core" : "enrichment");
        }
      }
      setLoadingSkills(false);
    }
    fetchSkills();
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadMaterials() {
      const { data, error } = await supabase.from("material_sources")
        .select("id, subject, skill_id, title, original_filename, extraction_status, extraction_notes, extracted_text, summary, outline, learning_objectives, key_concepts, definitions, examples, page_count, grade_min, grade_max, material_role, source_authority, source_url, source_document_title, source_is_official, framework_id, alignment_status, created_at")
        .order("created_at", { ascending: false }).limit(50);
      if (!cancelled && !error) setMaterials(data || []);
    }
    loadMaterials();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadCurriculumOutcomes() {
      const grade = targetGrade;
      const { data, error } = await supabase.from("curriculum_outcomes").select("*")
        .eq("subject", subject).lte("grade_min", grade).gte("grade_max", grade)
        .order("sort_order", { ascending: true });
      if (cancelled) return;
      const rows = error ? [] : (data || []);
      setCurriculumOutcomes(rows);
      setSelectedOutcomeId((current) => rows.some((item: SupabaseRow) => item.id === current)
        ? current
        : rows.some((item: SupabaseRow) => item.id === selectedCurriculumUnit?.outcome_id) ? String(selectedCurriculumUnit?.outcome_id ?? "") : "");
    }
    if (subject && skillCode && skills.length) loadCurriculumOutcomes();
    return () => { cancelled = true; };
  }, [subject, skillCode, skills, targetGrade, selectedCurriculumUnit]);


  // Berapa soal yang sudah ada untuk materi ini, dan berapa pola kalimat yang berbeda.
  useEffect(() => {
    if (!skillCode) return;
    let cancelled = false;
    async function loadStats() {
      const { data } = await supabase.from("questions").select("prompt").eq("skill_id", skillCode).limit(3000);
      if (cancelled) return;
      const rows = (data || []) as { prompt: string }[];
      setStats({ n: rows.length, patterns: new Set(rows.map((r) => templateKey(r.prompt))).size });
    }
    loadStats();
    return () => {
      cancelled = true;
    };
  }, [skillCode, logs.length]);

  const log = (line: string) => setLogs((prev) => [...prev, line]);
  const addCustomTopic = async () => {
    const subjectName = newSubject.trim() || subject.trim();
    const topicName = newTopic.trim();
    if (!subjectName || !topicName) {
      alert("Isi nama mata pelajaran dan nama materi/topik.");
      return;
    }
    if (subjectName.length > 80 || topicName.length > 160) {
      alert("Nama mata pelajaran maksimal 80 karakter dan topik maksimal 160 karakter.");
      return;
    }
    setTopicBusy(true);
    const id = "CUSTOM-" + crypto.randomUUID();
    const { data, error } = await supabase.from("custom_learning_topics")
      .insert({ id, subject: subjectName, name: topicName, grade_level: 2 })
      .select("*").single();
    if (error) {
      log("❌ Gagal menambahkan materi: " + error.message + ". Pastikan migrasi perpustakaan materi sudah diterapkan.");
    } else {
      const item = { skill_id: data.id, subject: data.subject, domain: "Materi tambahan", name: data.name, grade_level: data.grade_level, grade_min: data.grade_min, grade_max: data.grade_max, learning_track: data.learning_track, placement_required: data.placement_required, is_custom: true };
      setSkills((prev) => [...prev, item]);
      setSubject(data.subject);
      setSkillCode(data.id);
      setBabId("");
      setExtraText("");
      setSelectedMaterialId(null);
      setNewSubject("");
      setNewTopic("");
      log("✅ Materi baru ditambahkan: " + data.subject + " — " + data.name + ".");
    }
    setTopicBusy(false);
  };


  const info = MATERI[skillCode];
  const subjectScopes = scopesFor(subject);
  const mappedScopes: Scope[] = info ? (info.scopeIds.map((id) => SCOPES.find((s) => s.id === id)).filter(Boolean) as Scope[]) : [];
  const chosenBab = subjectScopes.find((s) => s.id === babId);
  const scopes: Scope[] = mappedScopes.length > 0 ? mappedScopes : chosenBab ? [chosenBab] : [];
  const needsText = scopes.length === 0;
  const autoKinds = info ? AUTO_KINDS.filter((k) => info.autos.includes(k.id)) : [];
  const needsBab = !info && subjectScopes.length > 0;

  const existingKeys = async (subjectName: string) => {
    const existing = new Set<string>();
    for (let from = 0; from < 50000; from += 1000) {
      let res: SupabaseRow = await supabase.from("questions").select("prompt, audio, visual").eq("subject", subjectName).order("id", { ascending: true }).range(from, from + 999);
      if (res.error) res = await supabase.from("questions").select("prompt, audio").eq("subject", subjectName).order("id", { ascending: true }).range(from, from + 999);
      const rows: SupabaseRow[] | null = res.data;
      if (!rows) break;
      rows.forEach((r) => existing.add(questionKey(r)));
      if (rows.length < 1000) break;
    }
    return existing;
  };

  // ---------- Cara 1: otomatis (kunci pasti benar) ----------
  const runAuto = async () => {
    if (autoKinds.length === 0) return;
    if (selectedMaterialId) {
      const selectedSource = materials.find((item: SupabaseRow) => item.id === selectedMaterialId);
      if (!selectedSource || selectedSource.subject !== subject || (selectedSource.grade_min && selectedSource.grade_max && (targetGrade < selectedSource.grade_min || targetGrade > selectedSource.grade_max))) {
        alert("Sumber materi yang dipilih tidak sesuai dengan mata pelajaran atau kelas sasaran. Pilih ulang sumbernya.");
        return;
      }
    }

        setBusy(true);
    setLogs(["⏳ Memeriksa soal yang sudah ada..."]);
    try {
      const existing = await existingKeys(subject);
      const kinds = autoKind === "campur" ? autoKinds.map((k) => k.id) : [autoKind];
      const batch = makeMixed(kinds, autoCount, existing, skillCode);
      if (batch.length === 0) throw new Error("Semua variasi jenis ini sudah ada. Coba Cara 2 (AI) untuk soal baru.");
      const stamp = crypto.randomUUID();
      const payload = batch.map((q, i) => {
        const row: Record<string, unknown> = {
          id: "AUTO-" + stamp + "-" + i,
          skill_id: skillCode,
          subject,
          curriculum_outcome_id: selectedOutcomeId || null,
          ...(selectedCurriculumUnit ? { curriculum_unit_id: selectedCurriculumUnit.id, curriculum_unit_link_type: "generated_from", source_section: selectedCurriculumUnit.unit_title } : {}),
          q_type: "MCQ",
          difficulty: q.difficulty,
          prompt: q.prompt,
          options_json: q.options,
          answer: q.answer,
          explain: q.explain,
        };
        if (q.audio) row.audio = q.audio;
        if (q.visual) row.visual = q.visual;
        return row;
      });
      const { error } = await supabase.from("questions").insert(payload);
      if (error) {
        if (/visual/i.test(error.message)) throw new Error("Kolom 'visual' belum ada di database. Jalankan dulu perintah SQL dari panduan.");
        throw error;
      }
      log("🎉 " + payload.length + " soal ditambahkan." + (batch.length < autoCount ? " Variasi materi ini hampir habis, lanjutkan dengan AI." : ""));
    } catch (e: unknown) {
      log("❌ " + ((e instanceof Error ? e.message : String(e))));
    } finally {
      setBusy(false);
    }
  };

  // ---------- Cara 2: AI + dua pemeriksaan ----------
  const runAI = async () => {
    if (selectedMaterialId) {
      const selectedSource = materials.find((item: SupabaseRow) => item.id === selectedMaterialId);
      if (!selectedSource || selectedSource.subject !== subject || (selectedSource.grade_min && selectedSource.grade_max && (targetGrade < selectedSource.grade_min || targetGrade > selectedSource.grade_max))) {
        alert("Sumber materi yang dipilih tidak sesuai dengan mata pelajaran atau kelas sasaran. Pilih ulang sumbernya.");
        return;
      }
    }
        if (needsText && !extraText.trim()) {
      alert("Materi ini belum punya cakupan buku. Tulis materinya di 'Pengaturan lanjutan'.");
      return;
    }
    setBusy(true);
    setLogs(["⏳ Memeriksa soal yang sudah ada..."]);
    try {
      const known = new Set<string>();
      for (let from = 0; from < 50000; from += 1000) {
        const { data } = await supabase.from("questions").select("prompt").eq("subject", subject).order("id", { ascending: true }).range(from, from + 999);
        if (!data) break;
        data.forEach((row: SupabaseRow) => known.add(normalizeText(row.prompt || "")));
        if (data.length < 1000) break;
      }
      const { data: recent } = await supabase.from("questions").select("prompt").eq("skill_id", skillCode).order("created_at", { ascending: false }).limit(50);
      const avoidList = (recent || []).map((r: SupabaseRow) => "- " + r.prompt).join("\n") || "- (belum ada)";

      const chosenOutcome = curriculumOutcomes.find((item) => item.id === selectedOutcomeId);
      const curriculumInstruction = chosenOutcome
        ? "KOMPETENSI TARGET: " + chosenOutcome.outcome_title + "\nRINGKASAN KOMPETENSI: " + chosenOutcome.outcome_summary + "\nPastikan setiap soal benar-benar mengukur kompetensi target ini."
        : "KOMPETENSI TARGET BELUM DIPETAKAN KE CP RESMI UNTUK KELAS INI. Perlakukan soal sebagai penguatan/pengayaan, jangan mengklaim sebagai capaian inti sekolah.";
      const prompt = buildGenerationPrompt({
        subject,
        scopes,
        extraText: [extraText, curriculumInstruction].filter(Boolean).join("\n\n"),
        difficulty,
        count: aiCount + 6,
        avoidList,
        optionCount: subject === "Matematika" ? 3 : 4,
      });
      log("⏳ AI sedang membuat soal...");
      const generated = parseArray(await askAI(prompt, scopes.length > 0 ? "generate_v3" : "generate_generic", 0.9));
      log("✅ AI membuat " + generated.length + " soal. ⏳ Pemeriksaan tahap 1...");

      const nearDuplicateSet = dedupeNearDuplicates([
        ...(recent || []).map((r: SupabaseRow, index: number) => ({ id: "recent-" + index, prompt: String(r.prompt || "") })),
        ...generated.map((q: SupabaseRow, index: number) => ({ id: "candidate-" + index, prompt: String(q.prompt || "") })),
      ]);
      const nearDuplicateIds = new Set(nearDuplicateSet.map((q) => q.id));

      const limits = scopes.map((s) => s.maxNumber).filter((n): n is number => typeof n === "number");
      const maxNumber = limits.length > 0 ? Math.max(...limits) : undefined;
      const why: Record<string, number> = {};
      const reject = (reason: string) => {
        why[reason] = (why[reason] || 0) + 1;
      };
      const stage1: SupabaseRow[] = [];
      for (const [questionIndex, q] of generated.entries()) {
        const options = Array.isArray(q.options) ? q.options.map((o: unknown) => String(o).trim()) : [];
        const answer = String(q.answer ?? "").trim();
        const key = normalizeText(String(q.prompt || ""));
        if (q.status !== "READY") reject("status bukan READY");
        else if (q.needs_visual || q.needs_audio) reject("butuh gambar/suara");
        else if (!isGoodQuestion({ id: "x", subject, prompt: q.prompt, options_json: options, answer })) reject("bentuk soal rusak / bahasa tidak sesuai mapel");
        else if (String(q.explanation || q.explain || "").trim().length < 12) reject("pembahasan kosong/terlalu pendek");
        else if (normalizeText(String(q.recomputed_answer ?? "")) !== normalizeText(answer)) reject("hitung ulang berbeda");
        else if (subject === "Matematika" && checkMath(String(q.prompt), answer, maxNumber) !== "ok") reject("hitungan/batas angka salah");
        else if (known.has(key)) reject("kembar dengan soal lama");
        else if (!nearDuplicateIds.has("candidate-" + questionIndex)) reject("terlalu mirip dengan soal terbaru");
        else {
          known.add(key);
          stage1.push({ ...q, options, answer });
        }
      }
      log("🔍 Lolos tahap 1: " + stage1.length + " dari " + generated.length);
      if (stage1.length === 0) throw new Error("Semua soal ditolak. Alasan: " + JSON.stringify(why));

      log("⏳ Pemeriksaan tahap 2 (AI menjawab sendiri)...");
      const solverPrompt = stage1.map((q, i) => i + 1 + ". " + q.prompt + "\n   Pilihan: " + q.options.join(" | ")).join("\n");
      const solved = parseArray(await askAI(solverPrompt, "solve", 0));
      const accepted: SupabaseRow[] = [];
      stage1.forEach((q, i) => {
        if (normalizeText(String(solved[i] ?? "")) === normalizeText(String(q.answer ?? ""))) accepted.push(q);
        else reject("jawaban uji berbeda dari kunci");
      });
      const final = accepted.slice(0, aiCount);
      log("🔍 Lolos tahap 2: " + accepted.length + ". Ditolak: " + (Object.keys(why).length ? JSON.stringify(why) : "tidak ada"));
      if (final.length === 0) throw new Error("Tidak ada soal yang lolos pemeriksaan. Coba lagi.");

      const stamp = crypto.randomUUID();
      const payload = final.map((q: SupabaseRow, i: number) => ({
        id: "AI-" + stamp + "-" + i + "-" + crypto.randomUUID().slice(0, 6),
        skill_id: skillCode,
        subject,
        curriculum_outcome_id: selectedOutcomeId || null,
        ...(selectedMaterialId ? { source_material_id: selectedMaterialId, source_section: selectedMaterialSectionLabel || null } : {}),
        ...(selectedCurriculumUnit ? { curriculum_unit_id: selectedCurriculumUnit.id, curriculum_unit_link_type: "generated_from", source_section: selectedCurriculumUnit.unit_title } : {}),
        q_type: "MCQ",
        difficulty: mapDifficulty(q.difficulty, difficulty),
        prompt: String(q.prompt).trim(),
        options_json: q.options,
        answer: q.answer,
        explain: q.explanation || q.explain || null,
      }));
      const { error } = await supabase.from("questions").insert(payload);
      if (error) throw error;
      log("🎉 SUKSES! " + payload.length + " soal baru lolos 2 pemeriksaan dan tersimpan.");
      if (!selectedCurriculumUnit) setExtraText("");
      setSelectedMaterialId(null);
      setSelectedMaterialSectionLabel("");
    } catch (e: unknown) {
      log("❌ " + ((e instanceof Error ? e.message : String(e))));
    } finally {
      setBusy(false);
    }
  };

  // Audit seluruh bank soal secara read-only. Tidak ada data yang diubah/dihapus.
  const runBankAudit = async () => {
    setAuditBusy(true);
    setAuditResult(null);
    setLogs(["⏳ Audit seluruh bank soal dimulai. Data hanya dibaca; tidak ada soal yang diubah."]);
    try {
      const rows: QuestionRow[] = [];
      const pageSize = 500;
      const auditLimit = 200000;
      let reachedLimit = false;
      for (let from = 0; from < auditLimit; from += pageSize) {
        const { data, error } = await supabase.from("questions")
          .select("id, subject, skill_id, q_type, prompt, options_json, answer, explain, difficulty, audio, visual, source_material_id, curriculum_unit_id, curriculum_unit_link_type, created_by, created_at")
          .order("created_at", { ascending: true })
          .order("id", { ascending: true })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        rows.push(...(data || []));
        if (!data || data.length < pageSize) break;
        if (from + pageSize >= auditLimit) reachedLimit = true;
      }
      const validRows = rows.filter((q) => isGoodQuestion(q));
      const invalidRows = rows.filter((q) => !isGoodQuestion(q));
      const englishMath = rows.filter((q) => q.subject === "Matematika" && hasEnglishQuestionSentence(String(q.prompt || ""))).length;
      const missingExplanation = rows.filter((q) => !String(q.explain || "").trim()).length;
      const missingDifficulty = rows.filter((q) => !String(q.difficulty || "").trim()).length;
      const wrongMath = rows.filter((q) => {
        if (q.subject !== "Matematika") return false;
        const prompt = String(q.prompt || "");
        if (!/\d+\s*[+\-×x*]\s*\d+\s*=/.test(prompt)) return false;
        return checkMath(prompt, String(q.answer || "")) === "salah";
      }).length;
      const exactDuplicateIds = new Set<string>();
      const exactPromptRows = new Map<string, string[]>();
      const rowsBySubject = new Map<string, QuestionRow[]>();
      for (const q of rows) {
        const subjectKey = String(q.subject || "Tanpa mapel");
        const normalizedPrompt = normalizeText(String(q.prompt || ""));
        const key = subjectKey + "|" + normalizedPrompt;
        if (normalizedPrompt) {
          const matchingIds = exactPromptRows.get(key) || [];
          matchingIds.push(String(q.id));
          exactPromptRows.set(key, matchingIds);
        }
        const subjectRows = rowsBySubject.get(subjectKey) || [];
        subjectRows.push(q);
        rowsBySubject.set(subjectKey, subjectRows);
      }
      for (const ids of exactPromptRows.values()) ids.slice(1).forEach((id) => exactDuplicateIds.add(id));
      const exactDuplicates = exactDuplicateIds.size;
      // Approximate near-duplicate scan within the same subject and bounded chronological windows.
      const nearDuplicateIds = new Set<string>();
      const windowSize = 250;
      const stepSize = 200;
      for (const subjectRows of rowsBySubject.values()) {
        for (let from = 0; from < subjectRows.length; from += stepSize) {
          const window = subjectRows.slice(from, Math.min(subjectRows.length, from + windowSize));
          const keptIds = new Set(dedupeNearDuplicates(window).map((q) => String(q.id)));
          window.forEach((q) => { if (!keptIds.has(String(q.id))) nearDuplicateIds.add(String(q.id)); });
        }
      }
      exactDuplicateIds.forEach((id) => nearDuplicateIds.delete(id));
      const nearDuplicates = nearDuplicateIds.size;
      const duplicates = new Set([...exactDuplicateIds, ...nearDuplicateIds]).size;
      const sourceDerived = rows.filter((q) => Boolean(q.source_material_id)).length;
      const unitMapped = rows.filter((q) => Boolean(q.curriculum_unit_id) && q.curriculum_unit_link_type === "mapped").length;
      const unitGenerated = rows.filter((q) => Boolean(q.curriculum_unit_id) && q.curriculum_unit_link_type === "generated_from").length;
      const bySubjectMap = new Map<string, number>();
      rows.forEach((q) => bySubjectMap.set(String(q.subject || "Tanpa mapel"), (bySubjectMap.get(String(q.subject || "Tanpa mapel")) || 0) + 1));
      const bySubject = Array.from(bySubjectMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([name,count]) => name + ": " + count + " soal");
      const difficultyMap = new Map<string, number>();
      const typeMap = new Map<string, number>();
      rows.forEach((q) => {
        const difficultyName = String(q.difficulty || "Belum diisi");
        const typeName = String(q.q_type || "Belum diisi");
        difficultyMap.set(difficultyName, (difficultyMap.get(difficultyName) || 0) + 1);
        typeMap.set(typeName, (typeMap.get(typeName) || 0) + 1);
      });
      const byDifficulty = Array.from(difficultyMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([name,count]) => name + ": " + count + " soal");
      const byType = Array.from(typeMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([name,count]) => name + ": " + count + " soal");
      const samples = invalidRows.slice(0, 8).map((q) => "[" + q.subject + " / " + q.skill_id + "] " + String(q.prompt || "").slice(0, 130));
      const englishSamples = rows.filter((q) => q.subject === "Matematika" && hasEnglishQuestionSentence(String(q.prompt || ""))).slice(0, 5)
        .map((q) => "[" + q.skill_id + "] " + String(q.prompt || "").slice(0, 150));
      const wrongMathSamples = rows.filter((q) => {
        if (q.subject !== "Matematika") return false;
        const prompt = String(q.prompt || "");
        return /\d+\s*[+\-×x*]\s*\d+\s*=/.test(prompt) && checkMath(prompt, String(q.answer || "")) === "salah";
      }).slice(0, 5).map((q) => "[" + q.skill_id + "] " + String(q.prompt || "").slice(0, 150) + " → " + String(q.answer || ""));
      setAuditResult({ total: rows.length, valid: validRows.length, invalid: invalidRows.length, englishMath, duplicates, exactDuplicates, nearDuplicates, sourceDerived, unitMapped, unitGenerated, missingExplanation, wrongMath, missingDifficulty, samples, englishSamples, wrongMathSamples, bySubject, byDifficulty, byType });
      log("✅ Audit selesai untuk seluruh bank: " + rows.length + " soal.");
      log("Struktur layak: " + validRows.length + "; perlu ditinjau: " + invalidRows.length + ".");
      log("Math terdeteksi berbahasa Inggris: " + englishMath + "; hitungan sederhana tidak cocok: " + wrongMath + ".");
      log("Tanpa pembahasan: " + missingExplanation + "; tanpa tingkat kesulitan: " + missingDifficulty + ".");
      log("Duplikat persis: " + exactDuplicates + "; mirip (perkiraan): " + nearDuplicates + "; gabungan unik: " + duplicates + ".");
      log("Soal yang bersumber dari materi unggahan: " + sourceDerived + ".");
      log("Soal dipetakan ke unit kurikulum: " + unitMapped + "; dibuat langsung dari unit: " + unitGenerated + ".");
      if (reachedLimit) log("⚠️ Batas keamanan 200.000 baris tercapai. Data setelah batas ini belum dipindai.");
      log("Audit hitungan hanya memeriksa ekspresi aritmetika sederhana; soal konseptual masih perlu verifikasi isi.");
    } catch (e: unknown) {
      log("❌ Audit gagal: " + ((e instanceof Error ? e.message : String(e))));
    } finally {
      setAuditBusy(false);
    }
  };

  const uploadLearningMaterial = async () => {
    if (!materialFile) { alert("Pilih file PDF, foto, atau TXT terlebih dahulu."); return; }
    setMaterialBusy(true);
    setLogs(["⏳ Mengunggah dan membaca materi. Mohon tunggu..."]);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) throw new Error("Silakan masuk kembali.");
      const safeFilename = materialFile.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "materi";
      const storagePath = sessionData.session.user.id + "/" + crypto.randomUUID() + "/" + safeFilename;
      const { error: storageError } = await supabase.storage.from("learning-materials").upload(storagePath, materialFile, {
        contentType: materialFile.type,
        upsert: false,
      });
      if (storageError) throw new Error("Gagal mengunggah file ke penyimpanan pribadi: " + storageError.message);
      const chosenSkill = skills.find((item) => item.skill_id === skillCode);
      const targetGradeMin = Number(chosenSkill?.grade_min || targetGrade);
      const targetGradeMax = Number(chosenSkill?.grade_max || targetGrade);
      let response: Response;
      try {
        response = await fetch("/api/materials", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + sessionData.session.access_token,
          },
          body: JSON.stringify({
            storage_path: storagePath,
            original_filename: safeFilename,
            mime_type: materialFile.type,
            subject,
            skill_id: skillCode || null,
            grade_min: targetGradeMin,
            grade_max: targetGradeMax,
            material_role: materialRole,
          }),
        });
      } catch (requestError) {
        // The server may have saved the material before the connection was interrupted.
        // Keep the private object; deleting it here could leave a database row pointing to a missing file.
        throw new Error("Koneksi terputus setelah upload. File tetap disimpan sementara; periksa daftar materi sebelum mengunggah ulang. " + (requestError instanceof Error ? requestError.message : ""));
      }
      const result = await response.json();
      if (!response.ok) {
        await supabase.storage.from("learning-materials").remove([storagePath]);
        throw new Error(result.error || "Materi gagal diproses.");
      }
      const material = result.material;
      setMaterials((prev) => [material, ...prev.filter((item) => item.id !== material.id)]);
      setReviewingMaterial(material);
      setReviewText(material.extracted_text || "");
      setReviewSummary(material.summary || "");
      setMaterialFile(null);
      log("✅ Teks sumber berhasil disimpan. Status: perlu diperiksa orang tua.");
      if (result.summaryWarning) log("⚠️ Isi materi aman tersimpan, tetapi ringkasan otomatis belum selesai: " + result.summaryWarning);
      if (material.extraction_notes?.length) log("⚠️ Catatan pembacaan: " + material.extraction_notes.join(" | "));
    } catch (e: unknown) {
      log("❌ " + ((e instanceof Error ? e.message : String(e))));
    } finally {
      setMaterialBusy(false);
    }
  };

  const rereadLearningMaterial = async (material: SupabaseRow) => {
    setMaterialBusy(true);
    setLogs(["⏳ Membaca ulang file asli dan menyusun ringkasan materi..."]);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) throw new Error("Silakan masuk kembali.");
      const response = await fetch("/api/materials", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + sessionData.session.access_token,
        },
        body: JSON.stringify({ material_id: material.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Materi gagal dibaca ulang.");
      const updated = result.material;
      setMaterials((prev) => prev.map((item) => item.id === updated.id ? updated : item));
      setReviewingMaterial(updated);
      setReviewText(updated.extracted_text || "");
      setReviewSummary(updated.summary || "");
      log("✅ File asli selesai dibaca ulang. Periksa ringkasan dan seluruh isi sebelum menyetujui.");
      if (result.summaryWarning) log("⚠️ Isi materi aman tersimpan, tetapi ringkasan otomatis belum selesai: " + result.summaryWarning);
      if (updated.extraction_notes?.length) log("⚠️ Catatan: " + updated.extraction_notes.join(" · "));
    } catch (e: unknown) {
      log("❌ " + ((e instanceof Error ? e.message : String(e))));
    } finally {
      setMaterialBusy(false);
    }
  };

  const approveLearningMaterial = async () => {
    if (!reviewingMaterial || reviewText.trim().length < 80) {
      alert("Periksa hasil bacaan. Materi harus berisi minimal 80 karakter sebelum disetujui.");
      return;
    }
    const reviewFlags = Array.isArray(reviewingMaterial.extraction_notes) ? reviewingMaterial.extraction_notes : [];
    const blockingFlags = reviewFlags.filter((note: string) => /(terpotong|dipotong|MAX_TOKENS|tidak terbaca|belum lengkap|PERIKSA KLASIFIKASI)/i.test(String(note)));
    if (reviewingMaterial.alignment_status === "blocked_incomplete") blockingFlags.push("Sumber ini ditandai tidak lengkap dan tidak boleh disetujui.");
    if (blockingFlags.length) {
      alert("Materi belum aman disetujui. Perbaiki catatan pembacaan/klasifikasi terlebih dahulu: " + blockingFlags.join(" · "));
      return;
    }
    if (reviewSummary.trim().length < 80 || !Array.isArray(reviewingMaterial.outline) || reviewingMaterial.outline.length === 0) {
      alert("Ringkasan dan peta bab belum lengkap. Jalankan Baca ulang file asli + ringkas sebelum menyetujui.");
      return;
    }
    setMaterialBusy(true);
    const { data, error } = await supabase.from("material_sources")
      .update({ extracted_text: reviewText.trim().slice(0, 100000), summary: reviewSummary.trim().slice(0, 6000), extraction_status: "approved", alignment_status: "needs_alignment", approved_at: new Date().toISOString() })
      .eq("id", reviewingMaterial.id)
      .select("id, subject, skill_id, title, original_filename, mime_type, file_size_bytes, extraction_status, extraction_notes, extracted_text, summary, outline, learning_objectives, key_concepts, definitions, examples, page_count, grade_min, grade_max, material_role, source_authority, source_url, source_document_title, source_is_official, framework_id, alignment_status, created_at")
      .single();
    if (error) {
      log("❌ Gagal menyetujui materi: " + error.message);
    } else {
      setMaterials((prev) => prev.map((item) => item.id === data.id ? data : item));
      setReviewingMaterial(null);
      log("✅ Isi materi dan ringkasannya disetujui. Materi sekarang dapat dipakai sebagai sumber generator.");
    }
    setMaterialBusy(false);
  };

  const rejectLearningMaterial = async () => {
    if (!reviewingMaterial) return;
    setMaterialBusy(true);
    const { data, error } = await supabase.from("material_sources")
      .update({ extraction_status: "rejected", approved_at: null })
      .eq("id", reviewingMaterial.id)
      .select("id, subject, skill_id, title, original_filename, mime_type, file_size_bytes, extraction_status, extraction_notes, extracted_text, summary, outline, learning_objectives, key_concepts, definitions, examples, page_count, created_at")
      .single();
    if (error) log("❌ Gagal menandai materi: " + error.message);
    else {
      setMaterials((prev) => prev.map((item) => item.id === data.id ? data : item));
      setReviewingMaterial(null);
      log("Materi ditandai tidak layak. Materi tidak digunakan oleh generator.");
    }
    setMaterialBusy(false);
  };

  const applyApprovedMaterial = (material: SupabaseRow, sectionIndex?: number) => {
    if (material.extraction_status !== "approved") return;
    if (material.subject !== subject) {
      alert("Mata pelajaran sumber berbeda. Pilih mata pelajaran yang sama terlebih dahulu.");
      return;
    }
    if (material.grade_min && material.grade_max && (targetGrade < material.grade_min || targetGrade > material.grade_max)) {
      alert("Rentang kelas sumber tidak sesuai dengan tingkat kelas materi yang dipilih.");
      return;
    }
    if (material.skill_id && material.skill_id !== skillCode) {
      alert("Materi ini terikat ke topik lain. Pilih topik yang sesuai terlebih dahulu.");
      return;
    }
    const outline = Array.isArray(material.outline) ? material.outline : [];
    const selectedPart = sectionIndex !== undefined ? outline[sectionIndex] : null;
    const fullText = String(material.extracted_text || "");
    let sourceBody = fullText;
    if (selectedPart) {
      const located = outline.map((part: SupabaseRow, index: number) => ({
        index,
        heading: String(part?.heading || "").trim(),
        level: Math.max(1, Math.min(3, Number(part?.level || 1))),
        position: String(part?.heading || "").trim()
          ? fullText.toLocaleLowerCase().indexOf(String(part.heading).trim().toLocaleLowerCase())
          : -1,
      })).filter((part: SupabaseRow) => part.position >= 0).sort((a: SupabaseRow, b: SupabaseRow) => a.position - b.position);
      const start = located.find((part: SupabaseRow) => part.index === sectionIndex)?.position ?? -1;
      if (start >= 0) {
        const currentLevel = Math.max(1, Math.min(3, Number(selectedPart.level || 1)));
        const nextSection = located.find((part: SupabaseRow) => part.position > start && part.level <= currentLevel);
        sourceBody = fullText.slice(start, nextSection?.position ?? fullText.length).trim();
      } else {
        sourceBody = [
          selectedPart.heading,
          String(selectedPart.summary || ""),
          "Bagian teks asli tidak ditemukan secara tepat; gunakan ringkasan bagian ini sebagai batas sumber sementara.",
        ].join("\n");
      }
    }
    const sectionLabel = selectedPart ? String(selectedPart.heading || "Bagian terpilih") : "Seluruh dokumen";
    const source = [
      "SUMBER MATERI YANG SUDAH DIPERIKSA ORANG TUA: " + material.title,
      "CAKUPAN YANG DIPILIH: " + sectionLabel,
      selectedPart?.parent_heading ? "BAB INDUK: " + selectedPart.parent_heading : "",
      "RINGKASAN MATERI: " + String(selectedPart?.summary || material.summary || ""),
      "TUJUAN BELAJAR: " + JSON.stringify(material.learning_objectives || []),
      "KONSEP PENTING: " + JSON.stringify(material.key_concepts || []),
      "ISI TEKS SUMBER UNTUK CAKUPAN TERPILIH:",
      sourceBody,
    ].filter(Boolean).join("\n");
    setExtraText(source.slice(0, 24000));
    setSelectedMaterialId(material.id ? String(material.id) : null);
    setSelectedMaterialSectionLabel(sectionLabel);
    log("📘 " + material.title + " · " + sectionLabel + " dimasukkan sebagai sumber generator AI." +
      (source.length > 24000 ? " Bagian sumber dibatasi 24.000 karakter untuk satu permintaan soal." : ""));
  };

  const backup = async (table: string, file: string) => {
    setLogs(["⏳ Menyiapkan cadangan " + table + "..."]);
    try {
      const n = await downloadTable(table, file);
      log(n > 0 ? "✅ " + n + " baris diunduh ke " + file : "Tabel " + table + " masih kosong.");
    } catch (e: unknown) {
      log("❌ " + ((e instanceof Error ? e.message : String(e))));
    }
  };

  const subjectsList = [...new Set(skills.map((s) => s.subject))];
  const skillsOfSubject = skills.filter((s) => s.subject === subject);

  if (loadingSkills) return <div className="p-8 text-center">Memuat data...</div>;

  return (
    <div className="mx-auto mt-2 mx-auto mt-2 w-full min-w-0 max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <span className="kid-owl text-6xl" aria-hidden="true">✨</span>
        <div>
          <h1 className="text-3xl font-bold">Buat Soal Baru</h1>
          <p className="mt-1 text-muted-foreground">Pilih materi, lalu pilih cara membuat soal. Sisanya terisi sendiri.</p>
        </div>
      </div>

      {/* LANGKAH 1 */}
      <div className="space-y-4 rounded-3xl bg-card p-6 shadow-sm">
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 space-y-3">
          <p className="font-bold text-emerald-900">🧭 Rekomendasi otomatis dari riwayat {anak ? anak.full_name : "anak"}</p>
          {!anak && <p className="text-sm text-emerald-900">Pilih profil anak di Latihan Interaktif dulu, supaya rekomendasi bisa dihitung.</p>}
          {anak && rekomendasi && rekomendasi.lanjut.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-emerald-900">Lanjut ke materi berikutnya (urutan kurikulum, per mapel):</p>
              {rekomendasi.lanjut.slice(0, 8).map((r) => (
                <button key={r.skill_id} type="button" onClick={() => { setSubject(r.subject); setSkillCode(r.skill_id); setSelectedCurriculumUnit(null); }} className="block w-full rounded-xl border bg-white p-3 text-left text-sm hover:bg-emerald-100">
                  <b>{r.name}</b> · {r.subject}
                </button>
              ))}
            </div>
          )}
          {anak && rekomendasi && rekomendasi.perlu.length === 0 && rekomendasi.tipis.length === 0 && rekomendasi.lanjut.length === 0 && (
            <p className="text-sm text-emerald-900">Belum ada riwayat yang cukup untuk direkomendasikan. Coba latihan dulu.</p>
          )}
          {anak && rekomendasi && rekomendasi.perlu.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-emerald-900">Perlu diperkuat (ketepatan di bawah 70%, minimal 3 jawaban):</p>
              {rekomendasi.perlu.slice(0, 6).map((r) => (
                <button key={r.skill_id} type="button" onClick={() => { setSubject(r.subject); setSkillCode(r.skill_id); setSelectedCurriculumUnit(null); }} className="block w-full rounded-xl border bg-white p-3 text-left text-sm hover:bg-emerald-100">
                  <b>{r.name}</b> · {r.subject} · benar {r.benar} dari {r.total}
                </button>
              ))}
            </div>
          )}
          {anak && rekomendasi && rekomendasi.tipis.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-emerald-900">Bank soal masih sedikit (kurang dari 15 soal):</p>
              {rekomendasi.tipis.slice(0, 6).map((r) => (
                <button key={r.skill_id} type="button" onClick={() => { setSubject(r.subject); setSkillCode(r.skill_id); setSelectedCurriculumUnit(null); }} className="block w-full rounded-xl border bg-white p-3 text-left text-sm hover:bg-emerald-100">
                  <b>{r.name}</b> · {r.subject} · baru {r.jumlah} soal
                </button>
              ))}
            </div>
          )}
        </div>

        <h2 className="text-xl font-bold">1️⃣ Pilih materi</h2>
        <div className="space-y-1">
          <label className="text-sm font-bold">Kelas sasaran belajar</label>
          <select value={targetGrade} onChange={(e) => { const next = Number(e.target.value); setTargetGrade(next); if (selectedCurriculumUnit && selectedCurriculumUnit.grade_level !== next) setSelectedCurriculumUnit(null); }} className="w-full rounded-2xl border bg-card p-3">
            {[1,2,3,4,5,6].map((grade) => <option key={grade} value={grade}>Kelas {grade}</option>)}
          </select>
          <p className="text-xs text-muted-foreground">Pemetaan CP otomatis mengikuti fase kelas: A (1–2), B (3–4), C (5–6). Untuk materi pengayaan, pilih tingkat yang benar-benar sesuai kemampuan anak.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label className="text-sm font-bold">Mata pelajaran</label>
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setBabId("");
                setSelectedMaterialId(null);
                setSelectedCurriculumUnit(null);
                setExtraText("");
                const first = skills.find((s) => s.subject === e.target.value);
                setSkillCode(first?.skill_id ?? "");
              }}
              className="w-full rounded-2xl border bg-card p-3"
            >
              {subjectsList.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold">Materi</label>
            <select value={skillCode} onChange={(e) => { setSkillCode(e.target.value); setBabId(""); setExtraText(""); setSelectedMaterialId(null); setSelectedCurriculumUnit(null); }} className="w-full rounded-2xl border bg-card p-3">
              {skillsOfSubject.map((s) => (
                <option key={s.skill_id} value={s.skill_id}>
                  {s.name}{MATERI[s.skill_id]?.beyondBook ? " (pengayaan)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <details className="rounded-2xl border bg-muted/40 p-4">
          <summary className="cursor-pointer font-bold">＋ Menu terpisah: tambah mata pelajaran atau materi baru (hanya jika belum ada)</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-semibold">Mata pelajaran</label>
              <input value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder={subject || "Contoh: IPA, Seni Budaya, IPS"} className="w-full rounded-xl border bg-background p-3 text-sm" maxLength={80} />
              <p className="text-xs text-muted-foreground">Kosongkan untuk memakai mapel yang sedang dipilih.</p>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Nama materi / topik</label>
              <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Contoh: Bagian tubuh tumbuhan" className="w-full rounded-xl border bg-background p-3 text-sm" maxLength={160} />
            </div>
          </div>
          <button onClick={addCustomTopic} disabled={topicBusy || !newTopic.trim()} className="mt-3 w-full rounded-full bg-secondary py-3 font-bold text-secondary-foreground disabled:opacity-50">
            {topicBusy ? "Menyimpan..." : "Simpan materi baru"}
          </button>
          <p className="mt-2 text-xs text-muted-foreground">Materi tambahan ini khusus akun orang tua. Setelah dibuat, pilih atau unggah sumber materi untuk mengisi cakupan belajar dan membuat soal.</p>
        </details>

        <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm">
          <p className="font-bold text-violet-950">🔗 Alur materi {subject}</p>
          {(() => {
            const seri = skills.filter((k) => k.subject === subject).sort((a, b) => a.skill_id.localeCompare(b.skill_id));
            const idx = seri.findIndex((k) => k.skill_id === skillCode);
            if (idx < 0) return <p className="text-violet-900">Pilih materi untuk melihat alurnya.</p>;
            const prev = seri[idx - 1];
            const next = seri[idx + 1];
            return (
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <button type="button" disabled={!prev} onClick={() => prev && setSkillCode(prev.skill_id)} className="rounded-xl border bg-white p-2 text-left disabled:opacity-40">← {prev ? prev.name : "Awal alur"}</button>
                <div className="rounded-xl bg-violet-600 p-2 font-semibold text-white">● {seri[idx].name}</div>
                <button type="button" disabled={!next} onClick={() => next && setSkillCode(next.skill_id)} className="rounded-xl border bg-white p-2 text-left disabled:opacity-40">{next ? next.name : "Akhir alur"} →</button>
              </div>
            );
          })()}
        </div>
        {needsBab && (
          <div className="space-y-1">
            <label className="text-sm font-bold">Bab di buku</label>
            <select value={babId} onChange={(e) => setBabId(e.target.value)} className="w-full rounded-2xl border bg-card p-3">
              <option value="">-- Pilih bab --</option>
              {subjectScopes.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
        )}

        {selectedCurriculumUnit && <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm">
          <p className="font-bold text-sky-950">Materi terkurasi dipakai sebagai sumber soal</p>
          <p className="mt-1 text-sky-900">{selectedCurriculumUnit.unit_title} · {selectedCurriculumUnit.learning_track === "school_core" ? "Materi inti buku sekolah" : "Pengayaan bertahap"}</p>
          <p className="mt-1 text-xs leading-5 text-sky-800">Tujuan, konsep, contoh, miskonsepsi dan indikator penguasaan sudah dimasukkan ke instruksi generator. Soal baru akan ditautkan ke unit ini sebagai sumber pembuatannya.</p>
        </div>}

        <div className="space-y-2 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 text-sm">
          <p className="font-bold text-indigo-950">🎯 Kompetensi kurikulum (otomatis dari materi)</p>
          {selectedCurriculumUnit
            ? <p className="text-indigo-900">{String(selectedCurriculumUnit.unit_title ?? "")}</p>
            : <p className="text-indigo-900">Materi ini belum terhubung ke bab kurikulum. Soal tetap dibuat dan ditandai sebagai pengayaan.</p>}
          {kompetensiFase.length > 0 && (
            <div className="space-y-1 rounded-xl bg-white/70 p-2 text-xs leading-5 text-indigo-900">
              <p className="font-semibold">Standar fase yang terkait:</p>
              {kompetensiFase.map((k) => (
                <p key={k.id}><b>{k.title}</b> — {k.summary}</p>
              ))}
            </div>
          )}
          {selectedOutcomeId && (
            <p className="text-xs leading-5 text-indigo-900">
              <b>Kompetensi:</b> {String(curriculumOutcomes.find((item: SupabaseRow) => item.id === selectedOutcomeId)?.outcome_title ?? "Kompetensi terkait")}
              {" — "}{String(curriculumOutcomes.find((item: SupabaseRow) => item.id === selectedOutcomeId)?.outcome_summary ?? "")}
            </p>
          )}
        </div>

        <div className="space-y-2 rounded-2xl bg-muted p-4 text-sm">
          <p>
            <b>📘 Cakupan:</b>{" "}
            {scopes.length > 0 ? scopes.map((s) => s.label).join(" + ") : needsBab ? "Pilih bab di atas." : "Belum ada cakupan buku untuk materi ini. Tulis materinya di Pengaturan lanjutan."}
          </p>
          {info?.beyondBook && <p className="text-amber-700">⚠️ Materi ini di luar buku Kelas 2 (pengayaan). Sebaiknya dikerjakan setelah materi buku dikuasai.</p>}
          {stats && (
            <p>
              <b>📚 Sudah ada:</b> {stats.n} soal dengan {stats.patterns} pola kalimat berbeda.
              {stats.n >= 50 && stats.patterns <= 3 && <span className="text-amber-700"> ⚠️ Polanya sedikit, jadi soal terasa berulang. Tambahkan soal baru.</span>}
            </p>
          )}
          {info?.tip && <p className="text-muted-foreground">💡 {info.tip}</p>}
        </div>
      </div>

      {/* LANGKAH 2 */}
      <div className="space-y-4 rounded-3xl bg-card p-6 shadow-sm">
        <h2 className="text-xl font-bold">2️⃣ Pilih cara membuat soal</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border-2 border-border p-4">
            <h3 className="font-bold">⚙️ Otomatis <span className="text-sm font-medium text-green-700">(kunci pasti benar)</span></h3>
            {autoKinds.length > 0 ? (
              <>
                <p className="text-sm text-muted-foreground">Dibuat oleh program. Termasuk soal bergambar atau audio bila cocok.</p>
                {autoKinds.length > 1 && (
                  <select value={autoKind} onChange={(e) => setAutoKind(e.target.value)} className="w-full rounded-2xl border bg-card p-2 text-sm">
                    <option value="campur">Semua jenis (campuran)</option>
                    {autoKinds.map((k) => (
                      <option key={k.id} value={k.id}>{k.label}</option>
                    ))}
                  </select>
                )}
                {autoKinds.length === 1 && <p className="text-sm font-medium">{autoKinds[0].label}</p>}
                <select value={autoCount} onChange={(e) => setAutoCount(Number(e.target.value))} className="w-full rounded-2xl border bg-card p-2 text-sm">
                  <option value={5}>5 soal</option>
                  <option value={10}>10 soal</option>
                  <option value={20}>20 soal</option>
                </select>
                <button onClick={runAuto} disabled={busy} className="w-full rounded-full bg-secondary py-3 font-bold text-secondary-foreground hover:opacity-90 disabled:opacity-50">
                  {busy ? "Memproses..." : "➕ Buat otomatis"}
                </button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada jenis otomatis untuk materi ini. Pakai AI di sebelah.</p>
            )}
          </div>

          <div className="space-y-3 rounded-2xl border-2 border-border p-4">
            <h3 className="font-bold">🤖 Dengan AI <span className="text-sm font-medium text-muted-foreground">(lebih bervariasi)</span></h3>
            <p className="text-sm text-muted-foreground">AI membuat soal sesuai cakupan, lalu diperiksa dua kali sebelum disimpan.</p>
            <select value={aiCount} onChange={(e) => setAiCount(Number(e.target.value))} className="w-full rounded-2xl border bg-card p-2 text-sm">
              <option value={5}>5 soal</option>
              <option value={10}>10 soal</option>
              <option value={20}>20 soal</option>
            </select>
            <button onClick={runAI} disabled={busy || (needsBab && !babId)} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground hover:opacity-90 disabled:opacity-50">
              {busy ? (<span className="inline-flex items-center gap-2"><Loader2 className="animate-spin" /> Memproses...</span>) : "✨ Buat dengan AI"}
            </button>
          </div>
        </div>

        <details className="rounded-2xl bg-muted p-4 text-sm">
          <summary className="cursor-pointer font-bold">Pengaturan lanjutan</summary>
          <div className="mt-3 space-y-3">
            <div className="space-y-1">
              <label className="font-bold">Tingkat kesulitan (untuk AI)</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="w-full rounded-2xl border bg-card p-2">
                <option value="Campuran">Campuran (40% mudah, 40% sedang, 20% menantang)</option>
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="HOTS">Menantang (HOTS)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-bold">{needsText ? "Materi (wajib diisi)" : "Catatan tambahan (opsional)"}</label>
              <textarea
                value={extraText}
                onChange={(e) => { setExtraText(e.target.value); setSelectedMaterialId(null); }}
                rows={4}
                className="w-full rounded-2xl border bg-card p-3"
                placeholder={needsText ? "Tempel atau tulis materi pelajaran di sini..." : "Contoh: fokus pada soal cerita tentang jajanan"}
              />
            </div>
          </div>
        </details>
      </div>

      <div className="space-y-4 rounded-3xl border-2 border-sky-200 bg-card p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-bold">📚 Perpustakaan Materi</h2>
          <p className="mt-1 text-sm text-muted-foreground">Tambahkan PDF, foto halaman buku, atau file teks. Hasil pembacaan wajib diperiksa dan disetujui orang tua sebelum dapat dipakai generator.</p>
        </div>
        <div className="rounded-2xl bg-muted p-3 text-sm">
          <p><b>Tujuan penyimpanan:</b> {subject} · {skills.find((item) => item.skill_id === skillCode)?.name || "Pilih materi"}</p>
          <p className="mt-1 text-xs text-muted-foreground">Format: PDF, JPG, PNG, WEBP, TXT · Maksimal 10 MB per file. DOC/DOCX belum didukung.</p>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-bold">Jenis sumber materi</label>
          <select value={materialRole} onChange={(e) => setMaterialRoleOverride(e.target.value)} className="w-full rounded-xl border bg-background p-3 text-sm">
            <option value="school_core">Materi inti sekolah</option>
            <option value="school_support">Penguatan / remedial sekolah</option>
            <option value="enrichment">Pengayaan / materi tambahan</option>
            <option value="teacher_reference">Referensi pendidik</option>
          </select>
          <p className="text-xs text-muted-foreground">GEYL LIA, latihan tambahan, dan materi internasional sebaiknya diberi label Pengayaan, bukan materi inti sekolah.</p>
        </div>
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain" onChange={(e) => setMaterialFile(e.target.files?.[0] || null)} className="block w-full rounded-xl border bg-background p-3 text-sm" />
        {materialFile && <p className="text-sm">File dipilih: <b>{materialFile.name}</b> ({(materialFile.size / 1024 / 1024).toFixed(2)} MB)</p>}
        <button onClick={uploadLearningMaterial} disabled={materialBusy || !materialFile} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">
          {materialBusy ? "Memproses materi..." : "⬆️ Upload dan baca materi"}
        </button>
        <div className="space-y-2">
          <h3 className="font-bold">Materi tersimpan ({materials.length})</h3>
          {materials.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada materi yang diunggah.</p> : materials.map((material) => (
            <div key={material.id} className="rounded-xl border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><p className="font-semibold">{material.title}</p><p className="text-xs text-muted-foreground">{material.subject} · {material.original_filename}</p></div>
                <span className={"rounded-full px-3 py-1 text-xs font-semibold " + (material.extraction_status === "approved" ? "bg-green-100 text-green-800" : material.extraction_status === "rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800")}>{material.extraction_status === "approved" ? "Disetujui" : material.extraction_status === "rejected" ? "Ditolak" : "Perlu diperiksa"}</span>
              </div>
              {material.summary && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{material.summary}</p>}
              <p className="mt-1 text-xs text-muted-foreground">{(material.extracted_text || "").length.toLocaleString("id-ID")} karakter isi · {(material.outline || []).length} bagian terdeteksi</p>
              <p className="mt-1 text-xs text-muted-foreground">Kelas: {material.grade_min && material.grade_max ? material.grade_min + (material.grade_max !== material.grade_min ? "–" + material.grade_max : "") : "belum ditentukan"} · Jalur: {material.material_role || "belum ditentukan"} · Pemetaan: {material.alignment_status || "belum dipetakan"}</p>
              {material.extraction_notes?.length > 0 && <p className="mt-2 text-xs text-amber-700">Catatan: {material.extraction_notes.join(" · ")}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                {material.extraction_status === "approved" && (material.outline || []).length > 0 ? (
                  <div className="mt-2 w-full space-y-2 rounded-lg bg-muted p-3">
                    <label className="block text-xs font-semibold">Pilih bab/subbab untuk dibuatkan soal</label>
                    <select
                      value={selectedMaterialSections[String(material.id ?? "")] ?? "all"}
                      onChange={(e) => setSelectedMaterialSections((prev) => ({ ...prev, [String(material.id ?? "")]: e.target.value }))}
                      className="w-full rounded-lg border bg-background p-2 text-sm"
                    >
                      <option value="all">Seluruh dokumen (cakupan luas)</option>
                      {(material.outline || []).map((part: SupabaseRow, index: number) => (
                        <option key={index} value={String(index)}>
                          {"— ".repeat(Math.max(0, Math.min(2, Number(part.level || 1) - 1)))}{part.heading}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        const chosen = selectedMaterialSections[String(material.id ?? "")] ?? "all";
                        applyApprovedMaterial(material, chosen === "all" ? undefined : Number(chosen));
                      }}
                      className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                    >
                      Gunakan cakupan terpilih untuk generator
                    </button>
                  </div>
                ) : material.extraction_status === "approved" ? (
                  <button onClick={() => applyApprovedMaterial(material)} className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">Gunakan sebagai sumber AI</button>
                ) : null}
                <button onClick={() => rereadLearningMaterial(material)} disabled={materialBusy} className="rounded-full border px-4 py-2 text-xs font-bold disabled:opacity-50">Baca ulang file asli + ringkas</button>
                <button onClick={() => { setReviewingMaterial(material); setReviewText(material.extracted_text || ""); setReviewSummary(material.summary || ""); }} className="rounded-full bg-secondary px-4 py-2 text-xs font-bold text-secondary-foreground">{material.extraction_status === "rejected" ? "Periksa ulang materi" : "Baca & periksa materi"}</button>
              </div>
            </div>
          ))}
        </div>
        {reviewingMaterial && (
          <div className="space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50/40 p-4">
            <div><h3 className="font-bold">Periksa hasil pembacaan: {reviewingMaterial.title}</h3><p className="text-xs text-muted-foreground">Periksa dua hal: ringkasan untuk memahami materi, lalu teks lengkap untuk memastikan tidak ada bagian yang terlewat. Bandingkan dengan dokumen asli. Generator hanya menerima materi setelah disetujui.</p></div>
            <div className="space-y-2 rounded-xl border bg-background p-3">
              <h4 className="font-bold text-sm">1. Ringkasan materi untuk dibaca</h4>
              <textarea value={reviewSummary} onChange={(e) => setReviewSummary(e.target.value)} rows={5} maxLength={6000} placeholder="Ringkasan isi materi akan tampil di sini..." className="w-full rounded-xl border bg-card p-3 text-sm" />
              {(reviewingMaterial.outline || []).length > 0 && <div className="space-y-2"><h5 className="font-semibold text-sm">Peta isi / submateri</h5>{reviewingMaterial.outline.map((part: SupabaseRow, index: number) => <div key={index} className="rounded-lg bg-muted p-2" style={{ marginLeft: Math.max(0, Math.min(2, Number(part.level || 1) - 1)) * 14 }}><p className="text-sm font-semibold">{index + 1}. {part.heading}{part.page_reference ? " · " + part.page_reference : ""}</p>{part.parent_heading && <p className="text-xs text-muted-foreground">Bagian dari: {part.parent_heading}</p>}<p className="text-sm text-muted-foreground">{part.summary}</p></div>)}</div>}
              {(reviewingMaterial.learning_objectives || []).length > 0 && <div><h5 className="font-semibold text-sm">Tujuan belajar</h5><ul className="list-disc pl-5 text-sm">{reviewingMaterial.learning_objectives.map((item: string, index: number) => <li key={index}>{item}</li>)}</ul></div>}
              {(reviewingMaterial.key_concepts || []).length > 0 && <div><h5 className="font-semibold text-sm">Konsep penting</h5><p className="text-sm">{reviewingMaterial.key_concepts.join(" · ")}</p></div>}
              {(reviewingMaterial.definitions || []).length > 0 && <div><h5 className="font-semibold text-sm">Istilah dan pengertian</h5><ul className="space-y-1 text-sm">{reviewingMaterial.definitions.map((item: SupabaseRow, index: number) => <li key={index}><b>{item.term}:</b> {item.meaning}</li>)}</ul></div>}
              {(reviewingMaterial.examples || []).length > 0 && <div><h5 className="font-semibold text-sm">Contoh dari materi</h5><ul className="list-disc pl-5 text-sm">{reviewingMaterial.examples.map((item: string, index: number) => <li key={index}>{item}</li>)}</ul></div>}
            </div>
            <div className="space-y-2 rounded-xl border bg-background p-3">
              <h4 className="font-bold text-sm">2. Isi materi yang berhasil dibaca (teks lengkap)</h4>
              <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={14} maxLength={100000} className="w-full rounded-xl border bg-card p-3 text-sm" />
              <p className="text-xs text-muted-foreground">{reviewText.length.toLocaleString("id-ID")} / 100.000 karakter · {reviewingMaterial.page_count ? reviewingMaterial.page_count + " halaman terdeteksi" : "Jumlah halaman belum dipastikan"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={approveLearningMaterial} disabled={materialBusy || reviewText.trim().length < 80} className="rounded-full bg-green-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Setujui materi</button>
              <button onClick={rejectLearningMaterial} disabled={materialBusy} className="rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-800 disabled:opacity-50">Tandai tidak layak</button>
              <button onClick={() => setReviewingMaterial(null)} disabled={materialBusy} className="rounded-full bg-secondary px-4 py-2 text-sm font-bold">Tutup</button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-3xl border-2 border-amber-200 bg-card p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-bold">🔎 Audit Seluruh Bank Soal</h2>
          <p className="mt-1 text-sm text-muted-foreground">Pindai seluruh bank soal lintas mata pelajaran. Audit hanya membaca data; tidak menghapus atau mengubah soal.</p>
        </div>
        <button onClick={runBankAudit} disabled={auditBusy} className="w-full rounded-full bg-amber-100 py-3 font-bold text-amber-900 disabled:opacity-50">
          {auditBusy ? "Sedang mengaudit seluruh bank..." : "Jalankan audit seluruh bank soal"}
        </button>
        {auditResult && (
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.total}</b><p>Total soal</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.valid}</b><p>Struktur layak</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.invalid}</b><p>Perlu ditinjau</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.englishMath}</b><p>Math berbahasa Inggris</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.duplicates}</b><p>Gabungan duplikat/mirip</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.exactDuplicates}</b><p>Duplikat persis</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.nearDuplicates}</b><p>Mirip (perkiraan)</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.sourceDerived}</b><p>Bersumber dari unggahan</p></div>\n            <div className="rounded-xl bg-muted p-3"><b>{auditResult.unitMapped}</b><p>Dipetakan ke unit</p></div>\n            <div className="rounded-xl bg-muted p-3"><b>{auditResult.unitGenerated}</b><p>Dibuat dari unit</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.wrongMath}</b><p>Hitungan Math tidak cocok</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.missingExplanation}</b><p>Tanpa pembahasan</p></div>
            <div className="rounded-xl bg-muted p-3"><b>{auditResult.missingDifficulty}</b><p>Tanpa tingkat kesulitan</p></div>
          </div>
        )}
        {auditResult?.bySubject.length ? <div className="rounded-xl bg-muted p-3 text-sm"><b>Jumlah soal per mata pelajaran:</b><ul className="mt-2 list-disc pl-5">{auditResult.bySubject.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
        {auditResult?.byDifficulty.length ? <div className="rounded-xl bg-muted p-3 text-sm"><b>Distribusi tingkat kesulitan:</b><ul className="mt-2 list-disc pl-5">{auditResult.byDifficulty.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
        {auditResult?.byType.length ? <div className="rounded-xl bg-muted p-3 text-sm"><b>Distribusi bentuk soal:</b><ul className="mt-2 list-disc pl-5">{auditResult.byType.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
        {auditResult?.englishSamples.length ? (
          <div className="rounded-xl bg-muted p-3 text-sm"><b>Contoh soal Matematika yang terdeteksi berbahasa Inggris:</b>
            <ul className="mt-2 list-disc space-y-1 pl-5">{auditResult.englishSamples.map((sample, i) => <li key={i}>{sample}</li>)}</ul>
          </div>
        ) : null}
        {auditResult?.wrongMathSamples.length ? (
          <div className="rounded-xl bg-muted p-3 text-sm"><b>Contoh hitungan yang perlu diperiksa:</b>
            <ul className="mt-2 list-disc space-y-1 pl-5">{auditResult.wrongMathSamples.map((sample, i) => <li key={i}>{sample}</li>)}</ul>
          </div>
        ) : null}
        {auditResult?.samples.length ? (
          <div className="rounded-xl bg-muted p-3 text-sm"><b>Contoh soal lain yang perlu ditinjau:</b>
            <ul className="mt-2 list-disc space-y-1 pl-5">{auditResult.samples.map((sample, i) => <li key={i}>{sample}</li>)}</ul>
          </div>
        ) : null}
        <p className="text-xs text-muted-foreground">Audit hitungan hanya menguji ekspresi aritmetika sederhana yang tertulis eksplisit. Soal konseptual, fakta, dan kualitas pembahasan tetap memerlukan verifikasi isi terpisah.</p>
      </div>

      <div className="space-y-3 rounded-3xl bg-card p-6 shadow-sm">
        <h2 className="text-xl font-bold">💾 Cadangan Data</h2>
        <p className="text-sm text-muted-foreground">Unduh salinan data ke komputer. Lakukan sebulan sekali dan simpan di Google Drive.</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => backup("questions", "cadangan-soal.csv")} className="rounded-full bg-secondary px-5 py-2 font-bold text-secondary-foreground hover:opacity-90">⬇️ Bank Soal</button>
          <button onClick={() => backup("quiz_attempts", "cadangan-riwayat.csv")} className="rounded-full bg-secondary px-5 py-2 font-bold text-secondary-foreground hover:opacity-90">⬇️ Riwayat Latihan</button>
          <button onClick={() => backup("question_results", "cadangan-hasil-per-soal.csv")} className="rounded-full bg-secondary px-5 py-2 font-bold text-secondary-foreground hover:opacity-90">⬇️ Hasil per Soal</button>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="space-y-2 rounded-3xl bg-gray-900 p-6 font-mono text-sm text-green-400 shadow-lg">
          <h3 className="mb-4 border-b border-gray-700 pb-2 font-bold text-white">Catatan Proses</h3>
          {logs.map((l, i) => (
            <p key={i}>&gt; {l}</p>
          ))}
        </div>
      )}
    </div>
  );
}
