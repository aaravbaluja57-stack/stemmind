import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Check,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  LayoutGrid,
  LogIn,
  LogOut,
  Pencil,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useState } from "react";
import { createActor } from "../backend";
import type { UserProfilePublic } from "../backend";
import { Layout } from "../components/Layout";
import { SubjectBadge } from "../components/SubjectBadge";
import { useAuth } from "../hooks/use-auth";
import { useDiagrams, useMaterials, useProblems } from "../hooks/use-backend";

// ─── Profile hooks ───────────────────────────────────────────────────────────

function useUserProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfilePublic | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      const result = await (
        actor as unknown as {
          getCallerUserProfile: () => Promise<UserProfilePublic | null>;
        }
      ).getCallerUserProfile();
      return result ?? null;
    },
    enabled: !!actor && !isFetching,
  });
}

function useSaveProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (displayName: string) => {
      if (!actor) throw new Error("Actor not ready");
      await (
        actor as unknown as {
          saveCallerUserProfile: (name: string) => Promise<void>;
        }
      ).saveCallerUserProfile(displayName);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function AvatarBlock({
  displayName,
  isAuthenticated,
  principalText,
  onSave,
  isSaving,
}: {
  displayName: string;
  isAuthenticated: boolean;
  principalText: string | null;
  onSave: (name: string) => void;
  isSaving: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(displayName);

  const handleEdit = () => {
    setDraft(displayName);
    setEditing(true);
  };

  const handleSave = () => {
    if (draft.trim()) {
      onSave(draft.trim());
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setDraft(displayName);
    setEditing(false);
  };

  const initials = displayName ? getInitials(displayName) : "?";

  return (
    <div className="flex flex-col items-center gap-3 py-5">
      {/* Avatar */}
      <div className="relative">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 border-2 border-primary/30 shadow-lg">
          {isAuthenticated ? (
            <span className="font-display text-2xl font-bold text-primary">
              {initials}
            </span>
          ) : (
            <GraduationCap className="h-9 w-9 text-muted-foreground" />
          )}
        </div>
        {isAuthenticated && (
          <span className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full bg-accent border-2 border-background" />
        )}
      </div>

      {/* Display Name */}
      {isAuthenticated && (
        <div className="w-full max-w-[260px]">
          {editing ? (
            <div
              className="flex items-center gap-2"
              data-ocid="profile.name_edit_form"
            >
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") handleCancel();
                }}
                className="h-8 text-center text-sm font-semibold"
                autoFocus
                maxLength={40}
                data-ocid="profile.name_input"
              />
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 shrink-0 text-accent"
                onClick={handleSave}
                disabled={isSaving || !draft.trim()}
                aria-label="Save name"
                data-ocid="profile.name_save_button"
              >
                <Check className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 shrink-0 text-muted-foreground"
                onClick={handleCancel}
                aria-label="Cancel"
                data-ocid="profile.name_cancel_button"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <button
              type="button"
              className="group flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-1 hover:bg-muted/50 transition-smooth"
              onClick={handleEdit}
              aria-label="Edit display name"
              data-ocid="profile.name_edit_button"
            >
              <span className="text-base font-semibold text-foreground">
                {displayName || "Set display name"}
              </span>
              <Pencil className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-smooth" />
            </button>
          )}
        </div>
      )}

      {/* Principal / status line */}
      {isAuthenticated && principalText && (
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" />
          <p className="text-[11px] text-muted-foreground font-mono truncate max-w-[200px]">
            {principalText.slice(0, 14)}…
          </p>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  delay,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay }}
    >
      <Card className="card-elevated">
        <CardContent className="flex flex-col items-center gap-1 p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
            {icon}
          </div>
          <p className="text-2xl font-bold font-display text-foreground leading-none">
            {value.toLocaleString()}
          </p>
          <p className="text-[11px] text-muted-foreground text-center leading-tight">
            {label}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

type ActivityItem = {
  id: number;
  label: string;
  subject: string;
  date: number;
};

function ActivityRow({
  item,
  index,
  sectionId,
}: {
  item: ActivityItem;
  index: number;
  sectionId: string;
}) {
  return (
    <div
      className="flex items-center gap-3 py-2.5 border-b border-border last:border-0"
      data-ocid={`profile.${sectionId}.item.${index + 1}`}
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground truncate leading-snug">
          {item.label}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {new Date(Number(item.date) / 1_000_000).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>
      <SubjectBadge subject={item.subject as import("../types").Subject} />
      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
    </div>
  );
}

function ActivitySection({
  title,
  icon,
  items,
  isLoading,
  sectionId,
}: {
  title: string;
  icon: React.ReactNode;
  items: ActivityItem[];
  isLoading: boolean;
  sectionId: string;
}) {
  return (
    <section data-ocid={`profile.${sectionId}_section`}>
      <div className="flex items-center gap-2 mb-2.5">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10">
          {icon}
        </div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h2>
      </div>
      <Card>
        <CardContent className="px-4 py-1">
          {isLoading ? (
            <div className="space-y-3 py-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full rounded-md" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div
              className="flex flex-col items-center gap-1 py-6 text-center"
              data-ocid={`profile.${sectionId}.empty_state`}
            >
              <p className="text-xs text-muted-foreground">Nothing yet</p>
            </div>
          ) : (
            items.map((item, i) => (
              <ActivityRow
                key={item.id}
                item={item}
                index={i}
                sectionId={sectionId}
              />
            ))
          )}
        </CardContent>
      </Card>
    </section>
  );
}

// ─── Unauthenticated prompt ───────────────────────────────────────────────────

function LoginPrompt({
  onLogin,
  isInitializing,
}: {
  onLogin: () => void;
  isInitializing: boolean;
}) {
  const benefits = [
    {
      icon: <Sparkles className="h-4 w-4 text-primary" />,
      text: "Save all solved problems",
    },
    {
      icon: <LayoutGrid className="h-4 w-4 text-accent" />,
      text: "Keep your diagrams & guides",
    },
    {
      icon: <FlaskConical className="h-4 w-4 text-chart-3" />,
      text: "Track progress across subjects",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center gap-6 py-8"
      data-ocid="profile.login_prompt"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted border-2 border-border">
        <GraduationCap className="h-9 w-9 text-muted-foreground" />
      </div>
      <div className="text-center space-y-1">
        <h2 className="text-lg font-bold font-display text-foreground">
          Sign in to track progress
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Create a free account to save your work across all subjects
        </p>
      </div>

      <Card className="w-full">
        <CardContent className="p-4 space-y-3">
          {benefits.map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted">
                {icon}
              </div>
              <span className="text-sm text-foreground">{text}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button
        className="w-full gap-2 h-12 text-base font-semibold"
        onClick={onLogin}
        disabled={isInitializing}
        data-ocid="profile.login_button"
      >
        <LogIn className="h-5 w-5" />
        {isInitializing ? "Initializing…" : "Sign in with Internet Identity"}
      </Button>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function ProfilePage() {
  const { isAuthenticated, login, logout, principalText, isInitializing } =
    useAuth();
  const { data: profile, isLoading: profileLoading } = useUserProfile();
  const saveProfile = useSaveProfile();
  const { data: problems, isLoading: problemsLoading } = useProblems();
  const { data: diagrams, isLoading: diagramsLoading } = useDiagrams();
  const { data: materials, isLoading: materialsLoading } = useMaterials();

  const displayName = profile?.displayName ?? "";

  const handleSaveName = useCallback(
    (name: string) => saveProfile.mutate(name),
    [saveProfile],
  );

  // Stats from profile backend data
  const stats = [
    {
      label: "Problems Solved",
      value: Number(profile?.totalProblemsSolved ?? 0),
      icon: <Sparkles className="h-4 w-4 text-primary" />,
      delay: 0.1,
    },
    {
      label: "Diagrams Created",
      value: Number(profile?.totalDiagramsCreated ?? 0),
      icon: <LayoutGrid className="h-4 w-4 text-primary" />,
      delay: 0.15,
    },
    {
      label: "Study Guides",
      value: Number(profile?.totalStudyGuidesCreated ?? 0),
      icon: <BookOpen className="h-4 w-4 text-primary" />,
      delay: 0.2,
    },
  ];

  // Recent items (last 5)
  const recentProblems: ActivityItem[] = [...(problems ?? [])]
    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    .slice(0, 5)
    .map((p) => ({
      id: Number(p.id),
      label:
        p.problemText.slice(0, 60) + (p.problemText.length > 60 ? "…" : ""),
      subject: p.subject as string,
      date: Number(p.createdAt),
    }));

  const recentDiagrams: ActivityItem[] = [...(diagrams ?? [])]
    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    .slice(0, 5)
    .map((d) => ({
      id: Number(d.id),
      label:
        d.description.slice(0, 60) + (d.description.length > 60 ? "…" : ""),
      subject: d.subject as string,
      date: Number(d.createdAt),
    }));

  const recentMaterials: ActivityItem[] = [...(materials ?? [])]
    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    .slice(0, 5)
    .map((m) => ({
      id: Number(m.id),
      label: m.sourceText.slice(0, 60) + (m.sourceText.length > 60 ? "…" : ""),
      subject: m.subject as string,
      date: Number(m.createdAt),
    }));

  return (
    <Layout title="Profile">
      <div className="space-y-5 pb-4" data-ocid="profile.page">
        {isAuthenticated ? (
          <>
            {/* Avatar + editable name */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="bg-card rounded-xl border border-border shadow-xs"
              data-ocid="profile.identity_card"
            >
              {profileLoading ? (
                <div className="flex flex-col items-center gap-3 py-6">
                  <Skeleton className="h-20 w-20 rounded-full" />
                  <Skeleton className="h-5 w-32 rounded" />
                </div>
              ) : (
                <AvatarBlock
                  displayName={displayName}
                  isAuthenticated={isAuthenticated}
                  principalText={principalText}
                  onSave={handleSaveName}
                  isSaving={saveProfile.isPending}
                />
              )}
              {/* Logout */}
              <div className="border-t border-border px-4 py-3">
                <Button
                  variant="outline"
                  className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/5"
                  data-ocid="profile.logout_button"
                  onClick={logout}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </motion.div>

            {/* Stats grid */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              data-ocid="profile.stats_section"
            >
              <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Your Stats
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {stats.map((s) => (
                  <StatCard key={s.label} {...s} />
                ))}
              </div>
            </motion.section>

            {/* Activity sections */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.16 }}
              className="space-y-4"
            >
              <ActivitySection
                title="Recent Problems"
                icon={<Sparkles className="h-3.5 w-3.5 text-primary" />}
                items={recentProblems}
                isLoading={problemsLoading}
                sectionId="problems"
              />
              <ActivitySection
                title="Recent Diagrams"
                icon={<LayoutGrid className="h-3.5 w-3.5 text-primary" />}
                items={recentDiagrams}
                isLoading={diagramsLoading}
                sectionId="diagrams"
              />
              <ActivitySection
                title="Recent Materials"
                icon={<BookOpen className="h-3.5 w-3.5 text-primary" />}
                items={recentMaterials}
                isLoading={materialsLoading}
                sectionId="materials"
              />
            </motion.div>
          </>
        ) : (
          <LoginPrompt onLogin={login} isInitializing={isInitializing} />
        )}

        {/* App info */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.24 }}
          data-ocid="profile.about_section"
        >
          <Card className="bg-muted/30">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold text-foreground">
                  About SolveIT
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                An AI-powered STEM study assistant helping students solve
                problems step-by-step, generate visual diagrams, and create
                personalized study materials for Math, Physics, Chemistry, and
                Biology.
              </p>
              <div className="flex items-center justify-between pt-1 border-t border-border">
                <span className="text-xs text-muted-foreground">Version</span>
                <Badge variant="outline" className="text-[10px]">
                  1.0.0
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Platform</span>
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                    typeof window !== "undefined"
                      ? window.location.hostname
                      : "",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline underline-offset-2 transition-smooth"
                  data-ocid="profile.caffeine_link"
                >
                  caffeine.ai
                </a>
              </div>
              <p className="text-center text-[10px] text-muted-foreground pt-1">
                © {new Date().getFullYear()}. Built with love using caffeine.ai
              </p>
            </CardContent>
          </Card>
        </motion.section>
      </div>
    </Layout>
  );
}
