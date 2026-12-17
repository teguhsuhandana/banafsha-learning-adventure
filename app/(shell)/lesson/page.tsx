"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, Lightbulb, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { MATERI } from "@/lib/materi-map";
import { SCOPES } from "@/lib/assessment-prompt";
import { curriculumBandLabel, curriculumPathForSkill } from "@/lib/curriculum";

type SkillInfo = { skill_id: string; subject: string; name: string; grade_level: number | null };
type ApprovedMaterial = {
  id: string; title: string; original_filename: string; summary: string | null;
  extracted_text: string | null; outline: unknown; learning_objectives: unknown;
  key_concepts: unknown; definitions: unknown; examples: unknown;
};
type CurriculumUnit = {
  id: string; unit_title: string; content_summary: string | null;
  learning_objectives: unknown; key_concepts: unknown; teaching_sequence: unknown;
  worked_examples: unknown; practice_types: unknown; home_activities: unknown;
};

function materialList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => {
    if (typeof entry === "string" || typeof entry === "number") return String(entry);
    if (!entry || typeof entry !== "object") return "";
    const item = entry as Record<string, unknown>;
    return [item.heading, item.term, item.title, item.name, item.meaning, item.description, item.summary, item.example, item.text]
      .filter((part) => typeof part === "string" && part.trim()).join(" — ");
  }).filter(Boolean);
}

function curriculumItemText(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (!value || typeof value !== "object") return "";
  const item = value as Record<string, unknown>;
  return [item.phase, item.teacher_action, item.child_action, item.problem, item.solution, item.explanation, item.title, item.description]
    .filter((part) => typeof part === "string" && part.trim())
    .join(" — ");
}

const SUBJECT_GUIDES: Record<string, { intro: string; activity: string }> = {
  "Matematika": {
    intro: "Pahami ide dengan benda atau cerita sederhana. Lihat contoh langkahnya, lalu coba jelaskan strategi yang kamu pakai.",
    activity: "Gunakan benda di sekitar rumah untuk membuat contoh sendiri. Ceritakan cara menghitung atau menemukan polanya.",
  },
  "Bahasa Indonesia": {
    intro: "Baca perlahan. Temukan informasi penting, pahami arti kata, lalu ceritakan kembali dengan kalimatmu sendiri.",
    activity: "Baca satu paragraf pendek dengan suara jelas. Ceritakan siapa, apa yang terjadi, dan mengapa.",
  },
  "English": {
    intro: "Read the words aloud. Connect them with their meaning and use them in a short sentence. (Baca kata dengan suara pelan, pahami artinya, lalu gunakan dalam kalimat.)",
    activity: "Say three words aloud and make one short sentence. (Ucapkan tiga kata dan buat satu kalimat pendek.)",
  },
  "IPAS": {
    intro: "Mulai dengan mengamati. Perhatikan ciri, kelompokkan temuan, lalu jelaskan kesimpulan berdasarkan bukti yang kamu lihat.",
    activity: "Amati satu benda, tanaman, hewan, atau keadaan cuaca. Catat dua ciri yang terlihat dan satu kesimpulan sederhana.",
  },
  "Pendidikan Pancasila": {
    intro: "Pikirkan kejadian di rumah atau sekolah. Pilih tindakan yang baik, lalu jelaskan alasan dan akibatnya.",
    activity: "Ceritakan satu kejadian sehari-hari dan tindakan yang menunjukkan sikap baik serta bertanggung jawab.",
  },
  "Seni & Budaya": {
    intro: "Amati unsur karya, lalu coba membuat, memainkan, menyanyikan, atau melakukan gerak sederhana. Karya tidak harus sempurna.",
    activity: "Buat satu karya kecil atau pola irama/gerak. Ceritakan unsur yang kamu pilih dan alasanmu.",
  },
};

