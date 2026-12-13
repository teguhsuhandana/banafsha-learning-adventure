"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function AuthCallbackPage() {
  const router = useRouter()
  const [message, setMessage] = useState("Memverifikasi akun...")

  useEffect(() => {
    let active = true
    const finish = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (!active) return
      if (error || !data.session) {
        setMessage("Tautan tidak valid atau sudah kedaluwarsa. Silakan masuk kembali atau minta tautan baru.")
        return
      }
      router.replace("/")
      router.refresh()
    }
    void finish()
    return () => { active = false }
  }, [router])

  return <main className="flex min-h-screen items-center justify-center p-6"><p role="status">{message}</p></main>
}
