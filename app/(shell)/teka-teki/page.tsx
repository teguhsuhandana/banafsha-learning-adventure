"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, RotateCcw, Star, X } from "lucide-react";

type Jenis = "pohon" | "rantai" | "hitung" | "warna" | "jalur";
type Soal = { prompt: string; visual: React.ReactNode; options: number[]; answer: number; penjelasan: string };

/** Generator deterministik: jawaban selalu dihitung program, tidak ditulis manual. */
function acak(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function pilihan(jawaban: number, r: () => number): number[] {
  const set = new Set<number>([jawaban]);
  while (set.size < 4) {
    const geser = Math.floor(r() * 7) - 3;
    const d = Math.max(0, geser === 0 ? jawaban + 1 : jawaban + geser);
    if (d !== jawaban) set.add(d);
  }
  return Array.from(set).sort(() => r() - 0.5);
}

function buatSoal(jenis: Jenis, seed: number): Soal {
  const r = acak(seed);
  if (jenis === "pohon") {
    const total = [10, 15, 20][Math.floor(r() * 3)];
    const a = 1 + Math.floor(r() * (total - 1));
    const b = total - a;
    const kiri = r() < 0.5;
    const hilang = kiri ? a : b;
    const tampil = kiri ? [null, b] : [a, null];
    return {
      prompt: "Lengkapi pohon angka. Angka di atas adalah hasil penjumlahan dua angka di bawahnya.",
      visual: (
        <div className="flex flex-col items-center gap-2">
          <Kotak angka={total} />
          <div className="flex gap-6">
            {tampil.map((v, i) => <Kotak key={i} angka={v ?? "?"} kosong={v === null} />)}
          </div>
        </div>
      ),
      options: pilihan(hilang, r),
      answer: hilang,
      penjelasan: `${a} + ${b} = ${total}.`,
    };
  }
  if (jenis === "rantai") {
    let x = 2 + Math.floor(r() * 8);
    const mulai = x;
    const langkah: { op: "+" | "-"; k: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const naik = x <= 6 || (x < 14 && r() < 0.5);
      const k = 1 + Math.floor(r() * 5);
      const op = naik ? "+" : "-";
      langkah.push({ op, k });
      x = op === "+" ? x + k : x - k;
    }
    const hasil = x;
    const hilangIdx = 1 + Math.floor(r() * 2);
    const nilai: number[] = [mulai];
    langkah.forEach((l) => nilai.push(l.op === "+" ? nilai[nilai.length - 1] + l.k : nilai[nilai.length - 1] - l.k));
    const jawaban = nilai[hilangIdx];
    return {
      prompt: "Isi kotak yang kosong dalam rantai hitung.",
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {nilai.map((v, i) => (
            <span key={i} className="flex items-center gap-2">
              <Kotak angka={i === hilangIdx ? "?" : v} kosong={i === hilangIdx} />
              {i < langkah.length && (
                <span className="rounded-full bg-sky-100 px-2 py-1 text-sm font-bold text-sky-900">
                  {langkah[i].op}{langkah[i].k}
                </span>
              )}
            </span>
          ))}
        </div>
      ),
      options: pilihan(jawaban, r),
      answer: jawaban,
      penjelasan: `Dari ${nilai[hilangIdx - 1] ?? mulai}, langkah ${langkah[hilangIdx - 1]?.op ?? "+"}${langkah[hilangIdx - 1]?.k ?? 0} menghasilkan ${jawaban}. Akhir rantai: ${hasil}.`,
    };
  }
  if (jenis === "jalur") {
    const urut = [1, 2, 3, 4, 5].sort(() => r() - 0.5);
    const i = Math.floor(r() * 4);
    const sekarang = urut[i];
    const berikut = urut[i + 1];
    return {
      prompt: `Tarik garis mengikuti urutan. Setelah angka ${sekarang}, garis menuju angka berapa?`,
      visual: (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {urut.map((v, k) => (
            <span key={k} className="flex items-center gap-2">
              <span className={(v === sekarang ? "ring-4 ring-violet-500 " : "") + "flex size-12 items-center justify-center rounded-full text-lg font-bold text-white " + WARNA[v - 1]}>{v}</span>
              {k < urut.length - 1 && <span className="text-slate-500">→</span>}
            </span>
          ))}
        </div>
      ),
      options: pilihan(berikut, r),
      answer: berikut,
      penjelasan: `Urutannya ${urut.join(" → ")}, jadi setelah ${sekarang} adalah ${berikut}.`,
    };
  }
  // hitung: berapa kotak yang berisi angka tertentu
  const target = 1 + Math.floor(r() * 5);
  const kotak = Array.from({ length: 12 }, () => 1 + Math.floor(r() * 5));
  const banyak = kotak.filter((v) => v === target).length;
  return {
    prompt: `Berapa banyak kotak yang berisi angka ${target}?`,
    visual: (
      <div className="grid grid-cols-4 gap-2">
        {kotak.map((v, i) => <Kotak key={i} angka={v} kecil />)}
      </div>
    ),
    options: pilihan(banyak, r),
    answer: banyak,
    penjelasan: `Ada ${banyak} kotak yang berisi angka ${target}.`,
  };
}

