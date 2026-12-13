import { AuthGuard } from "@/components/auth/auth-guard"
import { BANAFSHAShell } from "@/features/shell/chronicle-shell"

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <BANAFSHAShell>{children}</BANAFSHAShell>
    </AuthGuard>
  )
}
