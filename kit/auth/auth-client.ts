import { supabase, isSupabaseConfigured } from "./supabase"

export interface AuthResult {
  needsCode: boolean
}

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error("Konfigurasi Supabase belum diisi. Atur NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.")
  }
}

function getRedirectUrl(path: string) {
  if (typeof window === "undefined") {
    throw new Error("Permintaan autentikasi harus dilakukan dari browser.")
  }
  return new URL(path, window.location.origin).toString()
}

export const authClient = {
  async signIn(email: string, password: string): Promise<AuthResult> {
    ensureConfigured()
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) throw new Error(error.message)
    return { needsCode: false }
  },

  async signInWith(provider: "google" | "apple"): Promise<AuthResult> {
    ensureConfigured()
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: getRedirectUrl("/auth/callback") },
    })
    if (error) throw new Error(error.message)
    return { needsCode: false }
  },

  async signUp(input: { name: string; email: string; password: string; workspace: string }): Promise<AuthResult> {
    ensureConfigured()
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: { full_name: input.name.trim() },
        emailRedirectTo: getRedirectUrl("/auth/callback"),
      },
    })
    if (error) throw new Error(error.message)
    // Supabase returns no session when email confirmation is enabled.
    return { needsCode: !data.session }
  },

  async signOut(): Promise<void> {
    ensureConfigured()
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
  },

  async requestPasswordReset(email: string): Promise<void> {
    ensureConfigured()
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: getRedirectUrl("/auth/reset-password"),
    })
    if (error) throw new Error(error.message)
  },

  async verifyCode(): Promise<void> {
    throw new Error("Verifikasi kode manual tidak digunakan. Buka tautan verifikasi yang dikirim ke email.")
  },

  async resetPassword(_code: string, password: string): Promise<void> {
    ensureConfigured()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(error.message)
  },
}
