import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Moon, Sun, Zap } from "lucide-react";
import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/use-auth";
import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  headerAction?: ReactNode;
  hideHeader?: boolean;
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      data-ocid="theme_toggle"
      className="h-9 w-9 rounded-full"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-foreground" />
      ) : (
        <Moon className="h-4 w-4 text-foreground" />
      )}
    </Button>
  );
}

export function Layout({
  children,
  title,
  headerAction,
  hideHeader,
}: LayoutProps) {
  const { isAuthenticated, principalText } = useAuth();

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      {/* Header */}
      {!hideHeader && (
        <header className="shrink-0 border-b border-border bg-card shadow-sm">
          <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
            {/* Logo / title */}
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
                <Zap className="h-4 w-4 text-primary" strokeWidth={2.5} />
              </div>
              <span
                className={cn(
                  "font-display font-bold tracking-tight text-foreground truncate",
                  title ? "text-sm" : "text-base",
                )}
              >
                {title ?? "SolveIT"}
              </span>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1 shrink-0">
              {headerAction}
              {isAuthenticated && principalText && (
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary text-xs font-bold font-display border border-primary/20"
                  title={principalText}
                  aria-label="Logged in"
                >
                  {principalText.slice(0, 2).toUpperCase()}
                </div>
              )}
              <ThemeToggle />
            </div>
          </div>
        </header>
      )}

      {/* Scrollable content */}
      <main
        className="flex-1 overflow-y-auto overflow-x-hidden"
        style={{ paddingBottom: "calc(4rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto max-w-lg px-4 py-4">{children}</div>
      </main>

      {/* Bottom nav */}
      <BottomNav />

      {/* Footer */}
      <div className="hidden" aria-hidden="true">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
            typeof window !== "undefined" ? window.location.hostname : "",
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline-offset-2 hover:underline"
        >
          caffeine.ai
        </a>
      </div>
    </div>
  );
}
