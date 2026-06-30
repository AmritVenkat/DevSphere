import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Dialog, EmptyState, Field, Input, StatusPill, Textarea, Skeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useHackathons } from "../lib/hooks";
import { supabase } from "../lib/supabaseClient";
import { formatDate, uploadPublicFile } from "../lib/utils";

const schema = z.object({
  name: z.string().min(2),
  organizer: z.string().min(2),
  team_name: z.string().optional(),
  result: z.string().optional(),
  date: z.string().min(1),
  github_link: z.string().url().optional().or(z.literal("")),
  demo_link: z.string().url().optional().or(z.literal("")),
});

export default function HackathonLog() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const query = useHackathons(profile?.id);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: "", organizer: "", team_name: "", result: "", date: new Date().toISOString().slice(0, 10), github_link: "", demo_link: "" } });
  const add = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => {
      const file = (document.getElementById("hackathon-cert") as HTMLInputElement | null)?.files?.[0];
      const certificate_url = file ? await uploadPublicFile("certificates", profile!.id, file) : null;
      const { error } = await supabase.from("hackathons").insert({ ...values, student_id: profile!.id, certificate_url });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hackathons", profile?.id] });
      setOpen(false);
      form.reset();
    },
    onError: (err) => setError(err instanceof Error ? err.message : "Could not add hackathon."),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("hackathons").delete().eq("id", id).eq("student_id", profile!.id).eq("verified", false);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["hackathons", profile?.id] }),
  });

  if (query.isLoading) return <Skeleton className="h-96" />;
  if (query.error) return <Alert tone="error">Could not load hackathons.</Alert>;
  const rows = query.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div><h2 className="font-display text-3xl font-bold">Hackathon Log</h2><p className="text-mist">Track participation, proofs, and verification status.</p></div>
        <Button onClick={() => setOpen(true)}>Add hackathon</Button>
      </div>
      <Card>
        {rows.length ? <table className="data-table"><thead><tr><th>Name</th><th>Organizer</th><th>Date</th><th>Status</th><th>Links</th><th /></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td className="font-semibold">{row.name}</td><td>{row.organizer}</td><td>{formatDate(row.date)}</td><td><StatusPill verified={row.verified} /></td><td>{row.github_link ? <a className="text-signal" href={row.github_link}>GitHub</a> : "-"} {row.demo_link ? <a className="ml-3 text-signal" href={row.demo_link}>Demo</a> : null}</td><td>{!row.verified ? <Button variant="ghost" onClick={() => window.confirm("Delete this unverified hackathon?") && remove.mutate(row.id)}><Trash2 size={16} /></Button> : null}</td></tr>)}</tbody></table> : <EmptyState title="No hackathons logged yet — add your first one." action={<Button onClick={() => setOpen(true)}>Add hackathon</Button>} />}
      </Card>
      <Dialog title="Add hackathon" open={open} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => add.mutate(values))}>
          {error ? <Alert tone="error">{error}</Alert> : null}
          <Field label="Name" error={form.formState.errors.name?.message}><Input {...form.register("name")} /></Field>
          <Field label="Organizer" error={form.formState.errors.organizer?.message}><Input {...form.register("organizer")} /></Field>
          <Field label="Team name"><Input {...form.register("team_name")} /></Field>
          <Field label="Result"><Textarea {...form.register("result")} /></Field>
          <Field label="Date" error={form.formState.errors.date?.message}><Input type="date" {...form.register("date")} /></Field>
          <Field label="GitHub link" error={form.formState.errors.github_link?.message}><Input {...form.register("github_link")} /></Field>
          <Field label="Demo link" error={form.formState.errors.demo_link?.message}><Input {...form.register("demo_link")} /></Field>
          <Field label="Certificate"><Input id="hackathon-cert" type="file" accept="image/*,.pdf" /></Field>
          <Button disabled={add.isPending}>{add.isPending ? "Saving..." : "Save"}</Button>
        </form>
      </Dialog>
    </div>
  );
}
