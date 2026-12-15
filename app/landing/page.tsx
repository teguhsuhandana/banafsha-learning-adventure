import type { Metadata } from "next"
import { LandingPage } from "@/features/landing/landing-page"

export const metadata: Metadata = {
  title: "BANAFSHA Learning Adventure | Belajar dengan Gembira",
  description: "Ruang belajar anak dengan materi bertahap, latihan beragam, dan perjalanan belajar tanpa tekanan.",
}

export default function Page() {
  return <LandingPage />
}
