import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import {
  LayoutGrid, Sunrise, PenLine, Clapperboard, Telescope, Library, CalendarDays, LineChart, ShieldCheck,
  MessagesSquare, UserRound, Settings, LogOut, PanelLeftClose, PanelLeftOpen, Menu, X,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { label, useRole } from "@/lib/studio";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const NAV = [
  { group: "Create", items: [
    { href: "/dashboard", label: "Command Centre", icon: LayoutGrid },
    { href: "/daily", label: "Daily Intelligence", icon: Sunrise },
    { href: "/studio", label: "Content Studio", icon: PenLine },
    { href: "/reels", label: "Reel Director", icon: Clapperboard },
    { href: "/research", label: "Research", icon: Telescope },
  ]},
  { group: "Manage", items: [
    { href: "/library", label: "Library", icon: Library },
    { href: "/calendar", label: "Calendar", icon: CalendarDays },
    { href: "/review", label: "Medical Review", icon: ShieldCheck },
    { href: "/analytics", label: "Analytics", icon: LineChart },
  ]},
  { group: "Studio", items: [
    { href: "/coach", label: "Strategy Coach", icon: MessagesSquare },
    { href: "/profile", label: "Creator Profile", icon: UserRound },
    { href: "/settings", label: "Settings", icon: Settings },
  ]},
];

export function BrandMark({ className }: { className?: string }) {
  return <img src={`${basePath}/logo.svg`} alt="" className={cn("h-8 w-8 rounded-[10px]", className)} />;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("nv-collapsed") === "1");
  const [mobile, setMobile] = useState(false);
  const [loc] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();
  const { role, session } = useRole();
  const name = session?.name || user?.fullName || session?.email || "Team member";
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const toggle = () => { const n = !collapsed; setCollapsed(n); localStorage.setItem("nv-collapsed", n ? "1" : "0"); };

  const nav = (compact: boolean) => (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary">
      {NAV.map((g) => (
        <div key={g.group}>
          {!compact && <p className="mb-2 px-2.5 font-display text-[12px] italic tracking-[0.04em] text-[#F3D3B3]/70">{g.group}</p>}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const active = loc === it.href || (it.href !== "/dashboard" && loc.startsWith(it.href)) || (it.href === "/library" && loc.startsWith("/content"));
              const link = (
                <Link href={it.href} onClick={() => setMobile(false)} data-testid={`link-nav-${it.href.slice(1)}`}
                  className={cn("group relative flex h-10 items-center gap-3 rounded-xl px-2.5 text-[14px] font-medium transition-[background-color,color,transform] duration-200 hover:translate-x-0.5",
                    active ? "bg-[linear-gradient(90deg,rgba(216,154,61,.22),rgba(166,106,63,.08))] text-[#FBF5EE] shadow-[inset_0_0_0_1px_rgba(216,154,61,.25)]" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                    compact && "justify-center px-0")}>
                  {active && <span className="absolute left-0 top-2.5 h-5 w-[3px] rounded-r bg-gradient-to-b from-[#F3D3B3] to-[#D89A3D]" />}
                  <it.icon className={cn("h-[17px] w-[17px] shrink-0", active && "text-[#D89A3D]")} />
                  {!compact && <span className="truncate">{it.label}</span>}
                </Link>
              );
              return <li key={it.href}>{compact ? <Tooltip><TooltipTrigger asChild>{link}</TooltipTrigger><TooltipContent side="right">{it.label}</TooltipContent></Tooltip> : link}</li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (compact: boolean) => (
    <div className="border-t border-sidebar-border p-3">
      <div className={cn("flex items-center gap-2.5", compact && "flex-col")}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6B3E2E] to-[#4A2A1F] text-[11px] ring-2 ring-[#F3D3B3]/30 font-semibold text-[#FBF5EE]">{initials}</div>
        {!compact && <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium text-sidebar-accent-foreground" data-testid="text-username">{name}</p><p className="text-[10px] uppercase tracking-[0.14em] text-[#F3D3B3]">{label(role)}</p></div>}
        <button onClick={() => signOut({ redirectUrl: basePath || "/" })} className="rounded-md p-1.5 text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" aria-label="Sign out" data-testid="button-signout"><LogOut className="h-4 w-4" /></button>
      </div>
    </div>
  );

  return (
    <div className="lux-canvas flex min-h-[100dvh]">
      <aside className={cn("no-print sticky top-0 hidden h-[100dvh] shrink-0 flex-col lux-sidebar text-sidebar-foreground transition-[width] duration-200 md:flex", collapsed ? "w-[68px]" : "w-[232px]")}>
        <div className={cn("flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4", collapsed && "justify-center px-0")}>
          <BrandMark />
          {!collapsed && <div className="leading-tight"><p className="text-sm font-semibold text-sidebar-accent-foreground">Niveditha <span className="font-display text-base italic text-[#D89A3D]">AI</span></p><p className="text-[10px] uppercase tracking-[0.16em] text-[#F3D3B3]/70">Creator Studio</p></div>}
        </div>
        {nav(collapsed)}
        <button onClick={toggle} className="mx-3 mb-2 flex h-8 items-center justify-center gap-2 rounded-lg text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} data-testid="button-collapse">
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <><PanelLeftClose className="h-4 w-4" />Collapse</>}
        </button>
        {!collapsed && <div className="relative mx-3 mb-3 h-24 overflow-hidden rounded-2xl ring-1 ring-[#D89A3D]/25"><img src={`${import.meta.env.BASE_URL}images/luxury-botanical.webp`} alt="" aria-hidden width={1024} height={1024} loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_60%] opacity-85" /><div className="absolute inset-0 bg-gradient-to-t from-[#4A2A1F]/95 via-[#4A2A1F]/30 to-transparent" /><p className="absolute bottom-2 left-3 font-display text-sm italic text-[#FBF5EE]">Tell it responsibly.</p></div>}
        {footer(collapsed)}
      </aside>

      <div className="no-print fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-[#6B3E2E] lux-sidebar px-4 md:hidden">
        <div className="flex items-center gap-2"><BrandMark className="h-7 w-7" /><span className="text-sm font-semibold text-[#FBF5EE]">Niveditha AI</span></div>
        <button onClick={() => setMobile(true)} className="flex h-10 w-10 items-center justify-center rounded-full text-[#FBF5EE] hover:bg-white/10" aria-label="Open menu" data-testid="button-menu" ><Menu className="h-5 w-5" /></button>
      </div>
      {mobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-[#4A2A1F]/55 backdrop-blur-[2px]" onClick={() => setMobile(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[272px] flex-col lux-sidebar shadow-[20px_0_60px_-20px_rgba(74,42,31,.6)] text-sidebar-foreground">
            <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4"><span className="text-sm font-semibold text-[#FBF5EE]">Niveditha AI</span><button onClick={() => setMobile(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"><X className="h-5 w-5" /></button></div>
            {nav(false)}
            {footer(false)}
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 pb-16 pt-20 md:px-8 md:pt-8 lg:px-10">
        <div className="mx-auto max-w-[1240px]">{children}</div>
      </main>
    </div>
  );
}
