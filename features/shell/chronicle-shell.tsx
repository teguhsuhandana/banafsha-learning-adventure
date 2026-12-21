"use client"

import { useEffect, useState } from "react"

import { SITE } from "@/config/site"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"
import type { ShellUser } from "@/kit/shell/types"
import { AppShell } from "@/kit/shell/app-shell"

function toShellUser(authUser: { email?: string; user_metadata?: Record<string, unknown> } | null): ShellUser {
  if (!authUser) return SITE.user
  const metadata = authUser.user_metadata ?? {}
  const nameValue = metadata.full_name ?? metadata.name
  const avatarValue = metadata.avatar_url ?? metadata.picture
  return {
    name: typeof nameValue === "string" && nameValue.trim()
      ? nameValue.trim()
      : authUser.email?.split("@")[0] ?? "Orang Tua",
    email: authUser.email ?? "",
    ...(typeof avatarValue === "string" ? { avatar: avatarValue } : {}),
  }
}

/** Bingkai aplikasi dengan identitas akun yang benar-benar sedang masuk. */
export function BANAFSHAShell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ShellUser>(SITE.user)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(toShellUser(data.session?.user ?? null))
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toShellUser(session?.user ?? null))
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  return (
    <AppShell config={{ ...SITE, user }} badges={{}}>
      {children}
    </AppShell>
  )
}
