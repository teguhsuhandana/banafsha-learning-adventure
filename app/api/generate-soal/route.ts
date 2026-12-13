import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";

const MODEL = "gemini-3.5-flash-lite";
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_USER = 12;
const requestTimes = new Map<string, number[]>();

const requestSchema = z.object({
  prompt: z.string().trim().min(1).max(30_000),
  system: z.string().max(30_000).optional(),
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

    const authClient = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return NextResponse.json({ error: "Sesi login tidak valid. Silakan masuk kembali." }, { status: 401 });

    const now = Date.now();
    const recent = (requestTimes.get(authData.user.id) ?? []).filter((time) => now - time < WINDOW_MS);
    if (recent.length >= MAX_REQUESTS_PER_USER) {
      return NextResponse.json({ error: "Batas sementara tercapai. Tunggu satu menit sebelum mencoba lagi." }, { status: 429 });
    }
    recent.push(now);
    requestTimes.set(authData.user.id, recent);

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
    const { prompt, system, temperature } = parsed.data;

    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: temperature ?? 0.9,
        responseMimeType: "application/json",
      },
    };
    if (system?.trim()) body.systemInstruction = { parts: [{ text: system }] };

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
