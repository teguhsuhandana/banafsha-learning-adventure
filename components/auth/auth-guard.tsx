"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let active = true

    async function checkSession() {
      if (!isSupabaseConfigured) {
        router.replace("/sign-in")
        return
      }

      const { data, error } = await supabase.auth.getSession()
      if (!active) return
      if (error || !data.session) {
        router.replace("/sign-in")
        return
      }
      setChecking(false)
    }

    void checkSession()

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        router.replace("/sign-in")
      }
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [router])

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p role="status" className="text-sm text-muted-foreground">Memeriksa sesi akun...</p>
      </main>
    )
  }

  return <>{children}</>
}
