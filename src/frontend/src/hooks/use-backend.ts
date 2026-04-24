import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Diagram, Problem, StudyMaterial } from "../types";

function useBackendActor() {
  return useActor(createActor);
}

// ─── Problems ──────────────────────────────────────────────────────────────

export function useProblems() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Problem[]>({
    queryKey: ["problems"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as { listProblems: () => Promise<Problem[]> }
      ).listProblems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProblem(id: number) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Problem | null>({
    queryKey: ["problem", id],
    queryFn: async () => {
      if (!actor) return null;
      const result = await (
        actor as unknown as {
          getProblem: (id: bigint) => Promise<Problem | null>;
        }
      ).getProblem(BigInt(id));
      return result ?? null;
    },
    enabled: !!actor && !isFetching && id > 0,
  });
}

export function useSolveProblem() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { problemText: string; subject: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          solveProblem: (text: string, subject: string) => Promise<Problem>;
        }
      ).solveProblem(params.problemText, params.subject);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["problems"] }),
  });
}

export function useDeleteProblem() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as { deleteProblem: (id: bigint) => Promise<void> }
      ).deleteProblem(BigInt(id));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["problems"] }),
  });
}

// ─── Diagrams ──────────────────────────────────────────────────────────────

export function useDiagrams() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Diagram[]>({
    queryKey: ["diagrams"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as { listDiagrams: () => Promise<Diagram[]> }
      ).listDiagrams();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGenerateDiagram() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      description: string;
      subject: string;
      gradeLevel: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          generateDiagram: (
            description: string,
            subject: string,
            gradeLevel: string,
          ) => Promise<Diagram>;
        }
      ).generateDiagram(params.description, params.subject, params.gradeLevel);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["diagrams"] }),
  });
}

export function useDeleteDiagram() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as { deleteDiagram: (id: bigint) => Promise<void> }
      ).deleteDiagram(BigInt(id));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["diagrams"] }),
  });
}

// ─── Study Materials ───────────────────────────────────────────────────────

export function useMaterials() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<StudyMaterial[]>({
    queryKey: ["materials"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as { listMaterials: () => Promise<StudyMaterial[]> }
      ).listMaterials();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMaterial() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { sourceText: string; subject: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          createMaterial: (
            text: string,
            subject: string,
          ) => Promise<StudyMaterial>;
        }
      ).createMaterial(params.sourceText, params.subject);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["materials"] }),
  });
}

export function useDeleteMaterial() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as { deleteMaterial: (id: bigint) => Promise<void> }
      ).deleteMaterial(BigInt(id));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["materials"] }),
  });
}
