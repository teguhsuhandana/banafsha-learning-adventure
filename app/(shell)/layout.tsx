import { AuthGuard } from "@/components/auth/auth-guard"
import { BANAFSHAShell } from "@/features/shell/chronicle-shell"
import { MisiHarian } from "@/components/kid/misi-harian"

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <MisiHarian />
      <BANAFSHAShell>{children}</BANAFSHAShell>
    </AuthGuard>
  )
}
