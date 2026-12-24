"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Hydrate the parent gate from browser storage after mount. */

import { useEffect, useState } from "react";

const PIN_KEY = "banafsha-parent-pin";
const SESI_KEY = "banafsha-parent-ok";
const GAGAL_KEY = "banafsha-parent-gagal";
const SESI_MENIT = 10;
const MAKS_GAGAL = 5;
const JEDA_MENIT = 1;

function hex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Format baru: "v2:<salt>:<hash>" dengan PBKDF2-SHA256 dan salt acak. */
async function buatHash(pin: string, salt: string): Promise<string> {
  const kunci = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 200000, hash: "SHA-256" },
    kunci,
    256,
  );
  return hex(bits);
}

async function buatPinTersimpan(pin: string): Promise<string> {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  return "v2:" + salt + ":" + (await buatHash(pin, salt));
}

/** Cocokkan PIN dengan format baru; format lama (SHA-256 tanpa salt) tetap diterima lalu dinaikkan. */
async function cocokPin(pin: string, tersimpan: string): Promise<boolean> {
  if (tersimpan.startsWith("v2:")) {
    const [, salt, hash] = tersimpan.split(":");
    return (await buatHash(pin, salt)) === hash;
  }
  const lama = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("banafsha:" + pin)));
  if (lama !== tersimpan) return false;
  localStorage.setItem(PIN_KEY, await buatPinTersimpan(pin));
  return true;
}

type Gagal = { jumlah: number; sampai: number };

function bacaGagal(): Gagal {
  try {
    return JSON.parse(localStorage.getItem(GAGAL_KEY) ?? "") as Gagal;
  } catch {
    return { jumlah: 0, sampai: 0 };
  }
}

/** Pintu PIN untuk halaman orang tua. PIN dibuat saat pertama kali dibuka dan disimpan di perangkat ini. */
export function ParentGate({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<"loading" | "create" | "ask" | "open">("loading");
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const sesi = sessionStorage.getItem(SESI_KEY);
      if (sesi && Date.now() - Number(sesi) < SESI_MENIT * 60_000) setMode("open");
      else {
        sessionStorage.removeItem(SESI_KEY);
        setMode(localStorage.getItem(PIN_KEY) ? "ask" : "create");
      }
    } catch {
      setMode("open");
    }
  }, []);

  async function submit() {
    setError("");
    if (!/^\d{4,6}$/.test(pin)) {
      setError("PIN harus 4 sampai 6 angka.");
      return;
    }
    if (mode === "create") {
      if (pin !== pin2) {
        setError("Kedua PIN harus sama.");
        return;
      }
      localStorage.setItem(PIN_KEY, await buatPinTersimpan(pin));
      localStorage.removeItem(GAGAL_KEY);
    } else {
      const gagal = bacaGagal();
      if (gagal.sampai > Date.now()) {
        const sisa = Math.ceil((gagal.sampai - Date.now()) / 1000);
        setError(`Terlalu sering salah. Coba lagi dalam ${sisa} detik.`);
        return;
      }
      const tersimpan = localStorage.getItem(PIN_KEY) ?? "";
      if (!(await cocokPin(pin, tersimpan))) {
        const jumlah = gagal.jumlah + 1;
        const sampai = jumlah >= MAKS_GAGAL ? Date.now() + JEDA_MENIT * 60_000 : 0;
        localStorage.setItem(GAGAL_KEY, JSON.stringify({ jumlah: jumlah >= MAKS_GAGAL ? 0 : jumlah, sampai }));
        setError(sampai ? `Terlalu sering salah. Tunggu ${JEDA_MENIT} menit.` : "PIN salah. Coba lagi.");
        return;
      }
      localStorage.removeItem(GAGAL_KEY);
    }
    sessionStorage.setItem(SESI_KEY, String(Date.now()));
    setMode("open");
  }

  if (mode === "loading") return <div className="p-8 text-center">Memuat...</div>;
  if (mode === "open") return <>{children}</>;

  return (
    <div className="mx-auto mt-10 max-w-sm space-y-4 rounded-3xl bg-card p-6 text-center shadow-md">
      <p className="text-5xl" aria-hidden="true">🔒</p>
      <h1 className="text-2xl font-bold">Halaman Orang Tua</h1>
      <p className="text-muted-foreground">
        {mode === "create" ? "Buat PIN 4-6 angka untuk mengunci halaman ini dari anak." : "Masukkan PIN untuk masuk."}
      </p>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
        placeholder="PIN"
        className="w-full rounded-2xl border-2 p-3 text-center text-2xl tracking-widest outline-none focus:border-primary"
      />
      {mode === "create" && (
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          value={pin2}
          onChange={(e) => setPin2(e.target.value.replace(/\D/g, ""))}
          placeholder="Ulangi PIN"
          className="w-full rounded-2xl border-2 p-3 text-center text-2xl tracking-widest outline-none focus:border-primary"
        />
      )}
      {error && <p className="font-medium text-red-600">{error}</p>}
      <button onClick={submit} className="w-full rounded-full bg-primary py-3 text-lg font-bold text-primary-foreground hover:opacity-90">
        {mode === "create" ? "Simpan PIN" : "Masuk"}
      </button>
    </div>
  );
}
