"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage("")
    if (password.length < 8) {
      setMessage("Kata sandi minimal 8 karakter.")
      return
    }
    setPending(true)
    const { error } = await supabase.auth.updateUser({ password })
    setPending(false)
    if (error) {
      setMessage(error.message)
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
        <label className="block space-y-2">
          <span>Kata sandi baru</span>
          <input className="w-full rounded-md border p-2" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        {message && <p role="status" className="text-sm">{message}</p>}
        <button className="w-full rounded-md border p-2" type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Simpan kata sandi"}</button>
      </form>
    </main>
  )
}