function Warnai({ onSelesai }: { onSelesai: (benar: number) => void }) {
  const [round, setRound] = useState(0);
  const [pilihSel, setPilihSel] = useState<Set<number>>(new Set());
  const [periksa, setPeriksa] = useState(false);
  const r = useMemo(() => acak(4242 + round * 31), [round]);
  const target = 1 + Math.floor(r() * 5);
  const kotak = useMemo(() => Array.from({ length: 12 }, () => 1 + Math.floor(r() * 5)), [r]);
  const benarSet = new Set(kotak.map((v, i) => (v === target ? i : -1)).filter((i) => i >= 0));
  const skor = Array.from(pilihSel).filter((i) => benarSet.has(i)).length - Array.from(pilihSel).filter((i) => !benarSet.has(i)).length;

  function lanjut() {
    onSelesai(Math.max(0, skor) === benarSet.size && pilihSel.size === benarSet.size ? 1 : 0);
    setRound((x) => x + 1);
    setPilihSel(new Set());
    setPeriksa(false);
  }

  return (
    <div className="space-y-5 rounded-3xl bg-white p-6 shadow">
      <div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">
        <span>Soal {round + 1} dari 5</span>
      </div>
      <p className="text-lg font-bold">Ketuk semua kotak yang berisi angka {target}, lalu periksa.</p>
      <div className="grid grid-cols-4 gap-2">
        {kotak.map((v, i) => (
          <button
            key={i}
            disabled={periksa}
            onClick={() => setPilihSel((prev) => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n; })}
            className={"flex size-14 items-center justify-center rounded-2xl border-2 text-xl font-bold " + (pilihSel.has(i) ? WARNA[v - 1] + " border-slate-700" : "border-slate-300 bg-white")}
          >
            {v}
          </button>
        ))}
      </div>
      {!periksa ? (
        <button onClick={() => setPeriksa(true)} className="rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground">Periksa</button>
      ) : (
        <div className="space-y-3">
          <p className={"font-semibold " + (skor === benarSet.size && pilihSel.size === benarSet.size ? "text-green-700" : "text-red-700")}>
            {skor === benarSet.size && pilihSel.size === benarSet.size ? "Benar semua!" : `Ada yang belum tepat. Kotak angka ${target} ada ${benarSet.size}.`}
          </p>
          <button onClick={lanjut} className="rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground">Soal berikutnya</button>
        </div>
      )}
    </div>
  );
}

function Kotak({ angka, kosong, kecil }: { angka: number | string; kosong?: boolean; kecil?: boolean }) {
  return (
    <div
      className={
        (kecil ? "size-12 text-xl " : "size-16 text-2xl ") +
        "flex items-center justify-center rounded-2xl border-2 font-bold " +
        (kosong ? "border-dashed border-amber-500 bg-amber-50 text-amber-700" : "border-slate-300 bg-white text-slate-900")
      }
    >
      {angka}
    </div>
  );
}

const NAMA: Record<Jenis, string> = { pohon: "Pohon Angka", rantai: "Rantai Hitung", hitung: "Hitung Kotak", warna: "Warnai Sesuai Angka", jalur: "Jalur Angka" };
const WARNA = ["bg-red-400", "bg-yellow-300", "bg-green-400", "bg-sky-400", "bg-violet-400"];

