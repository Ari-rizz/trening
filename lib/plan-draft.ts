import { Exercise } from './supabase';

export interface PlanDraftExercise {
  exercise_id: string;
  exercise: Exercise;
  order_index: number;
  target_sets: number;
  target_reps: number;
  target_weight_kg: number;
  warmup_sets: number;
  is_unilateral: boolean;
  notes: string;
  superset_group: number | null;
}

interface PlanDraft {
  name: string;
  description: string;
  exercises: PlanDraftExercise[];
}

const DRAFT_KEY = 'irongrid_plan_draft';

export function savePlanDraft(name: string, description: string, exercises: PlanDraftExercise[]): void {
  try {
    const draft: PlanDraft = { name, description, exercises };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage full or unavailable — draft persistence is best-effort
  }
}

export function loadPlanDraft(): PlanDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlanDraft;
    if (!parsed || !Array.isArray(parsed.exercises)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPlanDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