const EXAMPLES: Record<string, string> = {
  "MTH-01": "Bilangan setelah 34 adalah 35. Bilangan 34 terdiri dari 3 puluhan dan 4 satuan.",
  "MTH-02": "Bilangan 46 terdiri dari 4 puluhan dan 6 satuan. Nilainya adalah 40 + 6.",
  "MTH-03": "Untuk membandingkan 29 dan 32, perhatikan puluhannya. Dua puluhan lebih kecil dari tiga puluhan, jadi 29 lebih kecil dari 32.",
  "MTH-04": "8 + 5 dapat dipikirkan sebagai 8 + 2 + 3. Jadi 10 + 3 = 13.",
  "MTH-05": "28 + 17: satuan 8 + 7 = 15. Tulis 5 satuan dan gabungkan 1 puluhan. Hasilnya 45.",
  "MTH-06": "13 - 5: ambil 3 agar sampai 10, lalu kurangi 2 lagi. Hasilnya 8.",
  "MTH-07": "42 - 18: 12 - 8 = 4 dan 3 puluhan - 1 puluhan = 2. Hasilnya 24.",
  "MTH-08": "Pola 2, 4, 2, 4 berulang setiap dua angka. Angka berikutnya adalah 2.",
  "MTH-09": "Jika satu kue dibagi menjadi empat bagian sama besar, satu bagian disebut seperempat.",
  "MTH-10": "Benda yang lebih berat membutuhkan usaha lebih besar untuk diangkat daripada benda yang lebih ringan.",
  "MTH-11": "Segitiga memiliki tiga sisi. Kubus memiliki enam sisi berbentuk persegi.",
  "MTH-12": "Jika jumlah buku adalah 4, 6, dan 3, kelompok dengan enam buku adalah yang paling banyak.",
  "MTH-13": "Tiga kelompok yang masing-masing berisi dua benda berjumlah 2 + 2 + 2 = 6.",
  "MTH-I01": "Bilangan 326 memiliki 3 ratusan, 2 puluhan, dan 6 satuan; nilainya 300 + 20 + 6.",
  "MTH-I02": "Untuk 39 + 24, buat 40 + 24 = 64, lalu kurangi 1. Hasilnya 63.",
  "MTH-I03": "Empat kelompok yang masing-masing berisi lima benda berarti 4 × 5 = 20 benda.",
  "MTH-I04": "Panjang pensil dapat diukur dengan penggaris dalam sentimeter.",
  "MTH-I05": "Bangun yang dapat dilipat tepat menjadi dua bagian sama memiliki garis simetri lipat.",
  "ENG-U1-01": "Mother berarti ibu. Contoh: This is my mother. (Ini ibu saya.)",
  "ENG-U1-02": "Hello! My name is Ana. (Halo! Nama saya Ana.)",
  "ENG-U2-01": "This is a pencil. (Ini sebuah pensil.)",
  "ENG-U3-01": "The sky is blue. (Langit berwarna biru.)",
  "ENG-PH-01": "Mother dimulai dengan bunyi /m/. Pencil dimulai dengan bunyi /p/.",
  "ENG-I01": "Weather words: sunny (cerah), rainy (hujan), cloudy (berawan).",
  "ENG-I02": "I like apples. (Saya suka apel.) I can swim. (Saya bisa berenang.)",
  "ENG-I03": "C-A-T membentuk kata cat. Kata cat berarti kucing.",
  "IND-1": "Saat Rani kehilangan pensil, ia merasa sedih. Setelah dibantu teman, ia merasa lebih tenang. Perasaan dapat berubah.",
  "IND-2": "Mencuci tangan dengan sabun sebelum makan membantu menjaga kebersihan.",
  "IND-3": "Sebelum menyeberang, berhenti dan perhatikan keadaan jalan bersama orang dewasa.",
  "IND-4": "Setiap keluarga dapat memiliki kebiasaan yang berbeda. Kita saling menghargainya.",
  "IND-5": "Saat teman berbeda pendapat, dengarkan dan bicarakan dengan sopan.",
  "IND-6": "Menabung berarti menyisihkan sebagian uang untuk kebutuhan di kemudian hari.",
  "IND-7": "Membuang sampah pada tempatnya membantu menjaga lingkungan tetap bersih.",
  "IND-8": "Kemampuan berkembang dengan latihan, kesabaran, dan kemauan mencoba lagi.",
  "PPK-1": "Mengembalikan mainan ke tempatnya setelah bermain adalah contoh mematuhi aturan.",
  "PPK-2": "Menolong teman yang kesulitan merupakan contoh sikap peduli dan saling membantu.",
  "PPK-3": "Bermain bersama berarti bergiliran, mendengarkan, dan menghargai teman.",
  "PPK-4": "Menghemat air dan membersihkan lingkungan adalah bentuk kepedulian.",
  "IPAS-01": "Kucing adalah makhluk hidup karena tumbuh dan membutuhkan makanan. Batu adalah benda tak hidup.",
  "IPAS-02": "Tumbuhan memerlukan air, cahaya, udara, dan tempat tumbuh. Ikan hidup di air.",
  "IPAS-03": "Mata membantu melihat, telinga membantu mendengar, dan hidung membantu mencium bau.",
  "IPAS-04": "Kain mudah menyerap air, sedangkan plastik umumnya tidak mudah menyerap air.",
  "IPAS-05": "Catatan cuaca selama beberapa hari membantu kita melihat apakah hari lebih sering cerah atau hujan.",
  "IPAS-06": "Mematikan lampu saat tidak digunakan membantu menghemat energi.",
  "SBD-01": "Garis lurus, lengkung, dan zigzag memberi kesan berbeda. Warna dan bentuk juga menjadi unsur karya.",
  "SBD-02": "Tentukan ide, buat bentuk utama, lalu tambahkan garis dan warna untuk menyampaikan gagasan.",
  "SBD-03": "Pola merah-biru-merah-biru diulang dengan urutan yang sama. Kolase dibuat dengan menyusun bahan pada bidang.",
  "SBD-04": "Tepuk kuat-pelan atau cepat-lambat dapat membentuk pola irama sederhana.",
  "SBD-05": "Gerak ke kanan, kiri, dan berputar dapat digunakan untuk mengekspresikan musik.",
  "SBD-06": "Saat mengapresiasi karya, sebutkan hal yang kamu lihat dan sampaikan pendapat dengan sopan.",
};

