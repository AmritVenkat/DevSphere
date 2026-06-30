import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Dialog, EmptyState, Field, Input, Select, StatusPill, Textarea, Skeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useProjects } from "../lib/hooks";
import { supabase } from "../lib/supabaseClient";
import { Project } from "../lib/types";

const schema = z.object({ name: z.string().min(2), description: z.string().min(5), tech_stack: z.string().min(1), github_link: z.string().url().optional().or(z.literal("")), live_demo: z.string().url().optional().or(z.literal("")), status: z.enum(["ongoing", "completed"]) });
type Values = z.infer<typeof schema>;

export default function Projects() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const query = useProjects(profile?.id);
  const [editing, setEditing] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", description: "", tech_stack: "", github_link: "", live_demo: "", status: "ongoing" } });
  const save = useMutation({
    mutationFn: async (values: Values) => {
      const payload = { ...values, tech_stack: values.tech_stack.split(",").map((item) => item.trim()).filter(Boolean) };
      const { error } = editing ? await supabase.from("projects").update(payload).eq("id", editing.id).eq("student_id", profile!.id).eq("verified", false) : await supabase.from("projects").insert({ ...payload, student_id: profile!.id });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["projects", profile?.id] }); setOpen(false); setEditing(null); form.reset(); },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("projects").delete().eq("id", id).eq("student_id", profile!.id).eq("verified", false); if (error) throw error; },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects", profile?.id] }),
  });
  function openForm(project?: Project) {
    setEditing(project || null);
    form.reset(project ? { name: project.name || "", description: project.description || "", tech_stack: (project.tech_stack || []).join(", "), github_link: project.github_link || "", live_demo: project.live_demo || "", status: project.status || "ongoing" } : { name: "", description: "", tech_stack: "", github_link: "", live_demo: "", status: "ongoing" });
    setOpen(true);
  }
  if (query.isLoading) return <Skeleton className="h-96" />;
  if (query.error) return <Alert tone="error">Could not load projects.</Alert>;
  const rows = query.data || [];
  return <div className="space-y-5"><div className="flex items-center justify-between"><div><h2 className="font-display text-3xl font-bold">Projects</h2><p className="text-mist">Showcase technical work and approval status.</p></div><Button onClick={() => openForm()}>Add project</Button></div><div className="grid gap-4 lg:grid-cols-2">{rows.length ? rows.map((row) => <Card key={row.id}><div className="flex items-start justify-between gap-4"><div><h3 className="font-display text-xl font-bold">{row.name}</h3><p className="mt-2 text-sm text-mist">{row.description}</p></div><StatusPill verified={row.verified} /></div><div className="mt-4 flex flex-wrap gap-2">{(row.tech_stack || []).map((tech) => <span className="rounded-full border border-line px-2 py-1 text-xs text-mist" key={tech}>{tech}</span>)}</div><div className="mt-4 flex flex-wrap gap-2">{row.github_link ? <a className="text-sm font-semibold text-signal" href={row.github_link}>GitHub</a> : null}{row.live_demo ? <a className="text-sm font-semibold text-signal" href={row.live_demo}>Live demo</a> : null}</div>{!row.verified ? <div className="mt-4 flex gap-2"><Button variant="secondary" onClick={() => openForm(row)}><Edit size={16} /> Edit</Button><Button variant="danger" onClick={() => window.confirm("Delete this unverified project?") && remove.mutate(row.id)}><Trash2 size={16} /> Delete</Button></div> : null}</Card>) : <EmptyState title="No projects yet — add the first build you are proud of." action={<Button onClick={() => openForm()}>Add project</Button>} />}</div><Dialog title={editing ? "Edit project" : "Add project"} open={open} onClose={() => setOpen(false)}><form className="space-y-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>{save.error ? <Alert tone="error">Could not save project.</Alert> : null}<Field label="Name" error={form.formState.errors.name?.message}><Input {...form.register("name")} /></Field><Field label="Description" error={form.formState.errors.description?.message}><Textarea {...form.register("description")} /></Field><Field label="Tech stack (comma separated)" error={form.formState.errors.tech_stack?.message}><Input {...form.register("tech_stack")} /></Field><Field label="GitHub" error={form.formState.errors.github_link?.message}><Input {...form.register("github_link")} /></Field><Field label="Live demo" error={form.formState.errors.live_demo?.message}><Input {...form.register("live_demo")} /></Field><Field label="Status"><Select {...form.register("status")}><option value="ongoing">Ongoing</option><option value="completed">Completed</option></Select></Field><Button disabled={save.isPending}>{save.isPending ? "Saving..." : "Save project"}</Button></form></Dialog></div>;
}
