import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Brain, ChevronDown, ChevronUp, LogIn, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorMessage } from "../components/ErrorMessage";
import { Layout } from "../components/Layout";
import { SubjectBadge } from "../components/SubjectBadge";
import { useAuth } from "../hooks/use-auth";
import {
  useDeleteProblem,
  useProblems,
  useSolveProblem,
} from "../hooks/use-backend";
import type { Problem, SolverStep, Subject } from "../types";
import { SUBJECT_LABELS } from "../types";

// ─── Constants ─────────────────────────────────────────────────────────────

const SUBJECTS: Subject[] = ["math", "physics", "chemistry", "biology"];

const PLACEHOLDERS: Record<Subject, string> = {
  math: "e.g. Integrate ∫(3x² + 5)/(x³ + 5x − 7) dx using partial fractions.",
  physics:
    "e.g. A 2 kg block rests on a frictionless 30° incline. Find its acceleration.",
  chemistry: "e.g. Balance the combustion equation: C₄H₁₀ + O₂ → CO₂ + H₂O",
  biology:
    "e.g. Explain the steps of DNA replication and the role of helicase.",
};

// ─── Step Card ──────────────────────────────────────────────────────────────

function StepCard({ step, index }: { step: SolverStep; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07, duration: 0.28 }}
      className="solver-accent bg-card rounded-r-lg p-3.5"
      data-ocid={`solver.step.${index + 1}`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent">
          {step.stepNumber}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground leading-snug">
            {step.description}
          </p>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
            {step.explanation}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Solution Panel ─────────────────────────────────────────────────────────

function SolutionPanel({ problem }: { problem: Problem }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      className="space-y-4"
      data-ocid="solver.solution_panel"
    >
      <div className="rounded-lg border border-accent/25 bg-accent/10 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
          Solution
        </p>
        <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
          {problem.solutionText}
        </p>
      </div>

      {problem.steps.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Step-by-Step Breakdown
          </p>
          {problem.steps.map((step, i) => (
            <StepCard key={step.stepNumber} step={step} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── History Item ───────────────────────────────────────────────────────────

function HistoryItem({
  problem,
  index,
  onDelete,
  isDeleting,
}: {
  problem: Problem;
  index: number;
  onDelete: (id: number) => void;
  isDeleting: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(Number(problem.createdAt) / 1_000_000);
  const dateStr = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div
      className="overflow-hidden rounded-lg border border-border bg-card"
      data-ocid={`solver.history.item.${index + 1}`}
    >
      {/* Tap row */}
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-start gap-3 p-3 text-left transition-colors duration-150 hover:bg-muted/40"
        data-ocid={`solver.history.toggle.${index + 1}`}
      >
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <SubjectBadge subject={problem.subject} />
            <span className="ml-auto text-[11px] text-muted-foreground">
              {dateStr}
            </span>
          </div>
          <p className="line-clamp-2 text-sm leading-snug text-foreground">
            {problem.problemText}
          </p>
        </div>
        <span className="mt-0.5 shrink-0 text-muted-foreground">
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>

      {/* Expanded */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="expanded"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-border p-3">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {problem.solutionText}
              </p>

              {problem.steps.length > 0 && (
                <div className="space-y-2">
                  {problem.steps.map((step, i) => (
                    <StepCard key={step.stepNumber} step={step} index={i} />
                  ))}
                </div>
              )}

              <div className="flex justify-end pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isDeleting}
                  className="h-8 gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onDelete(problem.id)}
                  data-ocid={`solver.history.delete_button.${index + 1}`}
                >
                  <Trash2 size={13} />
                  Delete
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Login Prompt ───────────────────────────────────────────────────────────

function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center"
      data-ocid="solver.login_prompt"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15">
        <Brain size={28} className="text-primary" />
      </div>
      <div>
        <p className="font-display text-lg font-semibold text-foreground">
          Sign in to solve
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Log in to get AI-powered step-by-step solutions for your STEM
          problems.
        </p>
      </div>
      <Button
        onClick={onLogin}
        className="w-full gap-2"
        data-ocid="solver.login_button"
      >
        <LogIn size={16} />
        Sign in with Internet Identity
      </Button>
    </motion.div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export function SolverPage() {
  const { isAuthenticated, login } = useAuth();
  const [subject, setSubject] = useState<Subject>("math");
  const [problemText, setProblemText] = useState("");
  const [currentSolution, setCurrentSolution] = useState<Problem | null>(null);

  const { data: problems = [], isLoading: historyLoading } = useProblems();
  const solveMutation = useSolveProblem();
  const deleteMutation = useDeleteProblem();

  const isSolving = solveMutation.isPending;
  const solveError = solveMutation.isError;

  async function handleSolve(e: React.FormEvent) {
    e.preventDefault();
    if (!problemText.trim()) return;
    setCurrentSolution(null);
    solveMutation.reset();
    try {
      const result = await solveMutation.mutateAsync({
        problemText: problemText.trim(),
        subject,
      });
      setCurrentSolution(result as Problem);
    } catch {
      toast.error("AI solver failed. Please try again.");
    }
  }

  function handleSubjectChange(s: Subject) {
    setSubject(s);
    setProblemText("");
    setCurrentSolution(null);
    solveMutation.reset();
  }

  async function handleDelete(id: number) {
    try {
      await deleteMutation.mutateAsync(id);
      if (currentSolution?.id === id) setCurrentSolution(null);
      toast.success("Problem deleted.");
    } catch {
      toast.error("Failed to delete.");
    }
  }

  return (
    <Layout title="AI Solver">
      <div className="space-y-5" data-ocid="solver.page">
        {!isAuthenticated ? (
          <LoginPrompt onLogin={login} />
        ) : (
          <>
            {/* Subject pills */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              data-ocid="solver.subject_selector"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Subject
              </p>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSubjectChange(s)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-smooth",
                      subject === s
                        ? "border-accent bg-accent text-accent-foreground shadow-sm"
                        : "border-border bg-card text-muted-foreground hover:border-accent/50 hover:text-foreground",
                    )}
                    data-ocid={`solver.subject.${s}`}
                  >
                    {SUBJECT_LABELS[s]}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Input form */}
            <motion.form
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.06 }}
              onSubmit={handleSolve}
              className="space-y-3"
              data-ocid="solver.form"
            >
              <div>
                <label
                  htmlFor="solver-input"
                  className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground"
                >
                  Your Problem
                </label>
                <Textarea
                  id="solver-input"
                  value={problemText}
                  onChange={(e) => setProblemText(e.target.value)}
                  placeholder={PLACEHOLDERS[subject]}
                  rows={5}
                  className="resize-none border-input bg-card text-sm leading-relaxed focus:border-accent focus:ring-accent/30"
                  data-ocid="solver.problem_input"
                />
              </div>

              {solveError && (
                <ErrorMessage message="AI solver failed. Please check your problem and try again." />
              )}

              <Button
                type="submit"
                className="w-full gap-2 font-semibold"
                size="lg"
                disabled={isSolving || !problemText.trim()}
                data-ocid="solver.solve_button"
              >
                {isSolving ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 0.9,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "linear",
                      }}
                      className="h-4 w-4 rounded-full border-2 border-current border-t-transparent"
                    />
                    Solving…
                  </>
                ) : (
                  <>
                    <Brain size={17} />
                    Solve Step-by-Step
                  </>
                )}
              </Button>
            </motion.form>

            {/* Loading skeleton */}
            {isSolving && (
              <div className="space-y-3" data-ocid="solver.loading_state">
                <Skeleton className="h-28 w-full rounded-lg" />
                <Skeleton className="h-[72px] w-full rounded-lg" />
                <Skeleton className="h-[72px] w-5/6 rounded-lg" />
              </div>
            )}

            {/* Current solution */}
            <AnimatePresence>
              {currentSolution && !isSolving && (
                <SolutionPanel problem={currentSolution} />
              )}
            </AnimatePresence>

            {/* History */}
            <section data-ocid="solver.history_section">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Problem History
              </p>

              {historyLoading ? (
                <div
                  className="space-y-2"
                  data-ocid="solver.history.loading_state"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-[68px] w-full rounded-lg" />
                  ))}
                </div>
              ) : problems.length === 0 ? (
                <div
                  className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-10 text-center"
                  data-ocid="solver.history.empty_state"
                >
                  <Brain size={28} className="text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">
                    No solved problems yet.
                  </p>
                  <p className="text-xs text-muted-foreground/60">
                    Enter your first problem above!
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {problems.map((p, i) => (
                    <HistoryItem
                      key={p.id}
                      problem={p}
                      index={i}
                      onDelete={handleDelete}
                      isDeleting={deleteMutation.isPending}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
