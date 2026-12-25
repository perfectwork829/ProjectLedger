/** Work kinds on `task_pool_items.work_kind`. */
export const TASK_WORK_KIND_OPTIONS = [
  { value: 'client', label: 'Client / freelance' },
  { value: 'ai_platform', label: 'AI platform (accepted)' },
] as const;

export type TaskWorkKind = (typeof TASK_WORK_KIND_OPTIONS)[number]['value'];

/**
 * Domain / project roles for accepted AI platform tasks.
 * Combines aitraining.jobs kinds of work with finer roles such as Chemistry, Law, Programming.
 */
export const AI_PROJECT_ROLE_OPTIONS = [
  { value: 'programming', label: 'Programming' },
  { value: 'coding_software', label: 'Coding & Software Evaluation' },
  { value: 'law', label: 'Law' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'finance', label: 'Finance' },
  { value: 'chemistry', label: 'Chemistry' },
  { value: 'physics', label: 'Physics' },
  { value: 'biology', label: 'Biology' },
  { value: 'math', label: 'Math' },
  { value: 'math_stem', label: 'Math & STEM' },
  { value: 'ai_evaluation', label: 'AI Evaluation & Rating (RLHF)' },
  { value: 'data_annotation', label: 'Data Annotation & Labeling' },
  { value: 'writing', label: 'Writing & Content' },
  { value: 'multilingual', label: 'Multilingual & Localization' },
  { value: 'transcription_audio', label: 'Transcription, Audio & Speech' },
  { value: 'agentic_rl', label: 'Agentic Tasks & RL Environments' },
  { value: 'red_teaming', label: 'Red-Teaming & AI Safety' },
  { value: 'robotics', label: 'Robotics & Physical-AI Data' },
  { value: 'research_studies', label: 'Research Studies & Surveys' },
  { value: 'other', label: 'Other' },
] as const;

export type AiProjectRole = (typeof AI_PROJECT_ROLE_OPTIONS)[number]['value'];

export function isAiPlatformWorkKind(kind: string | null | undefined): boolean {
  return kind === 'ai_platform';
}

export function taskWorkKindLabel(kind: string | null | undefined): string {
  return TASK_WORK_KIND_OPTIONS.find((o) => o.value === kind)?.label ?? (kind || 'Client / freelance');
}

export function aiProjectRoleLabel(role: string | null | undefined): string | null {
  if (!role) return null;
  return AI_PROJECT_ROLE_OPTIONS.find((o) => o.value === role)?.label ?? role.replace(/_/g, ' ');
}
