// Pemilihan soal dan pemeriksaan kualitas untuk anak SD kelas 2.
// Dipakai oleh halaman Kuis (agar soal tidak berulang) dan Generator AI (agar soal baru bermutu).

import { isQuestionAllowedForPath } from "./curriculum";

export type PoolQuestion = {
  id: string;
  skill_id?: string | null;
  prompt?: string | null;
  options_json?: unknown;
  answer?: string | null;
  [key: string]: unknown;
};

/** Teks disederhanakan agar soal yang "mirip persis" bisa dikenali sebagai kembar. */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseOptions(raw: unknown): string[] {
  let value: unknown = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item ?? "").trim());
}

/** Deteksi media yang benar-benar diwajibkan oleh instruksi soal. */
function requiresVisual(prompt: string): boolean {
  const patterns = [
    /\[(?:diagram|image|picture|table|chart)\]/i,
    /\b(?:perhatikan|lihat|amati)\s+(?:gambar|diagram|tabel|foto|grafik|piktogram)\b/i,
    /\b(?:gambar|diagram|tabel|foto|grafik|piktogram)\s+(?:berikut|di bawah|di atas|ini)\b/i,
    /\b(?:pada|berdasarkan|sesuai|dari)\s+(?:gambar|diagram|tabel|foto|grafik|piktogram)\b/i,
    /\blook at (?:the )?(?:picture|image|diagram|table|chart)\b/i,
    /\b(?:in|from|based on) the (?:picture|image|diagram|table|chart)\b/i,
  ];
  return patterns.some((pattern) => pattern.test(prompt));
}

function requiresAudio(prompt: string): boolean {
  const patterns = [
    /^\s*(?:dengarkan|simak audio|putar audio|listen|hear)\b/i,
    /\b(?:dengarkan|simak)\s+(?:audio|rekaman|bunyi|lagu|kalimat|kata|percakapan|dialog|instruksi)\b/i,
    /\blisten to (?:the )?(?:audio|recording|clip|sound|sentence|word|conversation)\b/i,
    /\blisten carefully\b/i,
  ];
  return patterns.some((pattern) => pattern.test(prompt));
}

/** True only when the stored visual payload can be rendered by QuestionVisual. */
function hasRenderableVisual(raw: unknown): boolean {
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return false;
    }
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  switch (v.t) {
    case "image":
      return typeof v.src === "string" && v.src.trim().length > 0;
    case "count":
      return Number.isInteger(Number(v.n)) && Number(v.n) > 0 &&
        typeof v.emoji === "string" && v.emoji.trim().length > 0;
    case "emoji":
      return typeof v.emoji === "string" && v.emoji.trim().length > 0;
    case "fraction":
      return Number.isInteger(Number(v.parts)) && Number(v.parts) >= 1 &&
        Number(v.parts) <= 12 && (v.shape === undefined || v.shape === "rect" || v.shape === "circle");
    case "clock":
      return Number.isFinite(Number(v.h)) && Number(v.h) >= 0 && Number(v.h) <= 23;
    case "shape":
      return ["segitiga", "persegi", "persegi panjang", "lingkaran"].includes(String(v.name));
    case "pattern":
      return Array.isArray(v.items) && v.items.length >= 2 &&
        v.items.every((item) => typeof item === "string" && item.trim().length > 0);
    case "pictogram":
      return Array.isArray(v.items) && v.items.length >= 2 &&
        v.items.every((item) => {
          if (!item || typeof item !== "object") return false;
          const row = item as Record<string, unknown>;
          return typeof row.emoji === "string" && row.emoji.trim().length > 0 &&
            typeof row.label === "string" && row.label.trim().length > 0 &&
            Number.isInteger(Number(row.n)) && Number(row.n) > 0 && Number(row.n) <= 20;
        });
    default:
      return false;
  }
}

/** Kolom audio menerima URL audio atau teks yang dibacakan oleh speechSynthesis. */
function hasPlayableAudio(raw: unknown): boolean {
  return typeof raw === "string" && raw.trim().length > 0;
}

/** Dipakai juga oleh tes dan generator untuk mengenali instruksi yang mewajibkan media. */
export function needsVisualOrAudio(prompt: string): boolean {
  return requiresVisual(prompt) || requiresAudio(prompt);
}

