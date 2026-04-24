import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Download,
  ExternalLink,
  GitFork,
  ImageOff,
  LogIn,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorMessage } from "../components/ErrorMessage";
import { Layout } from "../components/Layout";
import { SubjectBadge } from "../components/SubjectBadge";
import { useAuth } from "../hooks/use-auth";
import {
  useDeleteDiagram,
  useDiagrams,
  useGenerateDiagram,
} from "../hooks/use-backend";
import type { Diagram, GradeLevel, Subject } from "../types";
import { GRADE_LABELS, SUBJECT_LABELS } from "../types";

// ─── Constants ──────────────────────────────────────────────────────────────

const SUBJECTS: Subject[] = ["physics", "chemistry", "biology", "math"];

const GRADE_LEVELS: GradeLevel[] = [
  "elementary",
  "middleSchool",
  "highSchool",
  "college",
  "graduate",
];

const GRADE_SHORT: Record<GradeLevel, string> = {
  elementary: "K–5",
  middleSchool: "6–8",
  highSchool: "9–12",
  college: "College",
  graduate: "Graduate",
};

function isRealUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function formatDate(ts: number): string {
  const d = new Date(ts > 1e13 ? ts / 1_000_000 : ts);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ─── Detail Modal ────────────────────────────────────────────────────────────

function DiagramDetail({
  diagram,
  onClose,
  onDelete,
}: {
  diagram: Diagram;
  onClose: () => void;
  onDelete: (id: number) => void;
}) {
  const hasImage = isRealUrl(diagram.imageUrl);

  function handleDownload() {
    if (hasImage) {
      window.open(diagram.imageUrl, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <motion.div
      data-ocid="diagrams.dialog"
      className="fixed inset-0 z-50 flex flex-col bg-background"
      initial={{ opacity: 0, y: "100%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: "100%" }}
      transition={{ type: "spring", damping: 28, stiffness: 280 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <SubjectBadge subject={diagram.subject} />
          <span className="text-xs text-muted-foreground truncate">
            {GRADE_SHORT[diagram.gradeLevel]} · {formatDate(diagram.createdAt)}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          aria-label="Close"
          data-ocid="diagrams.close_button"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <p className="text-sm font-medium text-foreground leading-relaxed">
          {diagram.description}
        </p>

        {hasImage ? (
          <div className="overflow-hidden rounded-lg border border-border bg-muted/20">
            <img
              src={diagram.imageUrl}
              alt={diagram.description}
              className="w-full object-contain"
            />
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="mb-2 flex items-center gap-1.5">
              <Badge variant="secondary" className="text-xs font-mono">
                AI Description
              </Badge>
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono text-xs text-foreground/90 leading-relaxed">
              {diagram.imageUrl || "No description available."}
            </pre>
          </div>
        )}
      </div>

      {/* Actions */}
      <div
        className="shrink-0 border-t border-border bg-card px-4 py-3 flex gap-2"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        {hasImage && (
          <Button
            variant="outline"
            className="flex-1 gap-2 text-sm"
            data-ocid="diagrams.download_button"
            onClick={handleDownload}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open / Download
          </Button>
        )}
        <Button
          variant="destructive"
          className="flex-1 gap-2 text-sm"
          data-ocid="diagrams.confirm_button"
          onClick={() => {
            onDelete(diagram.id);
            onClose();
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Gallery Card ─────────────────────────────────────────────────────────────

function DiagramCard({
  diagram,
  index,
  onSelect,
  onDelete,
}: {
  diagram: Diagram;
  index: number;
  onSelect: (d: Diagram) => void;
  onDelete: (id: number) => void;
}) {
  const hasImage = isRealUrl(diagram.imageUrl);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
    >
      <Card
        data-ocid={`diagrams.item.${index + 1}`}
        className="overflow-hidden cursor-pointer transition-smooth hover:border-primary/30 active:scale-[0.98]"
        onClick={() => onSelect(diagram)}
      >
        <CardContent className="p-0">
          {/* Thumbnail */}
          {hasImage ? (
            <div className="h-32 overflow-hidden bg-muted/30">
              <img
                src={diagram.imageUrl}
                alt={diagram.description}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-24 items-center justify-center bg-muted/20 border-b border-border">
              <div className="text-center">
                <ImageOff className="mx-auto mb-1 h-5 w-5 text-muted-foreground/40" />
                <span className="text-[10px] text-muted-foreground/60 font-mono uppercase tracking-wide">
                  Text description
                </span>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="px-3 py-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <SubjectBadge subject={diagram.subject} />
                  <span className="text-[10px] text-muted-foreground">
                    {GRADE_SHORT[diagram.gradeLevel]}
                  </span>
                </div>
                <p className="text-xs font-medium text-foreground line-clamp-2 leading-relaxed">
                  {diagram.description}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground/70">
                  {formatDate(diagram.createdAt)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                data-ocid={`diagrams.delete_button.${index + 1}`}
                aria-label="Delete diagram"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(diagram.id);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Generation Loading Card ─────────────────────────────────────────────────

function GeneratingCard() {
  return (
    <Card data-ocid="diagrams.loading_state" className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex h-24 items-center justify-center bg-primary/5 border-b border-border">
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            >
              <GitFork className="h-5 w-5 text-primary" />
            </motion.div>
            <span className="text-xs text-primary font-medium font-display">
              Generating…
            </span>
          </div>
        </div>
        <div className="px-3 py-2.5 space-y-2">
          <Skeleton className="h-3 w-16 rounded" />
          <Skeleton className="h-3 w-full rounded" />
          <Skeleton className="h-3 w-3/4 rounded" />
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Login Prompt ─────────────────────────────────────────────────────────────

function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <motion.div
      data-ocid="diagrams.login_prompt"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col items-center justify-center py-16 text-center gap-5"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
        <GitFork className="h-7 w-7 text-primary" strokeWidth={1.5} />
      </div>
      <div>
        <h2 className="font-display font-bold text-lg text-foreground mb-1">
          Diagram Generator
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
          Sign in to generate AI-powered diagrams for physics, chemistry,
          biology, and math.
        </p>
      </div>
      <Button
        className="gap-2 px-6"
        data-ocid="diagrams.login_button"
        onClick={onLogin}
      >
        <LogIn className="h-4 w-4" />
        Sign In to Continue
      </Button>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function DiagramsPage() {
  const { isAuthenticated, isInitializing, login } = useAuth();
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState<Subject>("physics");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("highSchool");
  const [selectedDiagram, setSelectedDiagram] = useState<Diagram | null>(null);

  const {
    mutateAsync: generateDiagram,
    isPending,
    isError,
    reset: resetMutation,
  } = useGenerateDiagram();
  const { data: diagrams, isLoading } = useDiagrams();
  const { mutateAsync: deleteDiagram } = useDeleteDiagram();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;
    resetMutation();
    try {
      await generateDiagram({
        description: description.trim(),
        subject,
        gradeLevel,
      });
      setDescription("");
      toast.success("Diagram generated successfully!");
    } catch {
      toast.error("Failed to generate diagram. Please try again.");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteDiagram(id);
      toast.success("Diagram deleted.");
    } catch {
      toast.error("Failed to delete diagram.");
    }
  }

  if (isInitializing) {
    return (
      <Layout title="Diagrams">
        <div className="space-y-3 mt-2">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    return (
      <Layout title="Diagrams">
        <LoginPrompt onLogin={login} />
      </Layout>
    );
  }

  return (
    <Layout title="Diagrams">
      <div className="space-y-5" data-ocid="diagrams.page">
        {/* Generator Form */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card data-ocid="diagrams.form_card" className="border-border">
            <CardContent className="p-4">
              <h2 className="font-display font-bold text-sm text-foreground mb-3 flex items-center gap-2">
                <Download className="h-3.5 w-3.5 text-primary" />
                Generate Diagram
              </h2>
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Subject + Grade */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label
                      htmlFor="diagrams-subject"
                      className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      Subject
                    </label>
                    <Select
                      value={subject}
                      onValueChange={(v) => setSubject(v as Subject)}
                    >
                      <SelectTrigger
                        id="diagrams-subject"
                        data-ocid="diagrams.subject_select"
                        className="h-9 text-sm"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SUBJECTS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {SUBJECT_LABELS[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="diagrams-grade"
                      className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      Grade Level
                    </label>
                    <Select
                      value={gradeLevel}
                      onValueChange={(v) => setGradeLevel(v as GradeLevel)}
                    >
                      <SelectTrigger
                        id="diagrams-grade"
                        data-ocid="diagrams.grade_select"
                        className="h-9 text-sm"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_LEVELS.map((g) => (
                          <SelectItem key={g} value={g}>
                            {GRADE_LABELS[g]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label
                    htmlFor="diagrams-input"
                    className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    Description
                  </label>
                  <Textarea
                    id="diagrams-input"
                    data-ocid="diagrams.input"
                    placeholder="e.g. Free body diagram of a block on a frictionless slope"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className={cn(
                      "resize-none text-sm transition-colors",
                      isError &&
                        "border-destructive focus-visible:ring-destructive/30",
                    )}
                  />
                </div>

                {/* Error */}
                {isError && (
                  <ErrorMessage message="Generation failed. Check your connection and try again." />
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  className="w-full gap-2 font-display font-semibold"
                  disabled={!description.trim() || isPending}
                  data-ocid="diagrams.submit_button"
                >
                  {isPending ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Number.POSITIVE_INFINITY,
                          ease: "linear",
                        }}
                      >
                        <GitFork className="h-4 w-4" />
                      </motion.div>
                      Generating…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Generate Diagram
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Gallery */}
        <section data-ocid="diagrams.list">
          <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Your Diagrams
            {diagrams && diagrams.length > 0 && (
              <span className="ml-1.5 text-primary">({diagrams.length})</span>
            )}
          </h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-44 w-full rounded-lg" />
              ))}
            </div>
          ) : isPending ? (
            <div className="space-y-3">
              <GeneratingCard />
              {diagrams?.map((d, i) => (
                <DiagramCard
                  key={d.id}
                  diagram={d}
                  index={i}
                  onSelect={setSelectedDiagram}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : diagrams && diagrams.length > 0 ? (
            <div className="space-y-3">
              {diagrams.map((d, i) => (
                <DiagramCard
                  key={d.id}
                  diagram={d}
                  index={i}
                  onSelect={setSelectedDiagram}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <motion.div
              data-ocid="diagrams.empty_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="rounded-xl border border-dashed border-border bg-muted/20 py-10 text-center"
            >
              <GitFork
                className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40"
                strokeWidth={1.5}
              />
              <p className="text-sm font-medium text-muted-foreground">
                No diagrams yet
              </p>
              <p className="text-xs text-muted-foreground/70 mt-0.5">
                Describe a diagram above and tap Generate
              </p>
            </motion.div>
          )}
        </section>
      </div>

      {/* Detail overlay */}
      <AnimatePresence>
        {selectedDiagram && (
          <DiagramDetail
            diagram={selectedDiagram}
            onClose={() => setSelectedDiagram(null)}
            onDelete={handleDelete}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}
