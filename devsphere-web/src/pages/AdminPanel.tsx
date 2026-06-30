import { BarChart, Bar, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useMemo, useState } from "react";
import { Alert, Button, Card, Field, Input, MetricCard, Select, StatusPill, Textarea, Skeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useAdminBundle, useNotificationMutation, useVerifyMutation } from "../lib/hooks";
import { supabase } from "../lib/supabaseClient";
import { Profile, VerificationTable } from "../lib/types";
import { downloadCsv, parseCsv } from "../lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function AdminPanel() {
  const { profile } = useAuth();
  const query = useAdminBundle();
  const notify = useNotificationMutation();
  const verify = useVerifyMutation("admin");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [advisorId, setAdvisorId] = useState("");
  const [notification, setNotification] = useState({ title: "", body: "", target_role: "all" as const });
  const importStudents = useMutation({
    mutationFn: async () => {
      const required = ["id", "email", "full_name", "department", "year", "section"];
      if (!csvRows.length || !required.every((key) => key in csvRows[0])) throw new Error("CSV must include id, email, full_name, department, year, section.");
      const payload = csvRows.map((row) => ({ ...row, year: Number(row.year), role: "student" }));
      const { error } = await supabase.from("profiles").upsert(payload);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-bundle"] }),
  });
  const assignAdvisor = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("profiles").update({ advisor_id: advisorId }).in("id", selectedStudents); if (error) throw error; },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-bundle"] }),
  });

  const analytics = useMemo(() => {
    const data = query.data;
    if (!data) return null;
    const students = data.profiles.filter((row) => row.role === "student");
    const name = (id: string) => students.find((student) => student.id === id)?.full_name || "Unknown";
    const department = (id: string) => students.find((student) => student.id === id)?.department || "Unknown";
    const countBy = (items: string[]) => Object.entries(items.reduce<Record<string, number>>((acc, key) => ({ ...acc, [key]: (acc[key] || 0) + 1 }), {})).map(([label, value]) => ({ label, value }));
    return {
      students,
      advisors: data.profiles.filter((row) => row.role === "advisor"),
      deptStudents: countBy(students.map((row) => row.department || "Unknown")),
      topHackathons: countBy(data.hackathons.map((row) => name(row.student_id))).sort((a, b) => b.value - a.value).slice(0, 10),
      topProjects: countBy(data.projects.map((row) => name(row.student_id))).sort((a, b) => b.value - a.value).slice(0, 10),
      monthly: countBy(data.hackathons.map((row) => (row.date || "").slice(0, 7) || "Unknown")).sort((a, b) => a.label.localeCompare(b.label)),
      deptActivity: countBy([...data.hackathons, ...data.projects, ...data.certificates, ...data.achievements].map((row) => department(row.student_id))),
    };
  }, [query.data]);

  if (query.isLoading) return <Skeleton className="h-96" />;
  if (query.error || !analytics) return <Alert tone="error">Could not load admin data.</Alert>;
  const data = query.data!;
  const pending = [
    ...data.hackathons.map((row) => ({ ...row, table: "hackathons" as VerificationTable })),
    ...data.projects.map((row) => ({ ...row, table: "projects" as VerificationTable })),
    ...data.certificates.map((row) => ({ ...row, table: "certificates" as VerificationTable })),
  ].filter((row) => !row.verified);
  const filteredStudents = analytics.students.filter((student) => !search || `${student.full_name} ${student.email} ${student.department}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div><h2 className="font-display text-3xl font-bold">Admin Panel</h2><p className="text-mist">Platform analytics, imports, assignments, and global verification.</p></div>
      <div className="grid gap-4 md:grid-cols-4"><MetricCard label="Students" value={analytics.students.length} /><MetricCard label="Advisors" value={analytics.advisors.length} /><MetricCard label="Hackathons" value={data.hackathons.length} /><MetricCard label="Pending" value={pending.length} /></div>
      <div className="grid gap-4 xl:grid-cols-2"><Chart title="Students per department" data={analytics.deptStudents} /><Chart title="Top hackathon students" data={analytics.topHackathons} /><Chart title="Top project students" data={analytics.topProjects} /><LinePanel title="Monthly hackathon trend" data={analytics.monthly} /><Chart title="Department activity" data={analytics.deptActivity} /></div>
      <Card><h3 className="font-display text-xl font-bold">Student management</h3><div className="mt-4 flex flex-wrap gap-3"><Input className="max-w-md" placeholder="Search students" value={search} onChange={(event) => setSearch(event.target.value)} /><Button variant="secondary" onClick={() => downloadCsv("students.csv", filteredStudents)}>Export CSV</Button><Input type="file" accept=".csv" onChange={async (event) => { const file = event.target.files?.[0]; if (file) setCsvRows(parseCsv(await file.text())); }} /></div>{csvRows.length ? <div className="mt-4"><Alert>Preview loaded: {csvRows.length} rows.</Alert><Button className="mt-3" onClick={() => importStudents.mutate()}>Import students</Button>{importStudents.error ? <Alert tone="error">{importStudents.error instanceof Error ? importStudents.error.message : "Import failed."}</Alert> : null}</div> : null}<table className="data-table mt-4"><thead><tr><th>Select</th><th>Name</th><th>Email</th><th>Department</th><th>Advisor</th></tr></thead><tbody>{filteredStudents.map((student) => <tr key={student.id}><td><input type="checkbox" checked={selectedStudents.includes(student.id)} onChange={(event) => setSelectedStudents(event.target.checked ? [...selectedStudents, student.id] : selectedStudents.filter((id) => id !== student.id))} /></td><td>{student.full_name}</td><td>{student.email}</td><td>{student.department}</td><td>{analytics.advisors.find((advisor) => advisor.id === student.advisor_id)?.full_name || "-"}</td></tr>)}</tbody></table></Card>
      <Card><h3 className="font-display text-xl font-bold">Advisor assignment</h3><div className="mt-4 flex flex-wrap gap-3"><Select className="max-w-md" value={advisorId} onChange={(event) => setAdvisorId(event.target.value)}><option value="">Choose advisor</option>{analytics.advisors.map((advisor) => <option key={advisor.id} value={advisor.id}>{advisor.full_name}</option>)}</Select><Button disabled={!advisorId || !selectedStudents.length} onClick={() => assignAdvisor.mutate()}>Assign to selected students</Button></div></Card>
      <Card><h3 className="font-display text-xl font-bold">Create hackathon event / notification</h3><div className="mt-4 grid gap-3 md:grid-cols-2"><Field label="Title"><Input value={notification.title} onChange={(event) => setNotification({ ...notification, title: event.target.value })} /></Field><Field label="Target"><Select value={notification.target_role} onChange={(event) => setNotification({ ...notification, target_role: event.target.value as "all" })}><option value="all">All</option><option value="student">Students</option><option value="advisor">Advisors</option><option value="admin">Admins</option></Select></Field><Field label="Body"><Textarea value={notification.body} onChange={(event) => setNotification({ ...notification, body: event.target.value })} /></Field></div><Button className="mt-3" onClick={() => notify.mutate({ ...notification, created_by: profile!.id })}>Send notification</Button></Card>
      <Card><h3 className="font-display text-xl font-bold">Pending verifications</h3><table className="data-table mt-4"><thead><tr><th>Type</th><th>Name</th><th>Status</th><th /></tr></thead><tbody>{pending.map((row) => <tr key={`${row.table}-${row.id}`}><td>{row.table}</td><td>{row.name}</td><td><StatusPill verified={row.verified} /></td><td className="space-x-2"><Button onClick={() => verify.mutate({ table: row.table, id: row.id, verified: true, verifiedBy: profile!.id })}>Verify</Button><Button variant="secondary" onClick={() => verify.mutate({ table: row.table, id: row.id, verified: false, verifiedBy: profile!.id })}>Reject</Button></td></tr>)}</tbody></table></Card>
    </div>
  );
}

function Chart({ title, data }: { title: string; data: { label: string; value: number }[] }) {
  return <Card><h3 className="font-display text-lg font-bold">{title}</h3><div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid stroke="#25313D" /><XAxis dataKey="label" stroke="#A7B4C2" /><YAxis stroke="#A7B4C2" allowDecimals={false} /><Tooltip contentStyle={{ background: "#111A22", border: "1px solid #25313D" }} /><Bar dataKey="value" fill="#35E39B" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>;
}

function LinePanel({ title, data }: { title: string; data: { label: string; value: number }[] }) {
  return <Card><h3 className="font-display text-lg font-bold">{title}</h3><div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid stroke="#25313D" /><XAxis dataKey="label" stroke="#A7B4C2" /><YAxis stroke="#A7B4C2" allowDecimals={false} /><Tooltip contentStyle={{ background: "#111A22", border: "1px solid #25313D" }} /><Line type="monotone" dataKey="value" stroke="#F7B955" strokeWidth={3} /></LineChart></ResponsiveContainer></div></Card>;
}