export default function TekaTekiPage() {
  const [jenis, setJenis] = useState<Jenis>("pohon");
  const [seed, setSeed] = useState(1);
  const [nomor, setNomor] = useState(0);
  const [bintang, setBintang] = useState(0);
  const [pilih, setPilih] = useState<number | null>(null);

  const soal = useMemo(() => buatSoal(jenis, seed + nomor * 97), [jenis, seed, nomor]);
  const selesai = nomor >= 5;

  function ulang(j: Jenis) {
    setJenis(j);
    setSeed((x) => x + 7919);
    setNomor(0);
    setBintang(0);
    setPilih(null);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <Link href="/adventure" className="flex items-center gap-1 text-sm text-primary hover:underline">
        <ArrowLeft size={16} /> Kembali ke Adventure Hub
      </Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">🧩 Teka-Teki Hitung</h1>
        <p className="text-muted-foreground">Pilih permainan, lalu jawab 5 soal. Jawabanmu tidak dicatat ke riwayat belajar.</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(NAMA) as Jenis[]).map((j) => (
          <button key={j} onClick={() => ulang(j)} className={"rounded-2xl px-4 py-2 font-semibold " + (jenis === j ? "bg-primary text-primary-foreground" : "border bg-white")}>
            {NAMA[j]}
          </button>
        ))}
      </div>

      {jenis === "warna" ? (
        nomor >= 5 ? (
          <div className="space-y-4 rounded-3xl bg-white p-8 text-center shadow">
            <p className="text-5xl">🎨</p>
            <p className="text-2xl font-bold">Selesai! Kamu dapat {bintang} dari 5 bintang.</p>
            <button onClick={() => ulang(jenis)} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground"><RotateCcw size={18} /> Main lagi</button>
          </div>
        ) : (
          <Warnai key={nomor} onSelesai={(b) => { setBintang((x) => x + b); setNomor((n) => n + 1); }} />
        )
      ) : selesai ? (
        <div className="space-y-4 rounded-3xl bg-white p-8 text-center shadow">
          <p className="text-5xl">🎉</p>
          <p className="text-2xl font-bold">Hebat! Kamu dapat {bintang} dari 5 bintang.</p>
          <button onClick={() => ulang(jenis)} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground">
            <RotateCcw size={18} /> Main lagi
          </button>
        </div>
      ) : (
        <div className="space-y-5 rounded-3xl bg-white p-6 shadow">
          <div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">
            <span>Soal {nomor + 1} dari 5</span>
            <span className="flex items-center gap-1"><Star size={16} className="text-amber-500" /> {bintang}</span>
          </div>
          <p className="text-lg font-bold">{soal.prompt}</p>
          <div className="flex justify-center py-2">{soal.visual}</div>

          <div className="grid grid-cols-2 gap-3">
            {soal.options.map((o) => {
              const benar = pilih !== null && o === soal.answer;
              const salah = pilih === o && o !== soal.answer;
              return (
                <button
                  key={o}
                  disabled={pilih !== null}
                  onClick={() => { setPilih(o); if (o === soal.answer) setBintang((b) => b + 1); }}
                  className={
                    "rounded-2xl border-2 p-4 text-2xl font-bold transition " +
                    (benar ? "border-green-500 bg-green-50 text-green-800" : salah ? "border-red-400 bg-red-50 text-red-700" : "border-slate-200 bg-white hover:bg-sky-50")
                  }
                >
                  {o}
                </button>
              );
            })}
          </div>

          {pilih !== null && (
            <div className="space-y-3">
              <p className={"flex items-center gap-2 font-semibold " + (pilih === soal.answer ? "text-green-700" : "text-red-700")}>
                {pilih === soal.answer ? <Check size={20} /> : <X size={20} />}
                {pilih === soal.answer ? "Benar!" : `Belum tepat. Jawaban yang benar: ${soal.answer}.`}
              </p>
              <p className="text-sm text-muted-foreground">{soal.penjelasan}</p>
              <button onClick={() => { setNomor((n) => n + 1); setPilih(null); }} className="rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground">
                Soal berikutnya
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
