"use client";

import type { QuestionRow, SupabaseRow } from "@/lib/supabase-row";

import { useEffect, useState, Suspense, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AudioButton, QuestionVisual, SpeakPractice, VerticalSum } from "@/components/kid/question-media";
import { parseVertical } from "@/lib/vertical";
import { dedupeByPrompt, dedupeNearDuplicates, isGoodQuestion, normalizeText, parseOptions, pickAdaptive, pickFresh, questionKey, shuffle } from "@/lib/question-pool";
import { isQuestionAllowedForPath, isSkillAllowedForPath } from "@/lib/curriculum";
import { accuracyOf, computeMastery, dueQuestionIds, skillWeights, type ResultRow } from "@/lib/mastery";
import { AUTO_KINDS, makeMixed } from "@/lib/auto-questions";
import { MATERI } from "@/lib/materi-map";
import { SCOPES, SYSTEM_V3, buildGenerationPrompt, checkMath, mapDifficulty } from "@/lib/assessment-prompt";
import { resolveActiveStudent, type ActiveStudent } from "@/lib/active-student";


function missionReward(correct: number, total: number) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const xp = correct * 10 + (stars === 3 ? 20 : stars === 2 ? 10 : 0);
  return { pct, stars, xp };
}

function QuizContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const subjectFilter = searchParams.get("subject") || "Matematika";
  const skillFilter = searchParams.get("skill");
  const unitFilter = searchParams.get("unit");
  const limitCount = parseInt(searchParams.get("count") || "10");
  const requestedStudentId = searchParams.get("studentId");
  const [activeStudent, setActiveStudent] = useState<ActiveStudent | null>(null);
  const [studentName, setStudentName] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const level = searchParams.get("level") || "inti";
  const mode = searchParams.get("mode") || "pintar";

  const [questions, setQuestions] = useState<QuestionRow[]>([]);

  useEffect(() => {
    let active = true;
    async function loadStudent() {
      const profile = await resolveActiveStudent(supabase, requestedStudentId);
      if (!active) return;
      if (!profile) {
        setLoadError("Profil anak tidak ditemukan atau bukan milik akun ini. Kembali ke menu belajar dan pilih profil anak.");
        setLoading(false);
        return;
      }
      setActiveStudent(profile);
      setStudentName(profile.full_name);
    }
    void loadStudent();
    return () => { active = false; };
  }, [requestedStudentId]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerSaved, setAnswerSaved] = useState(false);
  const [shortAnswerDraft, setShortAnswerDraft] = useState("");
  const [score, setScore] = useState(0);
  const [totalDikerjakan, setTotalDikerjakan] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [history, setHistory] = useState<SupabaseRow[]>([]);
  
  const startedAtRef = useRef(0);
  const saveInFlightRef = useRef(false);
  const attemptIdRef = useRef<string | null>(null);
  const questionResultIdsRef = useRef<string[] | null>(null);
  const responseIdsRef = useRef<string[] | null>(null);
  const mistakeIdsRef = useRef<string[] | null>(null);
  const attemptSavedRef = useRef(false);
  const resultsSavedRef = useRef(false);
  const responsesSavedRef = useRef(false);
  const mistakesSavedRef = useRef(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState("");
  const [saveRetry, setSaveRetry] = useState(0);
  const [answerSaveError, setAnswerSaveError] = useState("");

  useEffect(() => {
    async function fetchQuestions() {
      setLoading(true);
      setLoadError("");
      if (!activeStudent) {
        setLoadError("Memastikan profil anak yang sedang belajar...");
        setLoading(false);
        return;
      }
      // Reset all session-scoped state when the selected subject/skill/student changes.
      attemptIdRef.current = null;
      questionResultIdsRef.current = null;
      responseIdsRef.current = null;
      mistakeIdsRef.current = null;
      attemptSavedRef.current = false;
      resultsSavedRef.current = false;
      responsesSavedRef.current = false;
      mistakesSavedRef.current = false;
      saveInFlightRef.current = false;
      setSaveStatus("idle");
      setSaveError("");
      setAnswerSaveError("");
      setHistory([]);
      setScore(0);
      setTotalDikerjakan(0);
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setIsFinished(false);
      if (skillFilter && !isSkillAllowedForPath(skillFilter, level)) {
        setLoadError("Keterampilan ini berada di jalur berbeda. Silakan pilih jalur yang sesuai di menu belajar.");
        setQuestions([]);
        setLoading(false);
        return;
      }

      if (skillFilter) {
        const { data: selectedSkill, error: selectedSkillError } = await supabase
          .from("skills")
          .select("subject")
          .eq("skill_id", skillFilter)
          .maybeSingle();
        if (selectedSkillError || !selectedSkill || selectedSkill.subject !== subjectFilter) {
          setLoadError("Mapel dan keterampilan tidak cocok. Pilih keterampilan dari mapel yang benar.");
          setQuestions([]);
          setLoading(false);
          return;
        }
      }
      // A curriculum-unit launch must use the complete bank linked to that unit.
      // The curriculum page passes both skill and unit; previously unit was ignored,
      // which narrowed large multi-skill units to only the primary skill's subset.
      let selectedUnit: SupabaseRow | null = null;
      if (unitFilter) {
        const { data: unit, error: unitError } = await supabase
          .from("curriculum_unit_content")
          .select("*")
          .eq("id", unitFilter)
          .eq("subject", subjectFilter)
          .eq("content_status", "ready")
          .maybeSingle();
        if (unitError || !unit) {
          setLoadError("Unit kurikulum tidak ditemukan atau belum siap digunakan.");
          setQuestions([]);
          setLoading(false);
          return;
        }
        const unitSkillIds = Array.isArray(unit.skill_ids) ? unit.skill_ids.map(String) : [];
        if (skillFilter && unit.primary_skill_id !== skillFilter && !unitSkillIds.includes(skillFilter)) {
          setLoadError("Keterampilan tidak sesuai dengan unit kurikulum yang dipilih.");
          setQuestions([]);
          setLoading(false);
          return;
        }
        selectedUnit = unit as SupabaseRow;
      }

      // Resolve the unit for direct skill URLs too, so a learner cannot bypass
      // prerequisite checks by omitting the unit query parameter.
      if (!selectedUnit && skillFilter) {
        const { data: unitBySkill } = await supabase
          .from("curriculum_unit_content")
          .select("*")
          .eq("primary_skill_id", skillFilter)
          .eq("content_status", "ready")
          .limit(1)
          .maybeSingle();
        if (unitBySkill) selectedUnit = unitBySkill as SupabaseRow;
      }

      // Enrichment units with prerequisites are unlocked only after the learner
      // has demonstrated mastery (>=85% on 10 latest distinct questions across
      // at least two days) for every prerequisite skill.
      const prerequisiteSkillIds = Array.isArray(selectedUnit?.prerequisite_skill_ids)
        ? (selectedUnit.prerequisite_skill_ids as unknown[]).map(String).filter(Boolean)
        : [];
      if (prerequisiteSkillIds.length > 0) {
        const { data: prerequisiteEvidence, error: prerequisiteError } = await supabase
          .from("question_results")
          .select("student_id, student_name, subject, skill_id, question_id, is_correct, created_at")
          .eq("student_id", activeStudent.id)
          .in("skill_id", prerequisiteSkillIds)
          .order("created_at", { ascending: false })
          .limit(5000);
        if (prerequisiteError) {
          setLoadError("Gerbang pengayaan belum dapat memeriksa hasil belajar prasyarat. Coba kembali setelah koneksi pulih.");
          setQuestions([]);
          setLoading(false);
          return;
        }
        const prerequisiteMastery = computeMastery((prerequisiteEvidence || []) as ResultRow[]);
        const lockedSkills = prerequisiteSkillIds.filter((requiredSkill) =>
          prerequisiteMastery.find((item) => item.skillId === requiredSkill)?.level !== "dikuasai"
        );
        if (lockedSkills.length > 0) {
          setLoadError("Misi pengayaan ini belum terbuka. Kuasai dahulu semua keterampilan prasyarat dengan latihan bertahap; setiap keterampilan perlu minimal 10 jawaban terbaru dengan ketepatan 85% atau lebih pada sedikitnya dua hari. Tidak perlu terburu-buru.");
          setQuestions([]);
          setLoading(false);
          return;
        }
      }

      // Ambil SEMUA soal mapel ini (per 1000 baris), bukan hanya 100 soal pertama.
      const all: QuestionRow[] = [];
      for (let from = 0; from < 20000; from += 1000) {
        const { data, error } = await supabase
          .from("questions")
          .select("*")
          .eq("subject", subjectFilter)
          .order("id", { ascending: true })
          .range(from, from + 999);
        if (error || !data) break;
        all.push(...(unitFilter
          ? data.filter((q: SupabaseRow) => q.curriculum_unit_id === unitFilter)
          : skillFilter
            ? data.filter((q: SupabaseRow) => q.skill_id === skillFilter)
            : data));
        if (data.length < 1000) break;
      }

      // Hanya soal yang lolos pemeriksaan mutu boleh dimainkan. Soal rusak tidak menjadi fallback.
      // Only independently reviewed bank items are eligible as stored questions.
      // Questions generated in this request are added separately after their own validation.
      let pool = dedupeByPrompt(all.filter((q) => q.quality_status === "reviewed_pass" && isGoodQuestion(q))).filter((q) => isQuestionAllowedForPath(q, level));

      // Jika keterampilan dipilih tetapi bank belum cukup, buat soal otomatis dari peta materi.
      // Generator deterministik diprioritaskan karena kunci jawabannya dihitung oleh kode, bukan ditebak AI.
      if (skillFilter && pool.length < limitCount) {
        const info = MATERI[skillFilter];
        const { data: curriculumUnit } = selectedUnit
          ? { data: selectedUnit }
          : await supabase
              .from("curriculum_unit_content")
              .select("id, unit_title, content_summary, learning_objectives, key_concepts, teaching_sequence, worked_examples, practice_types")
              .eq("subject", subjectFilter)
              .contains("skill_ids", [skillFilter])
              .limit(1)
              .maybeSingle();
        const kinds = info ? AUTO_KINDS.filter((kind) => info.autos.includes(kind.id)).map((kind) => kind.id) : [];
        if (kinds.length > 0) {
          const existing = new Set(all.map((q) => questionKey(q)));
          const generated = makeMixed(kinds, limitCount - pool.length, existing, skillFilter).filter((q) =>
            isGoodQuestion({
              id: "AUTO-CHECK",
              subject: subjectFilter,
              skill_id: q.skill_id,
              prompt: q.prompt,
              options_json: q.options,
              answer: q.answer,
              audio: q.audio,
              visual: q.visual,
              explain: q.explain,
            })
          );
          if (generated.length > 0) {
            const stamp = Date.now();
            const payload = generated.map((q, index) => ({
              id: "AUTO-" + stamp + "-" + index + "-" + Math.random().toString(36).slice(2, 7),
              skill_id: skillFilter,
              subject: subjectFilter,
              curriculum_unit_id: curriculumUnit?.id ?? null,
              curriculum_unit_link_type: curriculumUnit ? "generated_from" : "mapped",
              q_type: "MCQ",
              difficulty: q.difficulty,
              prompt: q.prompt,
              options_json: q.options,
              answer: q.answer,
              explain: q.explain,
              assessment_indicator: "Peserta didik dapat " + String(curriculumUnit?.learning_objectives?.[0] || ("menunjukkan penguasaan " + (curriculumUnit?.unit_title || skillFilter))),
              cognitive_level: q.difficulty === "Mudah" ? "Remember/Understand" : q.difficulty === "HOTS" ? "Analyze" : "Apply",
              quality_status: "legacy_mapped_pending_review",
              ...(q.audio ? { audio: q.audio } : {}),
              ...(q.visual ? { visual: q.visual } : {}),
            }));
            const { data: inserted, error: insertError } = await supabase.from("questions").insert(payload).select("*");
            if (insertError) {
              setLoadError("Soal otomatis belum bisa disimpan: " + insertError.message);
            } else if (inserted) {
              all.push(...inserted);
              pool = dedupeByPrompt([...pool, ...inserted.filter(isGoodQuestion)]);
            }
          }
        }

        // Keterampilan yang tidak punya pola deterministik memakai generator AI dengan batas materi katalog.
        if (pool.length < limitCount) {
          const skill = (await supabase.from("skills").select("name, grade_level").eq("skill_id", skillFilter).maybeSingle()).data;
          // Prefer the maintained prompt map, but fall back to the actual curriculum unit
          // so newly added skills do not become dead ends just because a static map is older.
          const mappedScopes = info ? SCOPES.filter((scope) => info.scopeIds.includes(scope.id)) : [];
          const dynamicScopeText = curriculumUnit ? [
            curriculumUnit.content_summary,
            JSON.stringify(curriculumUnit.learning_objectives ?? []),
            JSON.stringify(curriculumUnit.key_concepts ?? []),
            JSON.stringify(curriculumUnit.teaching_sequence ?? []),
            JSON.stringify(curriculumUnit.worked_examples ?? []),
            JSON.stringify(curriculumUnit.practice_types ?? []),
          ].filter(Boolean).join("\n") : "";
          const infoScopes = mappedScopes.length > 0
            ? mappedScopes
            : curriculumUnit && dynamicScopeText.trim()
              ? [{ id: curriculumUnit.id, subject: subjectFilter, label: curriculumUnit.unit_title, text: dynamicScopeText }]
              : [];
          if (!skill || infoScopes.length === 0) {
            setLoadError("Keterampilan ini belum terhubung ke materi pembelajaran yang dapat digunakan untuk membuat soal. Periksa pemetaan katalog materi.");
          } else {
            try {
              const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
              if (sessionError || !sessionData.session) throw new Error("Sesi login tidak ditemukan. Silakan masuk kembali.");
              const countNeeded = limitCount - pool.length;
              const prompt = buildGenerationPrompt({
                subject: subjectFilter,
                scopes: infoScopes,
                extraText: "Keterampilan yang diuji hanya: " + skill.name + ". Tingkat kelas: " + (skill.grade_level || 2) + ". " +
                  (subjectFilter === "English"
                    ? "Pertanyaan dan instruksi wajib menggunakan English sederhana disertai bantuan terjemahan Bahasa Indonesia pada baris berikutnya. Pilihan jawaban yang sedang diuji tetap dalam English. Penjelasan wajib tersedia dalam English sederhana dan Bahasa Indonesia."
                    : "Seluruh pertanyaan, pilihan jawaban, kunci, dan penjelasan wajib menggunakan bahasa Indonesia. Dilarang membuat soal berkalimat bahasa Inggris untuk mapel ini; istilah asing hanya boleh dipakai jika benar-benar diperlukan dan diberi padanan bahasa Indonesia."),
                difficulty: "Campuran",
                count: countNeeded,
                avoidList: all.filter((q) => q.skill_id === skillFilter).map((q) => q.prompt).slice(-100).join("\n").slice(0, 6000),
                optionCount: 4,
              });
              const response = await fetch("/api/generate-soal", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: "Bearer " + sessionData.session.access_token,
                },
                body: JSON.stringify({ prompt, system: SYSTEM_V3, temperature: 0.5 }),
              });
              const responseData = await response.json();
              if (!response.ok) throw new Error(responseData.error || "Generator AI tidak tersedia.");
              const match = String(responseData.text || "").match(/\[[\s\S]*\]/);
              if (!match) throw new Error("Format soal dari AI tidak valid.");
              const aiRows = JSON.parse(match[0]);
              const maxNumber = infoScopes.map((scope) => ("maxNumber" in scope ? scope.maxNumber : undefined)).filter((n): n is number => typeof n === "number").reduce((a, b) => Math.max(a, b), 0) || undefined;
              const accepted = (Array.isArray(aiRows) ? aiRows : []).filter((q: SupabaseRow) => {
                if (q.status !== "READY" || q.needs_visual || q.needs_audio) return false;
                if (String(q.recomputed_answer).trim() !== String(q.answer).trim()) return false;
                const candidate = { id: "AI-CHECK", subject: subjectFilter, prompt: String(q.prompt || ""), options_json: q.options, answer: String(q.answer || ""), explain: String(q.explanation || "") };
                if (!isGoodQuestion(candidate)) return false;
                if (subjectFilter === "Matematika" && checkMath(candidate.prompt, candidate.answer, maxNumber) !== "ok") return false;
                return true;
              }).slice(0, countNeeded);
              if (accepted.length === 0) throw new Error("AI belum menghasilkan soal yang lolos pemeriksaan mutu untuk keterampilan ini.");
              const stamp = Date.now();
              const payload = accepted.map((q: SupabaseRow, index: number) => ({
                id: "AI-" + stamp + "-" + index + "-" + Math.random().toString(36).slice(2, 7),
                skill_id: skillFilter,
                subject: subjectFilter,
                curriculum_unit_id: curriculumUnit?.id ?? null,
                curriculum_unit_link_type: curriculumUnit ? "generated_from" : "mapped",
                q_type: "MCQ",
                difficulty: mapDifficulty(q.difficulty, "Campuran"),
                prompt: q.prompt,
                options_json: q.options.map((option: unknown) => String(option)),
                answer: String(q.answer),
                explain: String(q.explanation || "Mari kita periksa kembali langkah-langkahnya."),
                assessment_indicator: "Peserta didik dapat " + String(curriculumUnit?.learning_objectives?.[0] || ("menunjukkan penguasaan " + (curriculumUnit?.unit_title || skillFilter))),
                cognitive_level: mapDifficulty(q.difficulty, "Campuran") === "Mudah" ? "Remember/Understand" : mapDifficulty(q.difficulty, "Campuran") === "HOTS" ? "Analyze" : "Apply",
                quality_status: "legacy_mapped_pending_review",
              }));
              const { data: inserted, error: insertError } = await supabase.from("questions").insert(payload).select("*");
              if (insertError) throw new Error("Soal AI gagal disimpan: " + insertError.message);
              if (inserted) {
                all.push(...inserted);
                pool = dedupeByPrompt([...pool, ...inserted.filter(isGoodQuestion)]);
              }
            } catch (error) {
              setLoadError(error instanceof Error ? error.message : "Soal untuk misi ini belum berhasil disiapkan.");
            }
          }
        }
      }

      // Strict curriculum path across all subjects. Never fill an empty core pool
      // with enrichment questions: children should see a clear empty-state instead.
      pool = pool.filter((q) => isQuestionAllowedForPath(q, level));

      // Soal yang ditandai "aneh" tidak dipakai lagi.
      const flagRes = await supabase.from("question_flags").select("question_id").limit(5000);
      const flagged = new Set<string>((flagRes.error ? [] : flagRes.data || []).map((f: { question_id: string }) => f.question_id));
      if (flagged.size > 0) {
        const clean = pool.filter((q) => !flagged.has(q.id));
        if (clean.length > 0) pool = clean;
      }

      // QC sesi: buang soal yang nyaris sama (termasuk beda angka/nama) sebelum dipilih.
      pool = dedupeNearDuplicates(dedupeByPrompt(pool));

      // Ingat soal yang sudah pernah muncul di perangkat ini.
      const storeKey = "banafsha-seen:" + activeStudent.id + ":" + subjectFilter;
      let seen: string[] = [];
      try {
        seen = JSON.parse(localStorage.getItem(storeKey) || "[]");
      } catch {
        seen = [];
      }

      // Hitung berapa kali tiap soal sudah muncul: soal yang sering muncul "ditarik", digantikan soal lain.
      const res = await supabase
        .from("question_results")
        .select("student_id, student_name, subject, skill_id, question_id, is_correct, created_at")
        .eq("student_id", activeStudent.id)
        .eq("subject", subjectFilter)
        .order("created_at", { ascending: false })
        .limit(5000);
      const rows = (res.error ? [] : res.data || []) as ResultRow[];
      const exposure = new Map<string, number>();
      rows.forEach((r) => {
        if (r.question_id) exposure.set(r.question_id, (exposure.get(r.question_id) ?? 0) + 1);
      });

      // Adapt difficulty using the learner's results for each individual skill.
      const skillMastery = computeMastery(rows);
      const skillIdsInPool = [...new Set(pool.map((q) => String(q.skill_id ?? "")).filter(Boolean))];
      const skillAccuracy = Object.fromEntries(
        skillIdsInPool.map((skillId) => [
          skillId,
          skillMastery.find((item) => item.skillId === skillId)?.recentAccuracy ?? null,
        ]),
      );
      // Latihan pintar: ulang soal yang pernah salah, dan perbanyak materi yang masih lemah.
      const result =
        mode === "pintar"
          ? pickAdaptive(pool, limitCount, seen, {
              exposure,
              skillWeights: skillWeights(skillMastery),
              skillAccuracy,
              dueIds: dueQuestionIds(rows),
              subjectAccuracy: accuracyOf(rows),
            })
          : pickFresh(pool, limitCount, seen, exposure);
      try {
        localStorage.setItem(storeKey, JSON.stringify(result.seen));
      } catch {
        // abaikan jika penyimpanan browser tidak tersedia
      }

      // Urutan pilihan jawaban juga diacak.
      let prepared = result.picked.map((q) => {
        const opts = parseOptions(q.options_json);
        return opts.length > 0 ? { ...q, options_json: shuffle(opts) } : q;
      });

      // English remains the learning language, but every quiz prompt and feedback
      // must also provide an age-appropriate Indonesian meaning. Keep answer choices
      // in English so the child still practises the target vocabulary/phrases.
      if (subjectFilter === "English" && prepared.length > 0) {
        try {
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          if (sessionError || !sessionData.session) throw new Error("Sesi login tidak ditemukan.");
          const translationInput = prepared.map((q, index) => ({
            id: String(q.id || index),
            prompt: String(q.prompt || ""),
            explanation: String(q.explain || ""),
          }));
          const translationPrompt = [
            "Terjemahkan bantuan untuk soal English anak SD kelas 2 (usia 7-9 tahun) ke Bahasa Indonesia yang alami, sederhana, dan akurat.",
            "Pertahankan teks bahasa Inggris asli; jangan menerjemahkan atau mengubahnya.",
            "Jangan menerjemahkan pilihan jawaban atau kosakata yang sedang diuji.",
            "Untuk pertanyaan/instruksi, berikan terjemahan makna yang jelas dan singkat.",
            "Untuk explanation, berikan penjelasan Bahasa Indonesia yang membantu anak memahami alasan jawaban.",
            "Untuk phonics, pertahankan huruf, bunyi, dan contoh kata bahasa Inggris yang sedang diuji; terjemahkan hanya instruksinya.",
            "Jangan menambah petunjuk yang membocorkan jawaban. Setiap id harus muncul tepat satu kali.",
            "Keluarkan HANYA JSON array. Setiap elemen wajib memiliki tiga field: id, prompt_id, explanation_id.",
            "Soal:",
            JSON.stringify(translationInput),
          ].join("\n");
          const translationResponse = await fetch("/api/generate-soal", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + sessionData.session.access_token,
            },
            body: JSON.stringify({
              prompt: translationPrompt,
              system: "Kamu penerjemah pendidikan anak SD yang teliti. Pertahankan maksud pedagogis, konteks, dan istilah English yang sedang dipelajari. Jangan mengubah fakta atau memberi bocoran jawaban. Keluarkan hanya JSON valid.",
              temperature: 0.1,
            }),
          });
          const translationData = await translationResponse.json();
          if (!translationResponse.ok) throw new Error(translationData.error || "Terjemahan belum tersedia.");
          const match = String(translationData.text || "").match(/\[[\s\S]*\]/);
          if (!match) throw new Error("Format terjemahan tidak valid.");
          const translatedRows = JSON.parse(match[0]) as Array<{ id: string; prompt_id: string; explanation_id: string }>;
          const translatedById = new Map(translatedRows.map((row) => [String(row.id), row]));
          if (translatedById.size !== prepared.length || prepared.some((q, index) => {
            const row = translatedById.get(String(q.id || index));
            return !row || !String(row.prompt_id || "").trim() || !String(row.explanation_id || "").trim();
          })) {
            throw new Error("Terjemahan belum lengkap untuk semua soal. Silakan ulangi latihan.");
          }
          prepared = prepared.map((q, index) => {
            const translated = translatedById.get(String(q.id || index))!;
            return { ...q, prompt_id: translated.prompt_id.trim(), explain_id: translated.explanation_id.trim() };
          });
        } catch (error) {
          setLoadError(error instanceof Error
            ? "Bantuan terjemahan Bahasa Indonesia belum berhasil disiapkan: " + error.message
            : "Bantuan terjemahan Bahasa Indonesia belum berhasil disiapkan. Silakan coba lagi.");
          setQuestions([]);
          setLoading(false);
          return;
        }
      }
      startedAtRef.current = Date.now();
      setQuestions(prepared);
      setLoading(false);
    }
    fetchQuestions();
  }, [subjectFilter, skillFilter, limitCount, level, mode, activeStudent]);

  useEffect(() => {
    let cancelled = false;
    async function saveResult() {
      if (!isFinished || questions.length === 0 || saveStatus === "saved" || saveInFlightRef.current) return;
      saveInFlightRef.current = true;
      setSaveStatus("saving");
      setSaveError("");
      try {
        const total = totalDikerjakan || questions.length;
        if (!attemptIdRef.current || !attemptSavedRef.current) {
          throw new Error("Identitas sesi latihan tidak tersedia. Silakan mulai ulang latihan.");
        }
        const { error: attemptUpdateError } = await supabase.from("quiz_attempts").update({
          total_questions: total,
          correct_count: score,
          score_pct: Math.round((score / total) * 100) || 0,
          duration_sec: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
        }).eq("id", attemptIdRef.current);
        if (attemptUpdateError) throw new Error("Gagal memperbarui sesi latihan: " + attemptUpdateError.message);
        if (!resultsSavedRef.current && history.length > 0) {
          questionResultIdsRef.current ||= history.map((h) => h.resultId || crypto.randomUUID());
          const { error } = await supabase.from("question_results").upsert(
            history.map((h, index) => ({
              id: questionResultIdsRef.current![index],
              attempt_id: attemptIdRef.current,
              parent_id: activeStudent!.parent_id,
              student_id: activeStudent!.id,
              student_name: studentName,
              subject: subjectFilter,
              skill_id: h.skillId,
              question_id: h.questionId,
              is_correct: h.isCorrect,
              selected_answer: h.userAnswer ?? null,
              correct_answer: h.correctAnswer ?? null,
              curriculum_unit_id: h.curriculumUnitId,
              difficulty: h.difficulty,
              cognitive_level: h.cognitiveLevel,
              assessment_indicator: h.assessmentIndicator,
              speaking_transcript: h.speakingTranscript ?? null,
              speaking_feedback: h.speakingFeedback ?? null,
              speaking_status: h.speakingStatus ?? "not_started",
              speaking_captured_at: h.speakingCapturedAt ?? null,
            })),
            { onConflict: "id", ignoreDuplicates: true },
          );
          if (error) throw new Error("Gagal menyimpan rincian jawaban: " + error.message);
          resultsSavedRef.current = true;
        }
        if (!responsesSavedRef.current && history.length > 0) {
          responseIdsRef.current ||= history.map(() => crypto.randomUUID());
          const questionIds = [...new Set(history.map((h) => String(h.questionId || "")).filter(Boolean))];
          const { data: knownQuestions, error: knownQuestionsError } = questionIds.length
            ? await supabase.from("questions").select("id").in("id", questionIds)
            : { data: [], error: null };
          if (knownQuestionsError) throw new Error("Gagal memeriksa referensi soal: " + knownQuestionsError.message);
          const knownQuestionIds = new Set((knownQuestions || []).map((q) => String(q.id)));
          const { error: responseError } = await supabase.from("question_attempt_responses").upsert(
            history.map((h, index) => ({
              id: responseIdsRef.current![index],
              attempt_id: attemptIdRef.current,
              parent_id: activeStudent!.parent_id,
              student_id: activeStudent!.id,
              question_id: knownQuestionIds.has(String(h.questionId || "")) ? h.questionId : null,
              question_prompt: String(h.prompt || ""),
              subject: subjectFilter,
              skill_id: h.skillId ?? null,
              curriculum_unit_id: h.curriculumUnitId ?? null,
              selected_answer: h.userAnswer ?? null,
              correct_answer: String(h.correctAnswer ?? ""),
              is_correct: Boolean(h.isCorrect),
              cognitive_level: h.cognitiveLevel ?? null,
              response_order: index + 1,
            })),
            { onConflict: "id" },
          );
          if (responseError) throw new Error("Gagal menyimpan jawaban per sesi: " + responseError.message);
          responsesSavedRef.current = true;
        }
        const wrongAnswers = history.filter((h) => !h.isCorrect);
        if (!mistakesSavedRef.current && wrongAnswers.length > 0) {
          mistakeIdsRef.current ||= wrongAnswers.map(() => crypto.randomUUID());
          const { error } = await supabase.from("mistakes").upsert(wrongAnswers.map((h, index) => ({
            id: mistakeIdsRef.current![index],
            parent_id: activeStudent!.parent_id,
            student_id: activeStudent!.id,
            student_name: studentName,
            subject: subjectFilter,
            question_prompt: h.prompt,
            wrong_answer: h.userAnswer,
            correct_answer: h.correctAnswer,
          })), { onConflict: "id", ignoreDuplicates: true });
          if (error) throw new Error("Gagal menyimpan catatan kesalahan: " + error.message);
          mistakesSavedRef.current = true;
        }
        if (!cancelled) setSaveStatus("saved");
      } catch (error) {
        if (!cancelled) {
          setSaveError(error instanceof Error ? error.message : "Penyimpanan gagal. Silakan coba lagi.");
          setSaveStatus("error");
        }
      } finally {
        saveInFlightRef.current = false;
      }
    }
    saveResult();
    return () => { cancelled = true; };
  }, [isFinished, questions.length, studentName, subjectFilter, totalDikerjakan, score, history, saveRetry, activeStudent, saveStatus]);

  if (loading) return <div className="p-8 text-center mt-10">Menyiapkan soal...</div>;
  
  if (questions.length === 0) {
    return (
      <div className="p-8 text-center mt-10 space-y-4">
        <p className="text-muted-foreground">{loadError || "Belum ada soal untuk mapel ini."}</p>
        <button onClick={() => router.push('/adventure')} className="bg-primary text-primary-foreground text-white px-6 py-2 rounded-2xl font-bold hover:opacity-90">
          Kembali ke Menu
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const isSpeakingQuestion = subjectFilter === "English" && (
    currentQ.skill_id === "ENG-CAM-S2-SPK" ||
    skillFilter === "ENG-CAM-S2-SPK" ||
    unitFilter === "CAM-ESL-S2-SPK"
  );

  async function handleAnswer(option: string) {
    if (selectedAnswer !== null) return;
    if (!attemptIdRef.current) {
      const newAttemptId = crypto.randomUUID();
      const { error: attemptCreateError } = await supabase.from("quiz_attempts").insert({
        id: newAttemptId,
        parent_id: activeStudent!.parent_id,
        student_id: activeStudent!.id,
        student_name: studentName,
        subject: subjectFilter,
        total_questions: questions.length,
        correct_count: 0,
        score_pct: 0,
        duration_sec: 0,
      });
      if (attemptCreateError) {
        setAnswerSaveError("Sesi latihan belum dapat disimpan. Jawaban belum dicatat; silakan coba lagi. " + attemptCreateError.message);
        return;
      }
      attemptIdRef.current = newAttemptId;
      attemptSavedRef.current = true;
    }
    setSelectedAnswer(option);
    setAnswerSaved(false);
    setTotalDikerjakan((prev) => prev + 1);
    
    const isCorrect = currentQ.q_type === "SHORT_ANSWER"
      ? normalizeText(option) === normalizeText(String(currentQ.answer || ""))
      : option === currentQ.answer;
    if (isCorrect) {
      setScore(score + 1);
    } else {
    }

    const answeredResult = {
      resultId: crypto.randomUUID(),
      prompt: currentQ.prompt,
      userAnswer: option,
      correctAnswer: currentQ.answer,
      isCorrect: isCorrect,
      skillId: currentQ.skill_id ?? null,
      questionId: currentQ.id ?? null,
      explain: currentQ.explain || "Tidak ada penjelasan.",
      promptTranslation: currentQ.prompt_id || "",
      explainTranslation: currentQ.explain_id || "",
      curriculumUnitId: currentQ.curriculum_unit_id ?? null,
      difficulty: currentQ.difficulty ?? null,
      cognitiveLevel: currentQ.cognitive_level ?? null,
      assessmentIndicator: currentQ.assessment_indicator ?? null,
    };
    setHistory([...history, answeredResult]);
    const answerSave = await supabase.from("question_results").insert({
      id: answeredResult.resultId,
      attempt_id: attemptIdRef.current,
      parent_id: activeStudent!.parent_id,
      student_id: activeStudent!.id,
      student_name: studentName,
      subject: subjectFilter,
      skill_id: answeredResult.skillId,
      question_id: answeredResult.questionId,
      is_correct: answeredResult.isCorrect,
      selected_answer: answeredResult.userAnswer,
      correct_answer: answeredResult.correctAnswer,
      curriculum_unit_id: answeredResult.curriculumUnitId,
      difficulty: answeredResult.difficulty,
      cognitive_level: answeredResult.cognitiveLevel,
      assessment_indicator: answeredResult.assessmentIndicator,
    });
    setAnswerSaveError(answerSave.error ? "Jawaban belum tersimpan: " + answerSave.error.message : "");
    setAnswerSaved(!answerSave.error);
  }

  function saveSpeakingCapture(transcript: string, feedback: string) {
    const response = history[history.length - 1];
    if (!response?.resultId || !activeStudent || !attemptIdRef.current) return;
    const capturedAt = new Date().toISOString();
    setHistory((previous) => previous.map((entry, index) => index === previous.length - 1
      ? { ...entry, speakingTranscript: transcript, speakingFeedback: feedback, speakingStatus: "captured", speakingCapturedAt: capturedAt }
      : entry));
    void supabase.from("question_results").update({
      speaking_transcript: transcript,
      speaking_feedback: feedback,
      speaking_status: "captured",
      speaking_captured_at: capturedAt,
    }).eq("id", response.resultId)
      .eq("parent_id", activeStudent.parent_id)
      .eq("student_id", activeStudent.id)
      .eq("attempt_id", attemptIdRef.current)
      .then(({ error }) => {
        if (error) setAnswerSaveError("Latihan berbicara belum tersimpan: " + error.message);
      });
  }

  function nextQuestion() {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setAnswerSaved(false);
      setShortAnswerDraft("");
    } else {
      setIsFinished(true);
    }
  }

  const saveNotice = (
    <div className="mx-auto max-w-xl rounded-2xl border bg-card p-4 text-left">
      {answerSaveError && <p role="alert" className="mb-2 rounded-lg bg-red-50 p-2 text-sm text-red-800">{answerSaveError}</p>}
      {saveStatus === "saving" && <p className="font-semibold text-amber-700">⏳ Menyimpan hasil belajar...</p>}
      {saveStatus === "saved" && <p className="font-semibold text-green-700">✓ Hasil dan rincian jawaban tersimpan di Riwayat Belajar.</p>}
      {saveStatus === "error" && <div className="space-y-2"><p className="font-semibold text-red-700">Penyimpanan belum berhasil.</p><p className="text-sm text-muted-foreground">{saveError}</p><button type="button" onClick={() => { setSaveStatus("idle"); setSaveRetry((n) => n + 1); }} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white">Coba simpan lagi</button></div>}
    </div>
  );

  if (isFinished) {
    return (
      <div className="p-8 max-w-3xl mx-auto space-y-6 mt-4">
        <div className="text-center space-y-2">
          {saveNotice}
          <CheckCircle2 size={64} className="mx-auto text-green-500 mb-4" />
          <h1 className="text-4xl font-bold text-green-600">Misi Selesai! 🎉</h1>
          <p className="text-xl">Hebat, {studentName}! Olli bangga dengan usahamu.</p>
          <p className="text-2xl">Skor: <strong>{score}</strong> dari {questions.length}</p>
          <div className="mx-auto mt-5 max-w-md rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-100 p-5 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[.2em] text-amber-800">Hadiah petualanganmu</p>
            <p className="mt-2 text-4xl" aria-label={missionReward(score, questions.length).stars + ' bintang'}>{'⭐'.repeat(missionReward(score, questions.length).stars)}{'☆'.repeat(3 - missionReward(score, questions.length).stars)}</p>
            <p className="mt-2 text-3xl font-black text-indigo-900">+{missionReward(score, questions.length).xp} XP</p>
            <p className="mt-1 text-sm text-amber-900">Ketepatan {missionReward(score, questions.length).pct}% · {missionReward(score, questions.length).stars >= 2 ? 'Hebat! Kamu semakin mahir!' : 'Terus berlatih, setiap usaha berarti!'}</p>
          </div>
        </div>
        <div className="border rounded-3xl p-6 bg-card mt-8 shadow-sm">
          <h2 className="text-xl font-bold mb-4 border-b pb-2">Rekap Jawaban:</h2>
          <div className="space-y-4">
            {history.map((h, i) => (
              <div key={i} className={`p-4 rounded-2xl border-l-4 ${h.isCorrect ? 'border-l-green-500 bg-green-50' : 'border-l-red-500 bg-red-50'}`}>
                <p className="whitespace-pre-line font-medium mb-1">{i + 1}. {h.prompt}</p>
                {h.promptTranslation ? <p className="mb-2 whitespace-pre-line text-sm text-muted-foreground">({h.promptTranslation})</p> : null}
                <div className="text-sm space-y-1">
                  <p>Jawabanmu: <span className={h.isCorrect ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>{h.userAnswer}</span></p>
                  {!h.isCorrect && <p>Jawaban Benar: <span className="text-green-600 font-bold">{h.correctAnswer}</span></p>}
                  {h.speakingStatus === "captured" && <p className="mt-2 text-indigo-800">Latihan berbicara: <span className="font-semibold">{h.speakingTranscript}</span></p>}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-center gap-4 mt-8">
          <button disabled={saveStatus !== "saved"} onClick={() => router.push('/adventure')} className="bg-muted text-foreground px-6 py-3 rounded-2xl font-bold hover:bg-muted/70 transition disabled:cursor-not-allowed disabled:opacity-50">
            Kembali ke Petualangan
          </button>
        </div>
      </div>
    );
  }

  const options: string[] = currentQ.options_json && currentQ.options_json.length > 0
    ? currentQ.options_json
    : [currentQ.answer, "Pilihan A", "Pilihan B", "Pilihan C"];
  const answered = selectedAnswer !== null;
  const isRight = selectedAnswer === currentQ.answer;
  const shortOptions = options.every((o) => String(o).length <= 14);
  const vertical = subjectFilter === "Matematika" ? parseVertical(String(currentQ.prompt)) : null;

  return (
    <div className="mx-auto max-w-2xl space-y-3 pb-48 sm:px-4">
      <div className="flex items-center justify-end rounded-2xl bg-card px-3 py-2 shadow-sm">
        <div className="font-bold text-muted-foreground">⭐ <span className="text-primary">{score}</span></div>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-2.5 flex-1 rounded-full bg-muted">
          <div className="h-2.5 rounded-full bg-primary transition-all duration-500" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
        </div>
        <span className="text-sm font-bold text-muted-foreground">{currentIndex + 1}/{questions.length}</span>
      </div>

      <div className="rounded-3xl bg-card p-4 shadow-md sm:p-6">
        {currentQ.visual ? <div className="[&_svg]:max-h-32 [&_.text-4xl]:text-3xl"><QuestionVisual visual={currentQ.visual} /></div> : null}
        {currentQ.audio ? <AudioButton key={currentQ.id} text={String(currentQ.audio)} /> : null}
        {vertical ? (
          <div className="mb-4 flex flex-col items-center gap-2 py-1">
            <p className="text-base font-bold text-muted-foreground sm:text-lg">{vertical.title}</p>
            <VerticalSum a={vertical.a} b={vertical.b} op={vertical.op} className="text-5xl" />
          </div>
        ) : (
          <>
            <h2 className="mb-1 whitespace-pre-line text-lg font-bold leading-snug text-foreground sm:text-2xl">{currentQ.prompt}</h2>
            {subjectFilter === "English" && currentQ.prompt_id ? (
              <p className="mb-4 whitespace-pre-line text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">({currentQ.prompt_id})</p>
            ) : null}
          </>
        )}

        {currentQ.q_type === "SHORT_ANSWER" ? (
          <div className="space-y-3">
            <label htmlFor="short-answer" className="block text-sm font-bold text-muted-foreground">Tulis jawabanmu di sini</label>
            <input
              id="short-answer"
              type="text"
              value={shortAnswerDraft}
              onChange={(event) => setShortAnswerDraft(event.target.value)}
              disabled={answered}
              maxLength={160}
              autoComplete="off"
              className="w-full rounded-2xl border-2 border-border bg-background p-4 text-lg font-semibold text-foreground outline-none focus:border-primary disabled:opacity-70"
              placeholder="Ketik jawaban..."
            />
            <button
              type="button"
              disabled={answered || !shortAnswerDraft.trim()}
              onClick={() => void handleAnswer(shortAnswerDraft.trim())}
              className="w-full rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >Periksa jawaban</button>
          </div>
        ) : (
        <div className={`grid gap-2 ${shortOptions ? "grid-cols-2" : "sm:grid-cols-2"}`}>
          {options.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            let style = "border-2 border-border bg-card hover:border-primary";
            if (answered) {
              if (opt === currentQ.answer) style = "border-2 border-green-500 bg-green-100 text-green-900";
              else if (opt === selectedAnswer) style = "border-2 border-red-500 bg-red-100 text-red-900";
              else style = "border-2 border-border bg-card opacity-50";
            }
            return (
              <button
                key={idx}
                disabled={answered}
                onClick={() => handleAnswer(opt)}
                className={`flex items-center gap-2 rounded-2xl p-3 text-left text-base font-medium transition active:scale-[0.98] sm:text-lg ${style}`}
              >
                <span className="font-bold text-muted-foreground">{letter}.</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
        )}
      </div>

      {answered && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3">
          <div className={`mx-auto max-w-2xl rounded-3xl border-t-4 p-4 shadow-2xl ${isRight ? "border-green-500 bg-green-100 text-green-950" : "border-red-500 bg-red-100 text-red-950"}`}>
            <p className="text-lg font-bold">
              {isRight ? "🎉 Jawaban Benar!" : "💡 Belum tepat, yuk kita pelajari!"}
              {!isRight && <span className="ms-2 text-base font-semibold">Jawaban benar: {currentQ.answer}</span>}
            </p>
            <p className="mt-1 text-sm">{currentQ.explain || "Tidak ada penjelasan."}</p>
            {subjectFilter === "English" && currentQ.explain_id ? (
              <p className="mt-1 text-sm font-medium">({currentQ.explain_id})</p>
            ) : null}
            {isSpeakingQuestion ? (
              <div className="mt-3 rounded-2xl border border-primary/20 bg-card/70 p-3">
                <p className="font-bold">Latihan berbicara (tanpa nilai)</p>
                <p className="mb-2 text-sm">Dengarkan contoh jawaban, lalu ucapkan dengan suara sendiri. Latihan ini tidak menambah atau mengurangi skor.</p>
                <AudioButton text={String(currentQ.answer)} maxPlays={2} />
                {answerSaved ? <SpeakPractice target={String(currentQ.answer)} onTranscript={saveSpeakingCapture} /> : <p className="text-xs text-muted-foreground">Menyiapkan penyimpanan jawaban...</p>}
                {history[history.length - 1]?.speakingStatus === "captured" ? <p className="mt-2 text-xs text-green-700">Ucapan tersimpan: {history[history.length - 1]?.speakingTranscript}</p> : null}
              </div>
            ) : currentQ.audio ? <SpeakPractice target={String(currentQ.audio)} /> : null}
            <FlagButton key={currentQ.id} questionId={String(currentQ.id)} student={studentName} />
            <button onClick={nextQuestion} className="mt-3 w-full rounded-full bg-primary py-3 text-lg font-bold text-primary-foreground shadow-[0_4px_0] shadow-primary/50 active:translate-y-0.5">
              {currentIndex + 1 < questions.length ? "Lanjut ➡️" : "Lihat Hasil 🏁"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FlagButton({ questionId, student }: { questionId: string; student: string }) {
  const [state, setState] = useState<"idle" | "done">("idle");
  async function flag() {
    setState("done");
    await supabase.from("question_flags").insert({ question_id: questionId, student_name: student });
  }
  return (
    <button type="button" onClick={flag} disabled={state === "done"} className="mt-2 block text-xs font-medium underline opacity-70 disabled:no-underline">
      {state === "done" ? "Terima kasih, soal ini tidak akan muncul lagi." : "🚩 Soal ini aneh"}
    </button>
  );
}

export default function QuizPage() {
  return <Suspense fallback={<div>Memuat...</div>}><QuizContent /></Suspense>;
}
