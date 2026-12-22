"use client"

import { BANAFSHAMark } from "./logo"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"

import { Link, usePathname } from "../framework"
import { useCustomizer } from "../customizer/customizer-provider"
import { isActive } from "./nav-active"
import { NavMain } from "./nav-main"
import { NavUser } from "./nav-user"
import type { ShellConfig } from "./types"

export function AppSidebar({ config, badges }: { config: ShellConfig; badges: Record<string, number> }) {
  const variant = useCustomizer((state) => state.sidebarVariant)
  const collapsible = useCustomizer((state) => state.sidebarCollapsible)
  const direction = useCustomizer((state) => state.direction)
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar variant={variant} collapsible={collapsible} side={direction === "rtl" ? "right" : "left"}>
      <SidebarHeader>
        <div className="flex items-center gap-3 px-2 py-1">
          <BANAFSHAMark className="size-11 shrink-0 object-contain" />
          <div className="leading-tight">
            <p className="text-xl font-bold">BANAFSHA</p>
            <p className="text-sm text-muted-foreground">Belajar Seru</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {/* A real box, not display: contents (some screen readers drop those): the nav is the links' landmark. */}
        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col">
          <NavMain groups={config.nav} badges={badges} />
          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {config.secondary.map((link) => {
                  const Icon = link.icon
                  return (
                    <SidebarMenuItem key={link.href}>
                      <SidebarMenuButton size="sm" tooltip={link.title} isActive={isActive(pathname, link.href)} render={<Link href={link.href} onClick={() => setOpenMobile(false)} />}>
                        {Icon && <Icon />}
                        <span>{link.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
        {/* Ruang di bawah menu agar tidak tertutup tombol navigasi Android. */}
        <div className="h-[max(2rem,env(safe-area-inset-bottom))] shrink-0" aria-hidden="true" />
      </SidebarContent>
      {/* Akun pengguna di paling bawah menu, di atas tombol navigasi Android. */}
      <SidebarFooter className="pb-[max(1rem,env(safe-area-inset-bottom))]">
        <NavUser user={config.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
