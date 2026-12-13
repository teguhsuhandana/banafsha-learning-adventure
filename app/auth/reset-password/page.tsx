"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("Memeriksa tautan pemulihan...")
  const [pending, setPending] = useState(false)
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    let active = true

    async function verifyRecoveryLink() {
      try {
        const code = new URL(window.location.href).searchParams.get("code")
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error
        }

        const { data, error } = await supabase.auth.getSession()
        if (error) throw error
        if (!data.session) throw new Error("Tautan pemulihan tidak valid atau sudah kedaluwarsa.")

        if (active) {
          setVerified(true)
          setMessage("")
        }
      } catch {
        if (active) setMessage("Tautan pemulihan tidak valid atau sudah kedaluwarsa. Minta tautan baru dari halaman Lupa Password.")
      }
    }

    void verifyRecoveryLink()
    return () => { active = false }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!verified) {
      setMessage("Tautan pemulihan belum terverifikasi. Minta tautan baru jika masalah berlanjut.")
      return
    }
    if (password.length < 8) {
      setMessage("Kata sandi minimal 8 karakter.")
      return
    }

    setPending(true)
    const { error } = await supabase.auth.updateUser({ password })
    setPending(false)
    if (error) {
      setMessage("Kata sandi belum berhasil diperbarui. Periksa koneksi lalu coba lagi.")
      return
    }

    setMessage("Kata sandi berhasil diperbarui. Mengalihkan ke halaman masuk...")
    await supabase.auth.signOut()
    router.replace("/sign-in")
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold">Buat kata sandi baru</h1>
        {verified ? (
          <label className="block space-y-2">
            <span>Kata sandi baru</span>
            <input className="w-full rounded-md border p-2" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
        ) : null}
        {message && <p role="status" className="text-sm">{message}</p>}
        {verified ? <button className="w-full rounded-md border p-2" type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Simpan kata sandi"}</button> : null}
      </form>
    </main>
  )
}
