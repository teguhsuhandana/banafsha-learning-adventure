import type { SupabaseClient } from "@supabase/supabase-js";

export type ActiveStudent = {
  id: string;
  parent_id: string;
  full_name: string;
  grade_level: number;
};

/** Resolve the selected child against profiles owned by the signed-in parent. */
export async function resolveActiveStudent(
  client: SupabaseClient,
  requestedId?: string | null,
): Promise<ActiveStudent | null> {
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError || !authData.user) return null;

  const { data, error } = await client
    .from("students")
    .select("id, parent_id, full_name, grade_level")
    .eq("parent_id", authData.user.id)
    .order("created_at", { ascending: true });
  if (error || !data?.length) return null;

  let savedId = "";
  try { savedId = localStorage.getItem("banafsha-active-student-id") || ""; } catch { /* optional */ }
  const selected = data.find((student) => student.id === requestedId)
    || data.find((student) => student.id === savedId)
    || data[0];
  try {
    localStorage.setItem("banafsha-active-student-id", selected.id);
    localStorage.setItem("banafsha-active-student", selected.full_name);
  } catch { /* optional */ }
  return selected as ActiveStudent;
}
