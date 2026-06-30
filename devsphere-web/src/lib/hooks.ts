import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "./supabaseClient";
import { Achievement, Certificate, Hackathon, Notification, Profile, Project, VerificationTable } from "./types";

async function checked<T>(query: any) {
  const { data, error } = await query;
  if (error) throw error;
  return data as T;
}

export function useStudentBundle(studentId?: string) {
  return useQuery({
    queryKey: ["student-bundle", studentId],
    enabled: Boolean(studentId),
    queryFn: async () => {
      const [hackathons, projects, certificates, achievements] = await Promise.all([
        checked<Hackathon[]>(supabase.from("hackathons").select("*").eq("student_id", studentId).order("created_at", { ascending: false })),
        checked<Project[]>(supabase.from("projects").select("*").eq("student_id", studentId).order("created_at", { ascending: false })),
        checked<Certificate[]>(supabase.from("certificates").select("*").eq("student_id", studentId).order("created_at", { ascending: false })),
        checked<Achievement[]>(supabase.from("achievements").select("*").eq("student_id", studentId).order("created_at", { ascending: false })),
      ]);
      return { hackathons, projects, certificates, achievements };
    },
  });
}

export function useAdvisorName(advisorId?: string | null) {
  return useQuery({
    queryKey: ["advisor-name", advisorId],
    enabled: Boolean(advisorId),
    queryFn: () => checked<Profile>(supabase.from("profiles").select("*").eq("id", advisorId).single()),
  });
}

export function useHackathons(studentId?: string) {
  return useQuery({
    queryKey: ["hackathons", studentId],
    enabled: Boolean(studentId),
    queryFn: () => checked<Hackathon[]>(supabase.from("hackathons").select("*").eq("student_id", studentId).order("date", { ascending: false })),
  });
}

export function useProjects(studentId?: string) {
  return useQuery({
    queryKey: ["projects", studentId],
    enabled: Boolean(studentId),
    queryFn: () => checked<Project[]>(supabase.from("projects").select("*").eq("student_id", studentId).order("created_at", { ascending: false })),
  });
}

export function useCertificates(studentId?: string) {
  return useQuery({
    queryKey: ["certificates", studentId],
    enabled: Boolean(studentId),
    queryFn: () => checked<Certificate[]>(supabase.from("certificates").select("*").eq("student_id", studentId).order("issued_date", { ascending: false })),
  });
}

export function useAchievements(studentId?: string) {
  return useQuery({
    queryKey: ["achievements", studentId],
    enabled: Boolean(studentId),
    queryFn: () => checked<Achievement[]>(supabase.from("achievements").select("*").eq("student_id", studentId).order("date", { ascending: false })),
  });
}

export function useAdvisorBundle(advisorId?: string) {
  return useQuery({
    queryKey: ["advisor-bundle", advisorId],
    enabled: Boolean(advisorId),
    queryFn: async () => {
      const students = await checked<Profile[]>(supabase.from("profiles").select("*").eq("role", "student").eq("advisor_id", advisorId).order("full_name"));
      const ids = students.map((student) => student.id);
      if (!ids.length) return { students, hackathons: [], projects: [], certificates: [], achievements: [] };
      const [hackathons, projects, certificates, achievements] = await Promise.all([
        checked<Hackathon[]>(supabase.from("hackathons").select("*").in("student_id", ids).order("created_at", { ascending: false })),
        checked<Project[]>(supabase.from("projects").select("*").in("student_id", ids).order("created_at", { ascending: false })),
        checked<Certificate[]>(supabase.from("certificates").select("*").in("student_id", ids).order("created_at", { ascending: false })),
        checked<Achievement[]>(supabase.from("achievements").select("*").in("student_id", ids).order("created_at", { ascending: false })),
      ]);
      return { students, hackathons, projects, certificates, achievements };
    },
  });
}

export function useAdminBundle() {
  return useQuery({
    queryKey: ["admin-bundle"],
    queryFn: async () => {
      const [profiles, hackathons, projects, certificates, achievements] = await Promise.all([
        checked<Profile[]>(supabase.from("profiles").select("*").order("created_at", { ascending: false })),
        checked<Hackathon[]>(supabase.from("hackathons").select("*").order("created_at", { ascending: false })),
        checked<Project[]>(supabase.from("projects").select("*").order("created_at", { ascending: false })),
        checked<Certificate[]>(supabase.from("certificates").select("*").order("created_at", { ascending: false })),
        checked<Achievement[]>(supabase.from("achievements").select("*").order("created_at", { ascending: false })),
      ]);
      return { profiles, hackathons, projects, certificates, achievements };
    },
  });
}

export function useHomePreview() {
  return useQuery({
    queryKey: ["home-preview"],
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10);
      const [hackathons, profiles, verifiedHackathons] = await Promise.all([
        checked<Hackathon[]>(supabase.from("hackathons").select("*").gte("date", today).order("date").limit(3)),
        checked<Profile[]>(supabase.from("profiles").select("*").eq("role", "student").limit(50)),
        checked<Hackathon[]>(supabase.from("hackathons").select("*").eq("verified", true).limit(500)),
      ]);
      return { hackathons, profiles, verifiedHackathons };
    },
  });
}

export function useVerifyMutation(scope: "advisor" | "admin") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ table, id, verifiedBy, verified }: { table: VerificationTable; id: string; verifiedBy: string; verified: boolean }) => {
      const { error } = await supabase.from(table).update({ verified, verified_by: verified ? verifiedBy : null }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [scope === "advisor" ? "advisor-bundle" : "admin-bundle"] }),
  });
}

export function useNotificationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<Notification, "id" | "created_at">) => {
      const { error } = await supabase.from("notifications").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
