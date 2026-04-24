import { cn } from "@/lib/utils";
import { Link, useMatchRoute } from "@tanstack/react-router";
import { BookOpen, FlaskConical, GitFork, Home, User } from "lucide-react";

const tabs = [
  { to: "/", label: "Home", icon: Home, ocid: "home" },
  { to: "/solver", label: "Solver", icon: FlaskConical, ocid: "solver" },
  { to: "/diagrams", label: "Diagrams", icon: GitFork, ocid: "diagrams" },
  { to: "/materials", label: "Materials", icon: BookOpen, ocid: "materials" },
  { to: "/profile", label: "Profile", icon: User, ocid: "profile" },
];

export function BottomNav() {
  const matchRoute = useMatchRoute();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-lg items-stretch">
        {tabs.map(({ to, label, icon: Icon, ocid }) => {
          const isActive =
            to === "/"
              ? !!matchRoute({ to: "/", fuzzy: false })
              : !!matchRoute({ to, fuzzy: true });

          return (
            <Link
              key={to}
              to={to}
              data-ocid={`nav.${ocid}`}
              className={cn(
                "tab-nav-item flex-1",
                isActive && "tab-nav-item-active",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-smooth",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
                strokeWidth={isActive ? 2.5 : 1.75}
              />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
