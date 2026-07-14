import {
  Activity,
  BarChart3,
  LayoutDashboard,
  Mail,
  PenSquare,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/compose", label: "Compose", icon: PenSquare, end: false },
  { to: "/activity", label: "Activity", icon: Activity, end: false },
] as const;

interface LayoutProps {
  title: string;
  eyebrow?: string;
}

export function Layout({ title, eyebrow = "Email Console" }: LayoutProps) {
  return (
    <div className="flex min-h-svh bg-background">
      <aside
        className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex"
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-6">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Mail className="size-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none">Mailflow</p>
            <p className="mt-1 text-xs text-sidebar-foreground/60">
              Sending platform
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                )
              }
            >
              <item.icon className="size-4 shrink-0" aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent/40 px-3 py-2.5">
            <Avatar className="size-8">
              <AvatarFallback>CM</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">Admin</p>
              <p className="truncate text-xs text-sidebar-foreground/60">
                admin@mailflow.io
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm md:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Mail className="size-4" />
            </div>
            <span className="font-semibold">Mailflow</span>
          </div>

          <nav className="flex gap-1 md:hidden" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-md p-2 transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )
                }
                aria-label={item.label}
              >
                <item.icon className="size-5" />
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:block">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              {eyebrow}
            </p>
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm md:flex">
              <BarChart3 className="size-4 text-muted-foreground" />
              <span className="text-muted-foreground">Live</span>
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
            </div>
            <Avatar className="size-8 md:hidden">
              <AvatarFallback>CM</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="mb-6 md:hidden">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              {eyebrow}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
