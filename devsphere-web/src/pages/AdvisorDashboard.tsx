import { useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Alert, Button, Card, Dialog, Field, Input, MetricCard, StatusPill, Textarea, Skeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useAdvisorBundle, useNotificationMutation, useVerifyMutation } from "../lib/hooks";
import { fetchLeetCodeStats } from "../lib/leetcode";
import { Achievement, Certificate, Hackathon, Profile, Project, VerificationTable } from "../lib/types";
import { downloadCsv, formatDate } from "../lib/utils";

export default function AdvisorDashboard() {
  const { profile } = useAuth();
  const query = useAdvisorBundle(profile?.id);
  const verify = useVerifyMutation("advisor");
  const notify = useNotificationMutation();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Profile | null>(null);
  const [leetcode, setLeetcode] = useState("");
  const [announcement, setAnnouncement] = useState({ title: "", body: "" });
  const leetMutation = useMutation({ mutationFn: fetchLeetCodeStats });

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return (query.data?.students || []).filter((student) => !term || `${student.full_name} ${student.department} ${student.year}`.toLowerCase().includes(term));
  }, [query.data?.students, search]);

  if (query.isLoading) return <Skeleton className="h-96" />;
  if (query.error) return <Alert tone="error">Could not load advisor data.</Alert>;
  const data = query.data!;
  const pending = [...data.hackathons, ...data.projects, ...data.certificates].filter((row) => !row.verified);
  const studentName = (id: string) => data.students.find((student) => student.id === id)?.full_name || "Student";

  function studentRows(student: Profile) {
    return {
      hackathons: data.hackathons.filter((row) => row.student_id === student.id),
      projects: data.projects.filter((row) => row.student_id === student.id),
      certificates: data.certificates.filter((row) => row.student_id === student.id),
      achievements: data.achievements.filter((row) => row.student_id === student.id),
    };
  }

  function exportReport(student: Profile) {
    const rows = studentRows(student);
    downloadCsv(`${student.full_name || "student"}_report.csv`, [
      { section: "profile", name: student.full_name, email: student.email, department: student.department, year: student.year, section_label: student.section },
      ...rows.hackathons.map((row) => ({ section: "hackathon", name: row.name, status: row.verified ? "verified" : "pending", date: row.date })),
      ...rows.projects.map((row) => ({ section: "project", name: row.name, status: row.verified ? "verified" : "pending", date: row.created_at })),
      ...rows.certificates.map((row) => ({ section: "certificate", name: row.name, status: row.verified ? "verified" : "pending", date: row.issued_date })),
      ...rows.achievements.map((row) => ({ section: "achievement", name: row.title, status: row.verified ? "verified" : "pending", date: row.date })),
    ]);
  }

  function verificationSection(title: string, table: VerificationTable, rows: Array<Hackathon | Project | Certificate>) {
    return <Card><h3 className="font-display text-xl font-bold">{title}</h3><div className="mt-4 space-y-3">{rows.length ? rows.map((row) => <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-blue-50/60 p-3" key={row.id}><div><p className="font-semibold">{row.name}</p><p className="text-xs text-mist">{studentName(row.student_id)}</p></div><div className="flex gap-2"><Button onClick={() => verify.mutate({ table, id: row.id, verified: true, verifiedBy: profile!.id })}>Verify</Button><Button variant="secondary" onClick={() => verify.mutate({ table, id: row.id, verified: false, verifiedBy: profile!.id })}>Reject</Button></div></div>) : <p className="text-sm text-mist">Nothing pending.</p>}</div></Card>;
  }

  return (
    <div className="space-y-6">
      <div><h2 className="font-display text-3xl font-bold">Advisor Dashboard</h2><p className="text-mist">Assigned student oversight, verification, and reporting.</p></div>
      <div className="grid gap-4 md:grid-cols-4"><MetricCard label="Students" value={data.students.length} /><MetricCard label="Hackathons" value={data.hackathons.length} /><MetricCard label="Projects" value={data.projects.length} /><MetricCard label="Pending" value={pending.length} /></div>
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card><h3 className="font-display text-xl font-bold">Students</h3><Input className="mt-4" placeholder="Search name, department, year" value={search} onChange={(event) => setSearch(event.target.value)} /><div className="mt-4 max-h-96 space-y-2 overflow-auto">{filtered.map((student) => <button className="w-full rounded-card border border-line bg-white p-3 text-left shadow-sm hover:border-signal/50 hover:bg-blue-50" key={student.id} onClick={() => { setSelected(student); setLeetcode(""); if (student.leetcode_username) leetMutation.mutate(student.leetcode_username); }}><p className="font-semibold">{student.full_name}</p><p className="text-sm text-mist">{student.department} | Year {student.year}</p></button>)}</div></Card>
        <Card><h3 className="font-display text-xl font-bold">Send announcement</h3><div className="mt-4 space-y-3"><Field label="Title"><Input value={announcement.title} onChange={(event) => setAnnouncement({ ...announcement, title: event.target.value })} /></Field><Field label="Body"><Textarea value={announcement.body} onChange={(event) => setAnnouncement({ ...announcement, body: event.target.value })} /></Field><Button onClick={() => notify.mutate({ ...announcement, target_role: "student", created_by: profile!.id })}>Send to students</Button>{notify.isSuccess ? <Alert tone="success">Announcement sent.</Alert> : null}</div></Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-3">{verificationSection("Hackathons pending", "hackathons", data.hackathons.filter((row) => !row.verified))}{verificationSection("Projects pending", "projects", data.projects.filter((row) => !row.verified))}{verificationSection("Certificates pending", "certificates", data.certificates.filter((row) => !row.verified))}</div>
      <Dialog title={selected?.full_name || "Student"} open={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected ? <StudentDetail student={selected} rows={studentRows(selected)} exportReport={exportReport} leetcode={leetMutation.data} leetcodeError={leetMutation.isError} leetcodeLabel={leetcode} setLeetcode={setLeetcode} fetchLeetcode={() => leetcode && leetMutation.mutate(leetcode)} /> : null}
      </Dialog>
    </div>
  );
}

function StudentDetail({ student, rows, exportReport, leetcode, leetcodeError, leetcodeLabel, setLeetcode, fetchLeetcode }: { student: Profile; rows: { hackathons: Hackathon[]; projects: Project[]; certificates: Certificate[]; achievements: Achievement[] }; exportReport: (student: Profile) => void; leetcode?: Awaited<ReturnType<typeof fetchLeetCodeStats>>; leetcodeError: boolean; leetcodeLabel: string; setLeetcode: (value: string) => void; fetchLeetcode: () => void }) {
  return <div className="space-y-5"><div className="grid gap-3 sm:grid-cols-2"><p>Email: {student.email}</p><p>Department: {student.department}</p><p>Year: {student.year}</p><p>Section: {student.section}</p></div><div className="flex gap-2"><Button onClick={() => exportReport(student)}>Export student report</Button></div><Card><h3 className="font-display text-lg font-bold">LeetCode</h3><div className="mt-3 flex gap-2"><Input value={leetcodeLabel} onChange={(event) => setLeetcode(event.target.value)} placeholder={student.leetcode_username || "username"} /><Button onClick={fetchLeetcode}>Fetch</Button></div>{leetcode ? <div className="mt-3 grid grid-cols-5 gap-2 text-sm text-mist"><span>Total {leetcode.totalSolved}</span><span>Easy {leetcode.easySolved}</span><span>Medium {leetcode.mediumSolved}</span><span>Hard {leetcode.hardSolved}</span><span>Rating {leetcode.contestRating || "-"}</span></div> : leetcodeError ? <Alert tone="error">Could not load LeetCode stats.</Alert> : null}</Card>{(["hackathons", "projects", "certificates", "achievements"] as const).map((key) => <Card key={key}><h3 className="font-display text-lg font-bold capitalize">{key}</h3><table className="data-table mt-3"><tbody>{rows[key].map((row) => <tr key={row.id}><td>{("name" in row ? row.name : row.title) || "-"}</td><td>{"verified" in row ? <StatusPill verified={row.verified} /> : null}</td><td>{formatDate("date" in row ? row.date : row.created_at)}</td></tr>)}</tbody></table></Card>)}</div>;
}