function LessonContent() {
  const params = useSearchParams();
  const skillId = params.get("skill") || "";
  const studentName = params.get("student") || "";
  const studentId = params.get("studentId") || "";
  const [skill, setSkill] = useState<SkillInfo | null>(null);
  const [curriculumUnit, setCurriculumUnit] = useState<CurriculumUnit | null>(null);
  const [sourceMaterials, setSourceMaterials] = useState<ApprovedMaterial[]>([]);
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadSkill() {
      if (!skillId) {
        setErrorText("Keterampilan belum dipilih.");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.from("skills")
        .select("skill_id, subject, name, grade_level")
        .eq("skill_id", skillId)
        .maybeSingle();
      if (!active) return;
      if (error || !data) {
        setErrorText("Materi keterampilan belum ditemukan. Silakan kembali ke katalog.");
      } else {
        setSkill(data as SkillInfo);
        const exactMaterials = await supabase.from("material_sources")
          .select("id, title, original_filename, summary, extracted_text, outline, learning_objectives, key_concepts, definitions, examples")
          .eq("subject", data.subject).eq("skill_id", skillId).eq("extraction_status", "approved")
          .order("created_at", { ascending: false }).limit(10);
        let approvedMaterials = exactMaterials.data ?? [];
        if (approvedMaterials.length === 0) {
          const subjectMaterials = await supabase.from("material_sources")
            .select("id, title, original_filename, summary, extracted_text, outline, learning_objectives, key_concepts, definitions, examples")
            .eq("subject", data.subject).is("skill_id", null).eq("extraction_status", "approved")
            .order("created_at", { ascending: false }).limit(5);
          approvedMaterials = subjectMaterials.data ?? [];
        }
        if (active) setSourceMaterials(approvedMaterials as ApprovedMaterial[]);
        const unitQuery = await supabase.from("curriculum_unit_content")
          .select("id, unit_title, content_summary, learning_objectives, key_concepts, teaching_sequence, worked_examples, practice_types, home_activities")
          .eq("primary_skill_id", skillId).eq("content_status", "ready").limit(1).maybeSingle();
        let unit = unitQuery.data;
        if (!unit) {
          const linked = await supabase.from("curriculum_unit_content")
            .select("id, unit_title, content_summary, learning_objectives, key_concepts, teaching_sequence, worked_examples, practice_types, home_activities")
            .contains("skill_ids", [skillId]).eq("content_status", "ready").limit(1).maybeSingle();
          unit = linked.data;
        }
        if (unit) setCurriculumUnit(unit as CurriculumUnit);
      }
      setLoading(false);
    }
    loadSkill();
    return () => { active = false; };
  }, [skillId]);

  const scopes = useMemo(() => {
    const ids = MATERI[skillId]?.scopeIds ?? [];
    return ids.map((id) => SCOPES.find((scope) => scope.id === id)).filter((scope) => Boolean(scope));
  }, [skillId]);
  const guide = skill ? SUBJECT_GUIDES[skill.subject] : null;
  const unitExamples = Array.isArray(curriculumUnit?.worked_examples) ? curriculumUnit.worked_examples : [];
  const example = EXAMPLES[skillId] || (unitExamples.length > 0 ? curriculumItemText(unitExamples[0]) : "Ceritakan satu contoh dari rumah atau sekolah yang berhubungan dengan keterampilan ini.");
  const unitObjectives = Array.isArray(curriculumUnit?.learning_objectives) ? curriculumUnit.learning_objectives.map(curriculumItemText).filter(Boolean) : [];
  const keyConcepts = Array.isArray(curriculumUnit?.key_concepts) ? curriculumUnit.key_concepts.map(curriculumItemText).filter(Boolean) : [];
  const teachingSteps = Array.isArray(curriculumUnit?.teaching_sequence) ? curriculumUnit.teaching_sequence.map(curriculumItemText).filter(Boolean) : [];
  const unitActivities = Array.isArray(curriculumUnit?.home_activities) ? curriculumUnit.home_activities.map(curriculumItemText).filter(Boolean) : [];
  const unitPracticeTypes = Array.isArray(curriculumUnit?.practice_types) ? curriculumUnit.practice_types.map(curriculumItemText).filter(Boolean) : [];
  const performanceOnly = ["ENG-CAM-S2-LIS", "ENG-CAM-S2-SPK", "ENG-CAM-S2-WRITE"].includes(skillId);
  const path = curriculumPathForSkill(skillId);
  const quizParams = new URLSearchParams({
    subject: skill?.subject || "",
    skill: skillId,
    count: "10",
    student: studentName,
    studentId,
    level: path,
    mode: "pintar",
  });
  if (curriculumUnit?.id) quizParams.set("unit", curriculumUnit.id);
  const objectives = scopes.flatMap((scope) => String(scope?.text || "").split(/;\s*/))
    .map((item) => item.trim()).filter(Boolean).slice(0, 6);

  if (loading) return <div className="p-8 text-center">Menyiapkan materi singkat...</div>;
  if (errorText || !skill) return (
    <main className="mx-auto max-w-3xl p-6">
      <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">{errorText || "Materi tidak tersedia."}</p>
      <Link href="/skills" className="mt-4 inline-flex items-center gap-2 text-indigo-700"><ArrowLeft className="size-4" /> Kembali ke katalog</Link>
    </main>
  );

  return (
    <main className="mx-auto mt-4 max-w-4xl space-y-6 px-4 pb-12 sm:px-7">
      <Link href="/skills" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900">
        <ArrowLeft className="size-4" /> Kembali ke katalog
      </Link>

      <section className="rounded-[2rem] bg-gradient-to-br from-indigo-950 via-indigo-900 to-sky-800 p-6 text-white shadow-xl sm:p-8">
        <p className="text-xs font-black uppercase tracking-[.18em] text-sky-200">Mini lesson · {skill.subject}</p>
        <h1 className="mt-2 text-3xl font-black">{skill.name}</h1>
        <p className="mt-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">{curriculumBandLabel(skillId)}</p>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-indigo-100">{guide?.intro || "Pelajari gagasan utama, lihat contoh, kemudian coba latihan singkat."}</p>
      </section>

      <section className="rounded-3xl border bg-card p-5 sm:p-7">
        <div className="flex items-center gap-2"><BookOpen className="size-5 text-indigo-600" /><h2 className="text-xl font-black">Materi yang perlu dipahami</h2></div>
        {curriculumUnit ? (
          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">{curriculumUnit.unit_title}</p>
              {curriculumUnit.content_summary && <p className="mt-2 text-sm leading-7 text-foreground">{curriculumUnit.content_summary}</p>}
            </div>
            {unitObjectives.length > 0 && <div><h3 className="text-sm font-bold">Tujuan belajar</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6">{unitObjectives.map((x,i)=><li key={i}>{x}</li>)}</ul></div>}
            {keyConcepts.length > 0 && <div><h3 className="text-sm font-bold">Konsep penting</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6">{keyConcepts.map((x,i)=><li key={i}>{x}</li>)}</ul></div>}
            {teachingSteps.length > 0 && <div><h3 className="text-sm font-bold">Langkah belajar</h3><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6">{teachingSteps.map((x,i)=><li key={i}>{x}</li>)}</ol></div>}
          </div>
        ) : scopes.length > 0 ? scopes.map((scope) => (
          <div key={scope?.id} className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">{scope?.label}</p>
            <p className="mt-2 text-sm leading-7 text-foreground">{scope?.text}</p>
          </div>
        )) : <p className="mt-3 text-sm text-muted-foreground">Pahami nama keterampilan dan contoh yang diberikan.</p>}
        {!curriculumUnit && objectives.length > 1 && (
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            {objectives.map((objective, index) => <li key={index}>{objective.replace(/[.]$/, "")}</li>)}
          </ul>
        )}
      </section>

      {sourceMaterials.length > 0 && (
        <section className="rounded-3xl border border-sky-200 bg-sky-50/60 p-5 sm:p-7">
          <div className="flex items-center gap-2"><BookOpen className="size-5 text-sky-700" /><h2 className="text-xl font-black text-sky-950">Bahan bacaan dari dokumen yang diunggah</h2></div>
          <p className="mt-1 text-sm text-sky-900">Materi berikut berasal dari dokumen yang sudah diperiksa dan disetujui. Baca ringkasannya, pelajari bagian-bagiannya, lalu buka teks sumber lengkap bila diperlukan.</p>
          <div className="mt-4 space-y-4">
            {sourceMaterials.map((material) => {
              const objectives = materialList(material.learning_objectives);
              const concepts = materialList(material.key_concepts);
              const definitions = materialList(material.definitions);
              const examples = materialList(material.examples);
              const outline = Array.isArray(material.outline) ? material.outline as Array<Record<string, unknown>> : [];
              return (
                <article key={material.id} className="rounded-2xl border border-sky-200 bg-background p-4">
                  <h3 className="font-bold">{material.title || material.original_filename}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{material.original_filename}</p>
                  {material.summary && <p className="mt-3 whitespace-pre-line text-sm leading-7">{material.summary}</p>}
                  {outline.length > 0 && <div className="mt-3"><h4 className="text-sm font-bold">Peta bab dan submateri</h4><ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">{outline.map((part, index) => <li key={index}><span className="font-semibold">{String(part.heading ?? "Bagian")}</span>{part.page_reference ? <span className="text-muted-foreground"> · {String(part.page_reference)}</span> : null}{part.summary ? <p className="mt-1 leading-6 text-muted-foreground">{String(part.summary)}</p> : null}</li>)}</ol></div>}
                  {objectives.length > 0 && <div className="mt-3"><h4 className="text-sm font-bold">Tujuan belajar</h4><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{objectives.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
                  {concepts.length > 0 && <div className="mt-3"><h4 className="text-sm font-bold">Konsep penting</h4><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{concepts.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
                  {definitions.length > 0 && <div className="mt-3"><h4 className="text-sm font-bold">Istilah dan definisi</h4><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{definitions.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
                  {examples.length > 0 && <div className="mt-3"><h4 className="text-sm font-bold">Contoh dari sumber</h4><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{examples.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
                  {material.extracted_text && <details className="mt-4 rounded-xl bg-muted p-3"><summary className="cursor-pointer text-sm font-bold">Buka teks lengkap dokumen ({material.extracted_text.length.toLocaleString("id-ID")} karakter)</summary><pre className="mt-3 max-h-[32rem] overflow-auto whitespace-pre-wrap break-words text-xs leading-6">{material.extracted_text}</pre></details>}
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 text-amber-900"><Lightbulb className="size-5" /><h2 className="font-black">Contoh sederhana</h2></div>
          <p className="mt-3 text-sm leading-7 text-amber-950">{example}</p>
        </article>
        <article className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-center gap-2 text-emerald-900"><CheckCircle2 className="size-5" /><h2 className="font-black">Coba kegiatan kecil</h2></div>
          <p className="mt-3 text-sm leading-7 text-emerald-950">{unitActivities[0] || guide?.activity || "Coba jelaskan kembali hal yang baru kamu pelajari."}</p>
          {unitActivities.length > 1 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-950">{unitActivities.slice(1).map((activity,i)=><li key={i}>{activity}</li>)}</ul>}
        </article>
      </section>

      <section className="rounded-3xl border border-indigo-100 bg-indigo-50 p-5 sm:p-6">
        <p className="flex items-center gap-2 text-sm font-black text-indigo-950"><Sparkles className="size-4" /> Setelah belajar</p>
        <p className="mt-2 text-sm leading-6 text-indigo-900">Kerjakan 10 soal latihan untuk memeriksa pemahaman. Hasil benar/salah disimpan pada keterampilan ini dan memperbarui progress serta pengulangan pintar.</p>
        {unitPracticeTypes.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-indigo-900">{unitPracticeTypes.map((task, i) => <li key={i}>{task}</li>)}</ul>}
        {performanceOnly ? (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
            Keterampilan ini dinilai melalui praktik menyimak, berbicara, atau menulis, bukan kuis pilihan ganda. Aktivitas di atas dapat dilakukan bersama orang tua. Nilai penguasaan otomatis belum dihitung untuk tugas ini sampai rubrik performa terhubung ke pencatatan hasil.
          </p>
        ) : (
          <Link href={"/analytics/quiz?" + quizParams.toString()} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 font-black text-white shadow-md hover:bg-indigo-700">
            Saya siap latihan <CheckCircle2 className="size-5" />
          </Link>
        )}
      </section>
    </main>
  );
}

export default function LessonPage() {
  return <Suspense fallback={<div className="p-8 text-center">Membuka mini lesson...</div>}><LessonContent /></Suspense>;
}
