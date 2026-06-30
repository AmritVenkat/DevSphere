import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Briefcase, FileBadge, Medal, ScrollText, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Dialog, EmptyState, Field, Input, Select, StatusPill, Textarea, Skeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useAchievements } from "../lib/hooks";
import { supabase } from "../lib/supabaseClient";
import { formatDate } from "../lib/utils";

const types = ["hackathon_winner", "paper_published", "internship", "open_source", "patent", "competition"] as const;
const icons = { hackathon_winner: Trophy, paper_published: ScrollText, internship: Briefcase, open_source: Users, patent: FileBadge, competition: Medal };
const schema = z.object({ type: z.enum(types), title: z.string().min(2), description: z.string().min(5), proof_url: z.string().url().optional().or(z.literal("")), date: z.string().min(1) });

export default function Achievements() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const query = useAchievements(profile?.id);
  const [open, setOpen] = useState(false);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { type: "hackathon_winner", title: "", description: "", proof_url: "", date: new Date().toISOString().slice(0, 10) } });
  const save = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => { const { error } = await supabase.from("achievements").insert({ ...values, student_id: profile!.id }); if (error) throw error; },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["achievements", profile?.id] }); setOpen(false); form.reset(); },
  });
  if (query.isLoading) return <Skeleton className="h-96" />;
  if (query.error) return <Alert tone="error">Could not load achievements.</Alert>;
  const rows = query.data || [];
  return <div className="space-y-5"><div className="flex items-center justify-between"><div><h2 className="font-display text-3xl font-bold">Achievements</h2><p className="text-mist">A timeline of milestones and proofs.</p></div><Button onClick={() => setOpen(true)}>Add achievement</Button></div><Card>{rows.length ? <div className="space-y-5">{rows.map((row) => { const Icon = row.type ? icons[row.type] : Medal; return <div className="relative border-l border-line pl-5" key={row.id}><div className="absolute -left-3 top-0 grid h-6 w-6 place-items-center rounded-full border border-signal/30 bg-blue-50 text-signal"><Icon size={14} /></div><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-mist">{formatDate(row.date)} | {row.type?.replaceAll("_", " ")}</p><h3 className="font-display text-xl font-bold">{row.title}</h3><p className="mt-2 text-mist">{row.description}</p>{row.proof_url ? <a className="mt-2 inline-block text-sm font-semibold text-signal" href={row.proof_url}>Proof link</a> : null}</div><StatusPill verified={row.verified} /></div></div>; })}</div> : <EmptyState title="No achievements logged yet — add your first milestone." action={<Button onClick={() => setOpen(true)}>Add achievement</Button>} />}</Card><Dialog open={open} onClose={() => setOpen(false)} title="Add achievement"><form className="space-y-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>{save.error ? <Alert tone="error">Could not save achievement.</Alert> : null}<Field label="Type"><Select {...form.register("type")}>{types.map((type) => <option value={type} key={type}>{type.replaceAll("_", " ")}</option>)}</Select></Field><Field label="Title" error={form.formState.errors.title?.message}><Input {...form.register("title")} /></Field><Field label="Description" error={form.formState.errors.description?.message}><Textarea {...form.register("description")} /></Field><Field label="Proof URL" error={form.formState.errors.proof_url?.message}><Input {...form.register("proof_url")} /></Field><Field label="Date" error={form.formState.errors.date?.message}><Input type="date" {...form.register("date")} /></Field><Button disabled={save.isPending}>Save achievement</Button></form></Dialog></div>;
}
