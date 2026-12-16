/**
 * Temporary row boundary for Supabase queries until generated Database types
 * are committed. Keep the untyped boundary in one place rather than spreading
 * explicit any through screens and components.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SupabaseRow = Record<string, any> & {
  id?: string; message?: string; skill_id?: string; subject?: string; prompt?: string; name?: string;
  answer?: string; visual?: unknown; audio?: unknown; outcome_id?: string;
};
export type QuestionRow = SupabaseRow & { id: string };
