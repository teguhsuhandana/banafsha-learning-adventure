import type { Metadata } from "next"
import { AuthFrame } from "@/features/auth/auth-shell"
import { SignUpForm } from "@/features/auth/sign-up-form"

export const metadata: Metadata = { title: "Buat Akun | BANAFSHA Learning Adventure", description: "Buat akun BANAFSHA untuk menyimpan perjalanan belajar." }

export default function Page() {
  return <AuthFrame variant={1}><SignUpForm /></AuthFrame>
}
