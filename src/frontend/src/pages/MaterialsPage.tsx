import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  LogIn,
  Send,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorMessage } from "../components/ErrorMessage";
import { Layout } from "../components/Layout";
import { SubjectBadge } from "../components/SubjectBadge";
import { useAuth } from "../hooks/use-auth";
import {
  useCreateMaterial,
  useDeleteMaterial,
  useMaterials,
} from "../hooks/use-backend";
import type { Flashcard, StudyMaterial, Subject } from "../types";
import { SUBJECT_LABELS } from "../types";

const SUBJECTS: Subject[] = ["math", "physics", "chemistry", "biology"];

// ─── Flashcard parsing ─────────────────────────────────────────────────────

function parseFlashcards(raw: Flashcard[]): Flashcard[] {
  if (!raw || raw.length === 0) return [];

  // Check for __raw_json__ sentinel
  if (raw.length === 1 && raw[0].term === "__raw_json__") {
    try {
      const parsed = JSON.parse(raw[0].definition);
      if (Array.isArray(parsed)) return parsed as Flashcard[];
    } catch {
      return [];
    }
  }
  return raw;
}

// ─── Study guide renderer ──────────────────────────────────────────────────

function StudyGuideRenderer({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split("\n");

  return (
    <div className="space-y-2 text-sm">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        const k = `line-${i}-${trimmed.slice(0, 20)}`;

        if (!trimmed) return <div key={k} className="h-1" />;

        // ## heading
        if (trimmed.startsWith("## ")) {
          return (
            <h3
              key={k}
              className="font-display font-bold text-foreground text-sm pt-1 border-b border-border pb-1"
            >
              {trimmed.slice(3)}
            </h3>
          );
        }

        // # heading
        if (trimmed.startsWith("# ")) {
          return (
            <h2
              key={k}
              className="font-display font-bold text-foreground text-base"
            >
              {trimmed.slice(2)}
            </h2>
          );
        }

        // Bullet list
        if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
          return (
            <div key={k} className="flex gap-2">
              <span className="mt-0.5 shrink-0 h-1.5 w-1.5 rounded-full bg-accent mt-2" />
              <p className="text-foreground/80 leading-relaxed flex-1">
                {trimmed.slice(2)}
              </p>
            </div>
          );
        }

        // Numbered list
        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s(.+)/);
          if (match) {
            return (
              <div key={k} className="flex gap-2">
                <span className="shrink-0 text-accent font-semibold text-xs font-mono mt-0.5">
                  {match[1]}.
                </span>
                <p className="text-foreground/80 leading-relaxed flex-1">
                  {match[2]}
                </p>
              </div>
            );
          }
        }

        // Bold **text**
        if (trimmed.startsWith("**") && trimmed.endsWith("**")) {
          return (
            <p key={k} className="font-semibold text-foreground">
              {trimmed.slice(2, -2)}
            </p>
          );
        }

        // Normal paragraph
        return (
          <p key={k} className="text-foreground/80 leading-relaxed">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

// ─── Flip flashcard ────────────────────────────────────────────────────────

function FlipCard({
  card,
  index,
  materialId,
}: {
  card: Flashcard;
  index: number;
  materialId: number;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      data-ocid={`materials.flashcard.${materialId}.${index + 1}`}
      aria-pressed={flipped}
      className="w-full text-left rounded-xl border border-border bg-card p-4 transition-smooth hover:border-accent/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
          {flipped ? "Definition" : "Term"}
        </span>
        <span className="text-[10px] text-muted-foreground shrink-0">
          tap to flip
        </span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={flipped ? "def" : "term"}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className="mt-2 text-sm font-medium text-foreground leading-snug"
        >
          {flipped ? card.definition : card.term}
        </motion.p>
      </AnimatePresence>
    </button>
  );
}

// ─── Generated result panel (post-generation preview) ─────────────────────

function GeneratedPanel({
  material,
  onDismiss,
}: {
  material: StudyMaterial;
  onDismiss: () => void;
}) {
  const cards = parseFlashcards(material.flashcards);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.3 }}
      data-ocid="materials.generated_panel"
    >
      <Card className="border-accent/30 bg-card">
        <CardHeader className="p-4 pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SubjectBadge subject={material.subject} />
              <span className="text-xs text-muted-foreground">
                Just generated
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground"
              onClick={onDismiss}
              data-ocid="materials.dismiss_button"
            >
              Close
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-3">
          <Tabs defaultValue="guide" data-ocid="materials.result_tabs">
            <TabsList className="w-full h-8 mb-3">
              <TabsTrigger
                value="guide"
                className="flex-1 text-xs"
                data-ocid="materials.tab.guide"
              >
                Study Guide
              </TabsTrigger>
              <TabsTrigger
                value="flashcards"
                className="flex-1 text-xs"
                data-ocid="materials.tab.flashcards"
              >
                Flashcards
                {cards.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1.5 h-4 px-1.5 text-[10px]"
                  >
                    {cards.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="guide" className="mt-0">
              <div className="rounded-lg bg-muted/30 p-3 max-h-72 overflow-y-auto">
                <StudyGuideRenderer text={material.studyGuideText} />
              </div>
            </TabsContent>

            <TabsContent value="flashcards" className="mt-0">
              {cards.length === 0 ? (
                <div
                  data-ocid="materials.flashcards_empty"
                  className="rounded-lg border border-dashed border-border bg-muted/20 p-5 text-center"
                >
                  <p className="text-xs text-muted-foreground">
                    No flashcards were generated for this material.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                  {cards.map((card, i) => (
                    <FlipCard
                      key={`${card.term}-${i}`}
                      card={card}
                      index={i}
                      materialId={material.id}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Saved material card ───────────────────────────────────────────────────

function MaterialCard({
  material,
  index,
  onDelete,
}: {
  material: StudyMaterial;
  index: number;
  onDelete: (id: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"guide" | "flashcards">("guide");
  const cards = parseFlashcards(material.flashcards);

  const dateStr = new Date(
    Number(material.createdAt) / 1_000_000,
  ).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
    >
      <Card
        data-ocid={`materials.item.${index + 1}`}
        className="overflow-hidden"
      >
        <CardHeader className="p-3 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <SubjectBadge subject={material.subject} />
              <span className="text-[10px] text-muted-foreground shrink-0">
                {dateStr}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
              data-ocid={`materials.delete_button.${index + 1}`}
              aria-label="Delete material"
              onClick={() => onDelete(material.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {material.sourceText}
          </p>
        </CardHeader>

        <CardContent className="p-3 pt-0">
          <button
            type="button"
            className="flex w-full items-center justify-between text-xs text-primary font-medium py-1"
            onClick={() => setExpanded((s) => !s)}
            data-ocid={`materials.expand_toggle.${index + 1}`}
            aria-expanded={expanded}
          >
            <span>
              View content
              {cards.length > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1.5 h-4 px-1 text-[10px]"
                >
                  {cards.length} cards
                </Badge>
              )}
            </span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="content"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="pt-2">
                  <Tabs
                    value={activeTab}
                    onValueChange={(v) =>
                      setActiveTab(v as "guide" | "flashcards")
                    }
                  >
                    <TabsList className="w-full h-7 mb-2">
                      <TabsTrigger
                        value="guide"
                        className="flex-1 text-[11px]"
                        data-ocid={`materials.tab_guide.${index + 1}`}
                      >
                        Study Guide
                      </TabsTrigger>
                      <TabsTrigger
                        value="flashcards"
                        className="flex-1 text-[11px]"
                        data-ocid={`materials.tab_flashcards.${index + 1}`}
                      >
                        Flashcards
                        {cards.length > 0 && (
                          <Badge
                            variant="secondary"
                            className="ml-1 h-3.5 px-1 text-[9px]"
                          >
                            {cards.length}
                          </Badge>
                        )}
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="guide" className="mt-0">
                      <div className="rounded-md bg-muted/30 p-3 max-h-56 overflow-y-auto">
                        <StudyGuideRenderer text={material.studyGuideText} />
                      </div>
                    </TabsContent>

                    <TabsContent value="flashcards" className="mt-0">
                      {cards.length === 0 ? (
                        <div className="rounded-md border border-dashed border-border bg-muted/20 p-4 text-center">
                          <p className="text-xs text-muted-foreground">
                            No flashcards available.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                          {cards.map((card, ci) => (
                            <FlipCard
                              key={`${card.term}-${ci}`}
                              card={card}
                              index={ci}
                              materialId={material.id}
                            />
                          ))}
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Loading skeleton ──────────────────────────────────────────────────────

function GeneratingOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="rounded-xl border border-accent/20 bg-accent/5 p-5 text-center"
      data-ocid="materials.loading_state"
    >
      <div className="flex items-center justify-center gap-2 mb-2">
        {(["a", "b", "c"] as const).map((id) => (
          <motion.span
            key={id}
            className="h-2 w-2 rounded-full bg-accent"
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
            transition={{
              duration: 1,
              repeat: Number.POSITIVE_INFINITY,
              delay: id === "a" ? 0 : id === "b" ? 0.2 : 0.4,
            }}
          />
        ))}
      </div>
      <p className="text-sm font-medium text-accent">
        Generating study materials…
      </p>
      <p className="text-xs text-muted-foreground mt-0.5">
        AI is analyzing your content
      </p>
    </motion.div>
  );
}

// ─── Login prompt ──────────────────────────────────────────────────────────

function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-6 text-center"
      data-ocid="materials.login_prompt"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <BookOpen className="h-6 w-6 text-primary" />
      </div>
      <h2 className="font-display font-bold text-foreground text-base mb-1">
        Sign in to generate study materials
      </h2>
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
        Create AI-powered study guides and flashcards from your lecture notes.
      </p>
      <Button
        onClick={onLogin}
        className="gap-2"
        data-ocid="materials.login_button"
      >
        <LogIn className="h-4 w-4" />
        Sign In
      </Button>
    </motion.div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────

export function MaterialsPage() {
  const { isAuthenticated, login } = useAuth();
  const [sourceText, setSourceText] = useState("");
  const [subject, setSubject] = useState<Subject>("biology");
  const [lastGenerated, setLastGenerated] = useState<StudyMaterial | null>(
    null,
  );

  const {
    mutateAsync: createMaterial,
    isPending,
    isError,
  } = useCreateMaterial();
  const { data: materials, isLoading } = useMaterials();
  const { mutateAsync: deleteMaterial } = useDeleteMaterial();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sourceText.trim()) return;
    try {
      const result = await createMaterial({
        sourceText: sourceText.trim(),
        subject,
      });
      setSourceText("");
      setLastGenerated(result);
      toast.success("Study materials created!");
    } catch {
      toast.error("Failed to create materials. Please try again.");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteMaterial(id);
      if (lastGenerated?.id === id) setLastGenerated(null);
      toast.success("Material deleted.");
    } catch {
      toast.error("Failed to delete.");
    }
  }

  return (
    <Layout title="Study Materials">
      <div className="space-y-5" data-ocid="materials.page">
        {/* Login gate */}
        {!isAuthenticated ? (
          <LoginPrompt onLogin={login} />
        ) : (
          <>
            {/* Generator form */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <Card data-ocid="materials.form_card">
                <CardContent className="p-4">
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="materials-subject"
                        className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        Subject
                      </label>
                      <Select
                        value={subject}
                        onValueChange={(v) => setSubject(v as Subject)}
                      >
                        <SelectTrigger
                          id="materials-subject"
                          data-ocid="materials.subject_select"
                          className="h-9"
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

                    <div className="space-y-1.5">
                      <label
                        htmlFor="materials-input"
                        className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        Source Text
                      </label>
                      <Textarea
                        id="materials-input"
                        data-ocid="materials.input"
                        placeholder="Paste your lecture notes, textbook excerpt, or topic description here…"
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        rows={6}
                        className="resize-none text-sm"
                      />
                    </div>

                    {isError && !isPending && (
                      <ErrorMessage message="Failed to generate study materials. Please try again." />
                    )}

                    <Button
                      type="submit"
                      className="w-full gap-2"
                      disabled={!sourceText.trim() || isPending}
                      data-ocid="materials.submit_button"
                    >
                      <Send className="h-4 w-4" />
                      Generate Study Materials
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>

            {/* Generation loading / result */}
            <AnimatePresence mode="wait">
              {isPending ? (
                <GeneratingOverlay key="loading" />
              ) : lastGenerated ? (
                <GeneratedPanel
                  key="result"
                  material={lastGenerated}
                  onDismiss={() => setLastGenerated(null)}
                />
              ) : null}
            </AnimatePresence>

            {/* Saved materials list */}
            <section data-ocid="materials.list">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Saved Materials
              </h2>

              {isLoading ? (
                <div className="space-y-3" data-ocid="materials.loading_state">
                  {(["sk1", "sk2", "sk3"] as const).map((id) => (
                    <Skeleton key={id} className="h-28 w-full rounded-xl" />
                  ))}
                </div>
              ) : materials && materials.length > 0 ? (
                <div className="space-y-3">
                  {materials.map((m, i) => (
                    <MaterialCard
                      key={m.id}
                      material={m}
                      index={i}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              ) : (
                <div
                  data-ocid="materials.empty_state"
                  className="rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center"
                >
                  <BookOpen className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No saved materials yet
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    Paste notes above to generate flashcards and study guides
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
