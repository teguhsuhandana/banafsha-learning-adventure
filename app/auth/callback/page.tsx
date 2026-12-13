"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function AuthCallbackPage() {
  const router = useRouter()
  const [message, setMessage] = useState("Memverifikasi akun...")

  useEffect(() => {
    let active = true

    async function finish() {
      try {
        const url = new URL(window.location.href)
        const code = url.searchParams.get("code")
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error
        }

        const { data, error } = await supabase.auth.getSession()
        if (error) throw error
        if (!data.session) throw new Error("Tautan tidak valid atau sudah kedaluwarsa.")

        if (!active) return
        router.replace("/")
        router.refresh()
      } catch {
        if (active) setMessage("Tautan tidak valid atau sudah kedaluwarsa. Silakan masuk kembali atau minta tautan baru.")
      }
    }

    void finish()
    return () => { active = false }
  }, [router])

  return <main className="flex min-h-screen items-center justify-center p-6"><p role="status">{message}</p></main>
}
