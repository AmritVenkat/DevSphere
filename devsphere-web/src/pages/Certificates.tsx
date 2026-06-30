import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Dialog, EmptyState, Field, Input, StatusPill, Skeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useCertificates } from "../lib/hooks";
import { supabase } from "../lib/supabaseClient";
import { formatDate, uploadPublicFile } from "../lib/utils";

const schema = z.object({ name: z.string().min(2), issuer: z.string().min(2), issued_date: z.string().min(1) });

export default function Certificates() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const query = useCertificates(profile?.id);
  const [open, setOpen] = useState(false);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: "", issuer: "", issued_date: new Date().toISOString().slice(0, 10) } });
  const save = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => {
      const file = (document.getElementById("certificate-file") as HTMLInputElement | null)?.files?.[0];
      if (!file) throw new Error("Choose a certificate file.");
      const file_url = await uploadPublicFile("certificates", profile!.id, file);
      const { error } = await supabase.from("certificates").insert({ ...values, file_url, student_id: profile!.id });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["certificates", profile?.id] }); setOpen(false); form.reset(); },
  });
  if (query.isLoading) return <Skeleton className="h-96" />;
  if (query.error) return <Alert tone="error">Could not load certificates.</Alert>;
  const rows = query.data || [];
  return <div className="space-y-5"><div className="flex items-center justify-between"><div><h2 className="font-display text-3xl font-bold">Certificates</h2><p className="text-mist">Upload certificates and keep them downloadable.</p></div><Button onClick={() => setOpen(true)}>Upload</Button></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{rows.length ? rows.map((row) => { const isImage = row.file_url?.toLowerCase().split("?")[0].match(/\.(png|jpg|jpeg|webp)$/); return <Card key={row.id}><div className="aspect-video overflow-hidden rounded-card border border-line bg-blue-50">{isImage ? <img src={row.file_url || ""} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-mist"><FileText size={42} /></div>}</div><div className="mt-4 flex items-start justify-between gap-3"><div><h3 className="font-display text-lg font-bold">{row.name}</h3><p className="text-sm text-mist">{row.issuer} | {formatDate(row.issued_date)}</p></div><StatusPill verified={row.verified} /></div>{row.file_url ? <a href={row.file_url} target="_blank" rel="noreferrer"><Button className="mt-4 w-full" variant="secondary">Download</Button></a> : null}</Card>; }) : <EmptyState title="No certificates uploaded yet — add your first one." action={<Button onClick={() => setOpen(true)}>Upload</Button>} />}</div><Dialog open={open} onClose={() => setOpen(false)} title="Upload certificate"><form className="space-y-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>{save.error ? <Alert tone="error">{save.error instanceof Error ? save.error.message : "Upload failed."}</Alert> : null}<Field label="Name" error={form.formState.errors.name?.message}><Input {...form.register("name")} /></Field><Field label="Issuer" error={form.formState.errors.issuer?.message}><Input {...form.register("issuer")} /></Field><Field label="Issued date" error={form.formState.errors.issued_date?.message}><Input type="date" {...form.register("issued_date")} /></Field><Field label="File"><Input id="certificate-file" type="file" accept="image/*,.pdf" /></Field><Button disabled={save.isPending}>{save.isPending ? "Uploading..." : "Upload certificate"}</Button></form></Dialog></div>;
}
