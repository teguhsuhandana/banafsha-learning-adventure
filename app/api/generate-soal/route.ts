import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { SYSTEM_GENERIC, SYSTEM_SOLVER, SYSTEM_TRANSLATE, SYSTEM_V3 } from "@/lib/assessment-prompt";

const MODEL = "gemini-3.5-flash-lite";
// Kuota disimpan di database (fungsi consume_ai_quota), sehingga berlaku lintas instance serverless.
const WINDOW_SECONDS = 60;
const MAX_REQUESTS_PER_USER = 12;

// Instruksi sistem hanya dari server. Klien memilih salah satu tugas, tidak bisa mengirim teks bebas.
const SYSTEM_BY_TASK = {
  generate_v3: SYSTEM_V3,
  generate_generic: SYSTEM_GENERIC,
  solve: SYSTEM_SOLVER,
  translate: SYSTEM_TRANSLATE,
} as const;

const requestSchema = z.object({
  task: z.enum(["generate_v3", "generate_generic", "solve", "translate"]),
  prompt: z.string().trim().min(1).max(30_000),
  temperature: z.number().min(0).max(1.5).optional(),
});

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!apiKey) return NextResponse.json({ error: "API Key Gemini belum diatur di server." }, { status: 503 });
    if (!supabaseUrl || !supabaseKey) return NextResponse.json({ error: "Konfigurasi Supabase belum lengkap." }, { status: 503 });

    const authorization = req.headers.get("authorization") ?? "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });

    // Client membawa token user, supaya auth.uid() di database bernilai user yang login.
    const authClient = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: "Bearer " + token } },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return NextResponse.json({ error: "Sesi login tidak valid. Silakan masuk kembali." }, { status: 401 });

    const { data: allowed, error: quotaError } = await authClient.rpc("consume_ai_quota", {
      p_limit: MAX_REQUESTS_PER_USER,
      p_window_seconds: WINDOW_SECONDS,
    });
    if (quotaError) return NextResponse.json({ error: "Terjadi kesalahan saat memproses permintaan AI." }, { status: 500 });
    if (!allowed) {
      return NextResponse.json({ error: "Batas sementara tercapai. Tunggu satu menit sebelum mencoba lagi." }, { status: 429 });
    }

    const contentLength = Number(req.headers.get("content-length") ?? 0);
    if (contentLength > 70_000) return NextResponse.json({ error: "Materi terlalu panjang. Ringkas materi lalu coba lagi." }, { status: 413 });
    const rawBody = await req.text();
    if (rawBody.length > 70_000) return NextResponse.json({ error: "Materi terlalu panjang. Ringkas materi lalu coba lagi." }, { status: 413 });
    let raw: unknown;
    try {
      raw = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
    }
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) return NextResponse.json({ error: "Isi permintaan tidak valid atau terlalu panjang." }, { status: 400 });
    const { task, prompt, temperature } = parsed.data;

    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      systemInstruction: { parts: [{ text: SYSTEM_BY_TASK[task] }] },
      generationConfig: {
        temperature: temperature ?? 0.9,
        responseMimeType: "application/json",
      },
    };

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60_000),
      },
    );
    if (!response.ok) {
      // Do not send provider diagnostics or secret-bearing request details to the browser.
      return NextResponse.json({ error: response.status === 429 ? "Kuota AI sedang penuh. Coba lagi nanti." : "Layanan AI sedang bermasalah. Coba lagi beberapa saat." }, { status: 502 });
    }
    const data = await response.json();
    const parts: Array<{ text?: string }> = data?.candidates?.[0]?.content?.parts ?? [];
    const aiText = parts.map((part) => part.text ?? "").join("");
    if (!aiText) return NextResponse.json({ error: "AI tidak memberi jawaban. Coba ringkas materi lalu ulangi." }, { status: 502 });
    return NextResponse.json({ text: aiText });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return NextResponse.json({ error: "Permintaan AI terlalu lama. Coba lagi." }, { status: 504 });
    }
    return NextResponse.json({ error: "Terjadi kesalahan saat memproses permintaan AI." }, { status: 500 });
  }
}