/** Deteksi kalimat Inggris pada semua mapel non-English, termasuk seluruh isi pilihan dan penjelasan. */
export function hasEnglishQuestionSentence(text: string): boolean {
  const normalized = normalizeText(text);
  if (!normalized) return false;
  const strongOpeners = [
    /^which\b/,
    /^what\b/,
    /^how\b/,
    /^where\b/,
    /^who\b/,
    /^why\b/,
    /\bin [a-z]+(?: s)? singapore math practice\b/,
    /\bwhich (?:shape|number|one|of|operation|letter|tool|unit|is)\b/,
    /\bwhat (?:is|are|number|shape|time|fraction|color|colour|result)\b/,
    /\bhow many\b/,
    /\bhow much\b/,
    /\bchoose the\b/,
    /\bfind the\b/,
    /\blook at the\b/,
    /\bcomplete the\b/,
    /\bselect the\b/,
    /\bthere are\b/,
    /\bcalculate\b/,
    /\bthe difference is\b/,
    /\badd hundreds\b/,
    /\bstart with \d+\b/,
    /\bcheck \d+\b/,
    /\b[a-z]+ walks\b/,
    /\bthe clock shows\b/,
    /\ba ribbon is\b/,
    /\ba bag weighs\b/,
  ];
  if (strongOpeners.some((pattern) => pattern.test(normalized))) return true;
  const englishFunctionWords = new Set([
    "which", "what", "where", "when", "who", "why", "how", "many", "much", "has", "have", "does", "do",
    "are", "is", "the", "this", "that", "these", "those", "with", "from", "into", "each", "every",
    "there", "their", "they", "them", "your", "you", "and", "or", "but", "because", "choose", "find",
    "correct", "straight", "sides", "corners", "shape", "shapes", "number", "in", "on", "at", "to", "by",
    "after", "before", "first", "then", "more", "less", "equal", "same", "left", "right", "forward",
    "step", "steps", "hundreds", "tens", "ones", "digit", "expanded", "form", "operation", "result",
    "practice", "hundred", "circular", "surface", "divided", "shared", "heavier", "lighter", "weighs",
    "ribbon", "calculate", "add", "subtract", "plus", "minus", "can", "will", "be", "of",
    "for", "not", "one", "two", "three", "all", "when", "whose", "look", "around", "through", "between",
    "under", "over", "up", "down", "greater", "smaller", "largest", "smallest",
  ]);
  const hits = normalized.split(" ").filter((word) => englishFunctionWords.has(word)).length;
  return hits >= 4;
}

