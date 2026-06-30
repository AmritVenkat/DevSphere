import { zodResolver } from "@hookform/resolvers/zod";
import { Award, FolderGit2, Github, IdCard, Medal, Trophy } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { fetchLeetCodeStats } from "../lib/leetcode";
import { useAdvisorName, useStudentBundle } from "../lib/hooks";
import { supabase } from "../lib/supabaseClient";
import { isWinningResult, relativeTime, uploadPublicFile } from "../lib/utils";
import { Alert, Button, Card, Dialog, EmptyState, Field, Input, MetricCard, Skeleton } from "../components/ui";

const profileSchema = z.object({
  full_name: z.string().min(2),
  github: z.string().url().optional().or(z.literal("")),
  linkedin: z.string().url().optional().or(z.literal("")),
  leetcode_username: z.string().optional(),
  portfolio: z.string().url().optional().or(z.literal("")),
});

export default function StudentDashboard() {
  const { profile, refreshProfile } = useAuth();
  const queryClient = useQueryClient();
  const bundle = useStudentBundle(profile?.id);
  const advisor = useAdvisorName(profile?.advisor_id);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [message, setMessage] = useState("");
  const form = useForm<z.infer<typeof profileSchema>>({ resolver: zodResolver(profileSchema), values: {
    full_name: profile?.full_name || "",
    github: profile?.github || "",
    linkedin: profile?.linkedin || "",
    leetcode_username: profile?.leetcode_username || "",
    portfolio: profile?.portfolio || "",
  }});
  const leetcode = useQuery({
    queryKey: ["leetcode", profile?.leetcode_username],
    enabled: Boolean(profile?.leetcode_username),
    queryFn: () => fetchLeetCodeStats(profile!.leetcode_username!),
  });

  if (bundle.isLoading) return <Skeleton className="h-96" />;
  if (bundle.error) return <Alert tone="error">Could not load dashboard data.</Alert>;

  const data = bundle.data!;
  const activity = [
    ...data.hackathons.map((row) => ({ type: "Hackathon", title: row.name, at: row.created_at, icon: Trophy })),
    ...data.projects.map((row) => ({ type: "Project", title: row.name, at: row.created_at, icon: FolderGit2 })),
    ...data.certificates.map((row) => ({ type: "Certificate", title: row.name, at: row.created_at, icon: IdCard })),
    ...data.achievements.map((row) => ({ type: "Achievement", title: row.title, at: row.created_at, icon: Medal })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);

  async function saveProfile(values: z.infer<typeof profileSchema>) {
    setMessage("");
    try {
      const file = (document.getElementById("avatar-file") as HTMLInputElement | null)?.files?.[0];
      const photo_url = file && profile ? await uploadPublicFile("avatars", profile.id, file) : profile?.photo_url;
      const { error } = await supabase.from("profiles").update({ ...values, photo_url }).eq("id", profile!.id);
      if (error) throw error;
      await refreshProfile();
      queryClient.invalidateQueries();
      setDialogOpen(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Profile update failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.4fr]">
        <Card>
          <div className="flex items-center gap-4">
            {profile?.photo_url ? <img src={profile.photo_url} className="h-20 w-20 rounded-full border border-line object-cover" alt="" /> : <div className="grid h-20 w-20 place-items-center rounded-full border border-line bg-blue-50 font-display text-3xl text-ink">{profile?.full_name?.[0] || "D"}</div>}
            <div>
              <h2 className="font-display text-2xl font-bold">{profile?.full_name}</h2>
              <p className="text-mist">{profile?.department} | Year {profile?.year} | Section {profile?.section}</p>
              <p className="mt-1 text-sm text-mist">Advisor: {advisor.data?.full_name || "Not assigned"}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {profile?.github ? <a href={profile.github} target="_blank" rel="noreferrer"><Button variant="secondary"><Github size={16} /> GitHub</Button></a> : null}
            <Button onClick={() => setDialogOpen(true)}>Edit profile</Button>
          </div>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Projects" value={data.projects.length} />
          <MetricCard label="Hackathons" value={data.hackathons.length} />
          <MetricCard label="Wins" value={data.hackathons.filter((row) => isWinningResult(row.result)).length} />
          <MetricCard label="Certificates" value={data.certificates.length} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h3 className="font-display text-xl font-bold">LeetCode</h3>
          {!profile?.leetcode_username ? <EmptyState title="Add your LeetCode username to show live stats." /> : leetcode.isLoading ? <Skeleton className="mt-4 h-28" /> : leetcode.error ? <Alert tone="error">Couldn't find that LeetCode username.</Alert> : (
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
              <MetricCard label="Total" value={leetcode.data!.totalSolved} />
              <MetricCard label="Easy" value={leetcode.data!.easySolved} />
              <MetricCard label="Medium" value={leetcode.data!.mediumSolved} />
              <MetricCard label="Hard" value={leetcode.data!.hardSolved} />
              <MetricCard label="Contest" value={leetcode.data!.contestRating || "-"} />
            </div>
          )}
        </Card>
        <Card>
          <h3 className="font-display text-xl font-bold">Recent activity</h3>
          <div className="mt-4 space-y-3">
            {activity.length ? activity.map((item) => <div className="flex items-center gap-3 rounded-card border border-line bg-blue-50/60 p-3" key={`${item.type}-${item.at}`}><item.icon className="text-signal" size={18} /><div><p className="font-semibold">{item.title}</p><p className="text-xs text-mist">{item.type} | {relativeTime(item.at)}</p></div></div>) : <EmptyState title="No activity yet — add your first project or hackathon." />}
          </div>
        </Card>
      </div>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Edit profile">
        <form onSubmit={form.handleSubmit(saveProfile)} className="space-y-4">
          {message ? <Alert tone="error">{message}</Alert> : null}
          <Field label="Name" error={form.formState.errors.full_name?.message}><Input {...form.register("full_name")} /></Field>
          <Field label="GitHub" error={form.formState.errors.github?.message}><Input {...form.register("github")} /></Field>
          <Field label="LinkedIn" error={form.formState.errors.linkedin?.message}><Input {...form.register("linkedin")} /></Field>
          <Field label="LeetCode username"><Input {...form.register("leetcode_username")} /></Field>
          <Field label="Portfolio" error={form.formState.errors.portfolio?.message}><Input {...form.register("portfolio")} /></Field>
          <Field label="Avatar"><Input id="avatar-file" type="file" accept="image/*" /></Field>
          <Button disabled={form.formState.isSubmitting}>Save profile</Button>
        </form>
      </Dialog>
    </div>
  );
}
