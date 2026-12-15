import type { Metadata } from "next"
import { AuthFrame } from "@/features/auth/auth-shell"
import { SignInForm } from "@/features/auth/sign-in-form"

export const metadata: Metadata = { title: "Masuk | BANAFSHA Learning Adventure", description: "Masuk ke akun BANAFSHA untuk melanjutkan perjalanan belajar." }

export default function Page() {
  return <AuthFrame variant={1}><SignInForm /></AuthFrame>
}
