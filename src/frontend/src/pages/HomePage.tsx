import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Brain,
  FlaskConical,
  GitFork,
  Network,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { Layout } from "../components/Layout";
import { SubjectBadge } from "../components/SubjectBadge";
import { useAuth } from "../hooks/use-auth";
import { useDiagrams, useMaterials, useProblems } from "../hooks/use-backend";
import type { Diagram, Problem, StudyMaterial, Subject } from "../types";
import { SUBJECT_LABELS } from "../types";

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  // Backend timestamps may be in nanoseconds (IC) or milliseconds
  const ms = timestamp > 1e13 ? timestamp / 1_000_000 : timestamp;
  const diff = now - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function getInitials(principalText: string | null): string {
  if (!principalText) return "?";
  return principalText.slice(0, 2).toUpperCase();
}

// ─── Subcomponents ──────────────────────────────────────────────────────────

function StatsRow({
  problems,
  diagrams,
  materials,
  loading,
}: {
  problems: Problem[] | undefined;
  diagrams: Diagram[] | undefined;
  materials: StudyMaterial[] | undefined;
  loading: boolean;
}) {
  const stats = [
    {
      label: "Solved",
      value: problems?.length ?? 0,
      icon: TrendingUp,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Diagrams",
      value: diagrams?.length ?? 0,
      icon: Network,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Guides",
      value: materials?.length ?? 0,
      icon: BookOpen,
      color: "text-chart-3",
      bg: "bg-chart-3/10",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5" data-ocid="home.stats_section">
      {stats.map(({ label, value, icon: Icon, color, bg }) => (
        <Card key={label} className="overflow-hidden">
          <CardContent className="p-3">
            <div
              className={`mb-2 flex h-7 w-7 items-center justify-center rounded-md ${bg}`}
            >
              <Icon className={`h-3.5 w-3.5 ${color}`} strokeWidth={2.5} />
            </div>
            {loading ? (
              <Skeleton className="mb-1 h-6 w-8" />
            ) : (
              <p className="font-display text-xl font-bold leading-none text-foreground">
                {value}
              </p>
            )}
            <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {label}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

type ActivityItem =
  | { type: "problem"; data: Problem }
  | { type: "diagram"; data: Diagram }
  | { type: "material"; data: StudyMaterial };

function activityTitle(item: ActivityItem): string {
  if (item.type === "problem") return item.data.problemText;
  if (item.type === "diagram") return item.data.description;
  return item.data.sourceText.slice(0, 120);
}

function activityLabel(item: ActivityItem): string {
  if (item.type === "problem") return "Problem";
  if (item.type === "diagram") return "Diagram";
  return "Study Guide";
}

function activityRoute(item: ActivityItem): string {
  if (item.type === "problem") return "/solver";
  if (item.type === "diagram") return "/diagrams";
  return "/materials";
}

function activitySubject(item: ActivityItem): Subject {
  return item.data.subject;
}

function activityTimestamp(item: ActivityItem): number {
  return item.data.createdAt;
}

function ActivityCard({
  item,
  index,
}: {
  item: ActivityItem;
  index: number;
}) {
  const to = activityRoute(item);
  const title = activityTitle(item);
  const label = activityLabel(item);
  const subject = activitySubject(item);
  const ts = activityTimestamp(item);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: 0.35 + index * 0.07 }}
    >
      <Link
        to={to}
        data-ocid={`home.recent.item.${index + 1}`}
        className="block"
      >
        <Card className="transition-smooth hover:border-primary/30 hover:-translate-y-0.5 active:scale-[0.98]">
          <CardContent className="p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center gap-2">
                  <SubjectBadge subject={subject} />
                  <Badge
                    variant="outline"
                    className="h-4 px-1.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground"
                  >
                    {label}
                  </Badge>
                  <span className="ml-auto shrink-0 text-[10px] text-muted-foreground">
                    {formatTimeAgo(ts)}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                  {title}
                </p>
              </div>
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      data-ocid="home.empty_state"
      className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
        <Brain className="h-7 w-7 text-primary" strokeWidth={1.5} />
      </div>
      <p className="font-display text-base font-semibold text-foreground">
        Ready to study smarter?
      </p>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Solve your first problem, generate a diagram, or create study materials
        with AI assistance.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link to="/solver">
          <Button
            size="sm"
            className="w-full sm:w-auto"
            data-ocid="home.get_started_button"
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            Solve a Problem
          </Button>
        </Link>
        <Link to="/materials">
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
            data-ocid="home.create_materials_button"
          >
            Create Study Guide
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

// ─── Quick Actions ───────────────────────────────────────────────────────────

const quickActions = [
  {
    to: "/solver",
    icon: FlaskConical,
    label: "Solve",
    description: "Step-by-step AI",
    ocid: "home.solve_button",
    accent: "text-primary bg-primary/10",
    hoverBorder: "hover:border-primary/30",
  },
  {
    to: "/diagrams",
    icon: GitFork,
    label: "Diagram",
    description: "Visual maps",
    ocid: "home.diagram_button",
    accent: "text-accent bg-accent/10",
    hoverBorder: "hover:border-accent/30",
  },
  {
    to: "/materials",
    icon: BookOpen,
    label: "Materials",
    description: "Flashcards",
    ocid: "home.materials_button",
    accent: "text-chart-3 bg-chart-3/10",
    hoverBorder: "hover:border-chart-3/30",
  },
] as const;

// ─── Featured Problem Card ───────────────────────────────────────────────────

function FeaturedProblem({ problem }: { problem: Problem }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
    >
      <Link to="/solver" data-ocid="home.featured_problem_card">
        <Card className="overflow-hidden border-primary/20 bg-card transition-smooth hover:border-primary/40 hover:-translate-y-0.5 active:scale-[0.98]">
          <div className="flex">
            {/* Left accent stripe */}
            <div className="w-1 shrink-0 bg-gradient-to-b from-primary to-accent" />
            <CardContent className="flex-1 p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <SubjectBadge subject={problem.subject} />
                <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  {SUBJECT_LABELS[problem.subject]} · Recent
                </span>
              </div>
              <p className="line-clamp-3 text-sm font-medium leading-relaxed text-foreground">
                {problem.problemText}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button
                  size="sm"
                  className="h-8 flex-1 text-xs"
                  data-ocid="home.view_solution_button"
                >
                  View Solution
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export function HomePage() {
  const { isAuthenticated, login, principalText } = useAuth();
  const { data: problems, isLoading: loadingProblems } = useProblems();
  const { data: diagrams, isLoading: loadingDiagrams } = useDiagrams();
  const { data: materials, isLoading: loadingMaterials } = useMaterials();

  const isLoading = loadingProblems || loadingDiagrams || loadingMaterials;

  // Build merged recent activity (last 3 across all types)
  const allActivity: ActivityItem[] = [
    ...(problems
      ?.slice(0, 3)
      .map((d) => ({ type: "problem" as const, data: d })) ?? []),
    ...(diagrams
      ?.slice(0, 3)
      .map((d) => ({ type: "diagram" as const, data: d })) ?? []),
    ...(materials
      ?.slice(0, 3)
      .map((d) => ({ type: "material" as const, data: d })) ?? []),
  ]
    .sort((a, b) => activityTimestamp(b) - activityTimestamp(a))
    .slice(0, 5);

  const featuredProblem = problems?.[0];
  const hasActivity = allActivity.length > 0;

  const displayName = principalText ? `${getInitials(principalText)}…` : null;

  return (
    <Layout>
      <div className="space-y-5 pb-2" data-ocid="home.page">
        {/* ── Greeting ── */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          data-ocid="home.hero_section"
        >
          <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground">
            {isAuthenticated && displayName
              ? `Hello, ${displayName}`
              : "Hello, Scholar!"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isAuthenticated
              ? "Your AI-powered STEM assistant is ready."
              : "AI-powered tools for Math, Physics, Chemistry & Biology."}
          </p>
        </motion.section>

        {/* ── Login CTA ── */}
        {!isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Card className="border-primary/25 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                    <Zap className="h-4 w-4 text-primary" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      Sign in to save your work
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Problems, diagrams, and study guides sync across all your
                      sessions.
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="mt-3 w-full"
                  data-ocid="home.login_button"
                  onClick={login}
                >
                  Sign in with Internet Identity
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ── Quick Actions ── */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}
          data-ocid="home.quick_actions_section"
        >
          <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Quick Actions
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {quickActions.map(
              ({
                to,
                icon: Icon,
                label,
                description,
                ocid,
                accent,
                hoverBorder,
              }) => (
                <Link key={to} to={to} data-ocid={ocid}>
                  <Card
                    className={`h-full transition-smooth ${hoverBorder} hover:-translate-y-0.5 active:scale-95`}
                  >
                    <CardContent className="flex flex-col items-center gap-2 p-3 text-center">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold leading-tight text-foreground">
                          {label}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                          {description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ),
            )}
          </div>
        </motion.section>

        {/* ── Stats Row ── */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <StatsRow
            problems={problems}
            diagrams={diagrams}
            materials={materials}
            loading={isLoading}
          />
        </motion.section>

        {/* ── Featured Recent Problem ── */}
        {featuredProblem && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            data-ocid="home.featured_section"
          >
            <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Continue Studying
            </h2>
            <FeaturedProblem problem={featuredProblem} />
          </motion.section>
        )}

        {/* ── Recent Activity ── */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.28 }}
          data-ocid="home.recent_section"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Recent Activity
            </h2>
            {hasActivity && (
              <Link
                to="/solver"
                className="text-[11px] font-medium text-primary hover:underline"
                data-ocid="home.view_all_link"
              >
                View all
              </Link>
            )}
          </div>

          {isLoading && (
            <div className="space-y-2.5" data-ocid="home.loading_state">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-3.5">
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-5 w-14 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-3.5 w-full" />
                        <Skeleton className="h-3.5 w-2/3" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && hasActivity && (
            <div className="space-y-2.5">
              {allActivity.map((item, i) => (
                <ActivityCard
                  key={`${item.type}-${item.data.id}`}
                  item={item}
                  index={i}
                />
              ))}
            </div>
          )}

          {!isLoading && !hasActivity && <EmptyState />}
        </motion.section>
      </div>
    </Layout>
  );
}