/** Soal layak dipakai: kalimat singkat, 3-4 pilihan berbeda, kunci jawaban ada di pilihan. */
export function isGoodQuestion(q: PoolQuestion): boolean {
  const prompt = (q.prompt ?? "").trim();
  if (prompt.length < 8 || prompt.length > 260) return false;
  if (/```|\*\*|^berikut|^tentu|json/i.test(prompt)) return false;

  const options = parseOptions(q.options_json);
  const answer = (q.answer ?? "").trim();
  if (!answer || answer.length > 160) return false;

  // Semua mapel selain English harus memakai bahasa Indonesia pada prompt, opsi, kunci, dan penjelasan.
  const subject = String(q.subject ?? "");
  const fullQuestionText = [prompt, answer, String(q.explain ?? ""), ...options].join(" ");
  if (subject !== "English" && hasEnglishQuestionSentence(fullQuestionText)) return false;

  // Jangan menerima payload visual/audio hanya karena kolomnya terisi: renderer harus bisa menampilkannya.
  if (requiresVisual(prompt) && !hasRenderableVisual(q.visual)) return false;
  if (requiresAudio(prompt) && !hasPlayableAudio(q.audio)) return false;

  const questionType = String(q.q_type || "MCQ").toUpperCase();
  if (questionType === "SHORT_ANSWER") return options.length === 0;
  if (questionType !== "MCQ") return false;

  if (options.length < 3 || options.length > 4) return false;
  if (options.some((o) => o.length === 0 || o.length > 70)) return false;
  // Letter-case is meaningful in phonics: "a" and "A" are different answers.
  // Preserve case only for explicit upper/lowercase discrimination; normalize other options normally.
  const caseSensitive = /\b(?:uppercase|lowercase|capital letter|small letter|huruf besar|huruf kecil)\b/i.test(prompt);
  const optionKey = (option: string) => caseSensitive
    ? option.normalize("NFKC").replace(/\s+/g, " ").trim()
    : normalizeText(option) || option;
  if (new Set(options.map(optionKey)).size !== options.length) return false;
  return options.includes(answer);
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Pola soal: kalimat yang sama setelah angka diganti #. Dipakai agar satu kuis tidak penuh dengan pola yang sama. */
export function templateKey(prompt: string): string {
  return String(prompt ?? "")
    .toLowerCase()
    .replace(/(\d)\s*[-−–]\s*(\d)/g, "$1 kurang $2")
    .replace(/(\d)\s*\+\s*(\d)/g, "$1 tambah $2")
    .replace(/(\d)\s*[×x*]\s*(\d)/g, "$1 kali $2")
    .replace(/\d+/g, "#")
    .replace(/[^\p{L}#\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Batas jumlah soal berpola sama dalam satu kuis: 10 soal maksimal 2 per pola. */
export function templateCap(count: number): number {
  return Math.min(6, Math.max(1, Math.floor(count / 5)));
}

/** Kategori bentuk berpikir yang diminta oleh soal; dipakai untuk meratakan variasi satu sesi. */
export function questionFormKey(prompt: string): string {
  const p = normalizeText(prompt);
  if (/\b(berapa|hitung|hasil dari|jumlah dari|selisih)\b/.test(p)) return "hitung";
  if (/\b(cerita|membeli|membagikan|memiliki|tersisa|semula|kemudian)\b/.test(p)) return "cerita";
  if (/\b(urutkan|urutan|sebelum|sesudah|paling besar|paling kecil|lebih besar|lebih kecil)\b/.test(p)) return "banding-urut";
  if (/\b(lanjutkan|pola|berikutnya|selanjutnya)\b/.test(p)) return "pola";
  if (/\b(bilangan yang hilang|angka yang hilang|kotak kosong|lengkapi)\b/.test(p)) return "nilai-hilang";
  if (/\b(jika|mengapa|alasan|cara yang tepat|strategi)\b/.test(p)) return "penalaran";
  if (/\b(jam|pukul|menit|hari|minggu|bulan|meter|sentimeter|kilogram|gram|liter|rupiah|kembalian)\b/.test(p)) return "ukur-waktu-uang";
  if (/\b(bangun|sisi|sudut|segitiga|persegi|lingkaran|kubus|balok|pecahan|setengah|seperempat)\b/.test(p)) return "geometri-konsep";
  if (/\b(pilih|manakah|tentukan|termasuk|kelompokkan|ciri)\b/.test(p)) return "identifikasi";
  return "pemahaman";
}

/** Maksimal soal dari bentuk berpikir yang sama dalam satu sesi. */
export function questionFormCap(count: number): number {
  return count <= 4 ? 2 : count <= 8 ? 3 : Math.max(3, Math.ceil(count * 0.3));
}

/**
 * Buang duplikat sangat mirip meski angka/nama diganti.
 * Ambang dibuat tinggi dan hanya untuk prompt dengan cukup banyak kata agar tidak
 * menghapus soal pendek yang kebetulan memakai istilah materi yang sama.
 */
export function dedupeNearDuplicates<T extends PoolQuestion>(list: T[], threshold = 0.78): T[] {
  const kept: T[] = [];
  const stopWords = new Set(["yang", "dan", "atau", "dari", "pada", "dengan", "untuk", "adalah", "ini", "itu", "berapa", "apakah", "jika", "maka", "ke", "di", "sebuah", "ada"]);
  for (const q of list) {
    const words = normalizeText(String(q.prompt ?? "")).split(" ").filter((w) => w.length > 1 && !stopWords.has(w));
    const unique = new Set(words);
    if (unique.size < 6) { kept.push(q); continue; }
    const duplicate = kept.some((prior) => {
      const other = new Set(normalizeText(String(prior.prompt ?? "")).split(" ").filter((w) => w.length > 1 && !stopWords.has(w)));
      if (other.size < 6) return false;
      let overlap = 0;
      unique.forEach((word) => { if (other.has(word)) overlap++; });
      return overlap / (unique.size + other.size - overlap) >= threshold;
    });
    if (!duplicate) kept.push(q);
  }
  return kept;
}

/** Urutkan: soal yang paling jarang muncul didahulukan; soal yang sudah sering muncul "ditarik" ke belakang. */
function leastExposedFirst<T extends PoolQuestion>(list: T[], exposure?: Map<string, number>): T[] {
  const shuffled = shuffle(list);
  if (!exposure || exposure.size === 0) return shuffled;
  const bucket = (q: T) => Math.min(exposure.get(q.id) ?? 0, 3);
  return shuffled
    .map((q, i) => ({ q, i }))
    .sort((a, b) => bucket(a.q) - bucket(b.q) || a.i - b.i)
    .map((x) => x.q);
}

/** Kunci pembeda soal: kalimat + gambar + suara (soal bergambar boleh punya kalimat sama). */
export function questionKey(q: { prompt?: unknown; visual?: unknown; audio?: unknown }): string {
  return (
    normalizeText(String(q.prompt ?? "")) + "|" +
    (q.visual ? JSON.stringify(q.visual) : "") + "|" +
    normalizeText(String(q.audio ?? ""))
  );
}

/** Buang soal kembar (kalimat sama setelah dirapikan), simpan yang pertama. */
export function dedupeByPrompt<T extends PoolQuestion>(list: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const q of list) {
    const key = questionKey(q);
    if (!normalizeText(q.prompt ?? "") || seen.has(key)) continue;
    seen.add(key);
    result.push(q);
  }
  return result;
}

/**
 * Pilih soal yang BELUM pernah muncul, disebar merata antar-indikator (skill_id).
 * Kalau soal baru tidak cukup, daftar "sudah muncul" dikosongkan dan putaran baru dimulai.
 */
export function pickFresh<T extends PoolQuestion>(
  pool: T[],
  count: number,
  seenIds: string[],
  exposure?: Map<string, number>,
): { picked: T[]; seen: string[] } {
  let seen = seenIds;
  let fresh = pool.filter((q) => !seen.includes(q.id));
  if (fresh.length < count) {
    seen = [];
    fresh = pool;
  }

  const groups = new Map<string, T[]>();
  for (const q of leastExposedFirst(fresh, exposure)) {
    const key = String(q.skill_id ?? "-");
    groups.set(key, [...(groups.get(key) ?? []), q]);
  }
  const queues = shuffle([...groups.values()]);

  const cap = templateCap(count);
  const used = new Map<string, number>();
  const usedForms = new Map<string, number>();
  const formCap = questionFormCap(count);
  const picked: T[] = [];
  const skipped: T[] = [];
  while (picked.length < count && queues.some((g) => g.length > 0)) {
    for (const group of queues) {
      const next = group.shift();
      if (!next) continue;
      const prompt = String(next.prompt ?? "");
      const tpl = templateKey(prompt);
      const form = questionFormKey(prompt);
      if ((used.get(tpl) ?? 0) >= cap || (usedForms.get(form) ?? 0) >= formCap) {
        skipped.push(next);
        continue;
      }
      used.set(tpl, (used.get(tpl) ?? 0) + 1);
      usedForms.set(form, (usedForms.get(form) ?? 0) + 1);
      picked.push(next);
      if (picked.length >= count) break;
    }
  }
  // Kalau pola soal terlalu sedikit untuk mengisi kuis, sisanya diisi bergiliran antar-pola (bukan dari satu pola saja).
  const byTemplate = new Map<string, T[]>();
  for (const q of skipped) {
    const k = templateKey(String(q.prompt ?? ""));
    byTemplate.set(k, [...(byTemplate.get(k) ?? []), q]);
  }
  const rounds = shuffle([...byTemplate.values()]);
  while (picked.length < count && rounds.some((g) => g.length > 0)) {
    for (const g of rounds) {
      const next = g.shift();
      if (next) picked.push(next);
      if (picked.length >= count) break;
    }
  }
  return { picked: shuffle(picked), seen: [...seen, ...picked.map((q) => q.id)].slice(-3000) };
}

/** Soal tambah/kurang yang angkanya melebihi 20 (buku Matematika Kelas II Bab 2 hanya sampai 20). */
export function isBeyondBook(q: PoolQuestion): boolean {
  return !isQuestionAllowedForPath(q, "inti");
}

export type AdaptiveOptions = {
  exposure?: Map<string, number>;
  skillWeights: Record<string, number>;
  dueIds: Set<string>;
  subjectAccuracy: number | null;
  /** Accuracy is calculated from this particular skill, not the whole subject. */
  skillAccuracy?: Record<string, number | null>;
};

/**
 * Latihan pintar: sekitar 30% soal adalah soal yang pernah salah (waktunya diulang),
 * sisanya dipilih dengan bobot (materi lemah lebih sering) dan tingkat sulit menyesuaikan kemampuan.
 */
export function difficultyMultiplier(difficulty: unknown, accuracy: number | null): number {
  if (accuracy === null) return 1;
  const level = String(difficulty ?? "");
  if (accuracy >= 85) return level === "Mudah" ? 0.6 : level === "HOTS" ? 1.6 : 1;
  if (accuracy < 60) return level === "Mudah" ? 1.6 : level === "HOTS" ? 0.3 : 1;
  return 1;
}

export function pickAdaptive<T extends PoolQuestion>(
  pool: T[],
  count: number,
  seenIds: string[],
  opts: AdaptiveOptions,
): { picked: T[]; seen: string[] } {
  const due = shuffle(pool.filter((q) => opts.dueIds.has(q.id))).slice(0, Math.max(1, Math.round(count * 0.3)));
  const dueSet = new Set(due.map((q) => q.id));

  let seen = seenIds;
  let left = pool.filter((q) => !dueSet.has(q.id) && !seen.includes(q.id));
  if (left.length < count - due.length) {
    seen = [];
    left = pool.filter((q) => !dueSet.has(q.id));
  }

  const difficultyFactor = (difficulty: unknown, skillId: string): number => {
    const hasSkillEvidence = Object.prototype.hasOwnProperty.call(opts.skillAccuracy ?? {}, skillId);
    const accuracy = hasSkillEvidence ? (opts.skillAccuracy?.[skillId] ?? null) : opts.subjectAccuracy;
    return difficultyMultiplier(difficulty, accuracy);
  };

  const picked: T[] = [...due];
  const cap = templateCap(count);
  const usedTpl = new Map<string, number>();
  due.forEach((q) => usedTpl.set(templateKey(String(q.prompt ?? "")), (usedTpl.get(templateKey(String(q.prompt ?? ""))) ?? 0) + 1));
  const usedForms = new Map<string, number>();
  due.forEach((q) => {
    const form = questionFormKey(String(q.prompt ?? ""));
    usedForms.set(form, (usedForms.get(form) ?? 0) + 1);
  });
  const formCap = questionFormCap(count);
  const perSkill = new Map<string, number>();
  due.forEach((q) => perSkill.set(String(q.skill_id ?? "-"), (perSkill.get(String(q.skill_id ?? "-")) ?? 0) + 1));

  while (picked.length < count && left.length > 0) {
    const weights = left.map((q) => {
      const skill = String(q.skill_id ?? "-");
      const base = opts.skillWeights[skill] ?? 2;
      const prompt = String(q.prompt ?? "");
      const tplPenalty = (usedTpl.get(templateKey(prompt)) ?? 0) >= cap ? 0.02 : 1;
      const formPenalty = (usedForms.get(questionFormKey(prompt)) ?? 0) >= formCap ? 0.08 : 1;
      const seenBefore = 1 + 0.7 * (opts.exposure?.get(q.id) ?? 0);
      return Math.max(0.01, (base * difficultyFactor(q.difficulty, skill) * tplPenalty * formPenalty) / ((1 + (perSkill.get(skill) ?? 0)) * seenBefore));
    });
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    let idx = 0;
    while (idx < weights.length - 1 && r > weights[idx]) {
      r -= weights[idx];
      idx++;
    }
    const chosen = left[idx];
    picked.push(chosen);
    perSkill.set(String(chosen.skill_id ?? "-"), (perSkill.get(String(chosen.skill_id ?? "-")) ?? 0) + 1);
    const prompt = String(chosen.prompt ?? "");
    const tk = templateKey(prompt);
    usedTpl.set(tk, (usedTpl.get(tk) ?? 0) + 1);
    const form = questionFormKey(prompt);
    usedForms.set(form, (usedForms.get(form) ?? 0) + 1);
    left.splice(idx, 1);
  }
  return { picked: shuffle(picked), seen: [...seen, ...picked.map((q) => q.id)].slice(-3000) };
}
