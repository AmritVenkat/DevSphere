import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Eye, EyeOff, Lock, Mail, ShieldCheck, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { useHomePreview } from "../lib/hooks";
import { isWinningResult } from "../lib/utils";
import { Role } from "../lib/types";
import { Alert, Button, Card, Field, Input, Skeleton } from "../components/ui";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required").min(6, "Password must be at least 6 characters"),
});
type FormValues = z.infer<typeof schema>;

const quotes = [
  "Small commits compound into serious craft.",
  "Your portfolio is a living proof of curiosity.",
  "Build in public, learn in motion, document the climb.",
  "A clean record turns effort into evidence.",
];

function landingFor(role: Role | null) {
  if (role === "advisor") return "/advisor";
  if (role === "admin") return "/admin";
  return "/dashboard";
}

export default function Login() {
  const { login, session, role, loading } = useAuth();
  const navigate = useNavigate();
  const preview = useHomePreview();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" }, mode: "onSubmit" });
  const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);

  if (!loading && session) return <Navigate to={landingFor(role)} replace />;

  function fillDemoAccount() {
    form.setValue("email", "arjun.k@citchennai.edu.in", { shouldValidate: true });
    form.setValue("password", "DevSphere@123", { shouldValidate: true });
    setError("");
  }

  async function onSubmit(values: FormValues) {
    setError("");
    try {
      const loggedInRole = await login(values.email, values.password);
      navigate(landingFor(loggedInRole), { replace: true });
    } catch {
      setError("Invalid email or password. Check your credentials and try again.");
    }
  }

  const leaders = preview.data
    ? Object.entries(
        preview.data.verifiedHackathons.reduce<Record<string, number>>((acc, row) => {
          if (isWinningResult(row.result)) acc[row.student_id] = (acc[row.student_id] || 0) + 1;
          return acc;
        }, {}),
      )
        .map(([id, count]) => ({ name: preview.data!.profiles.find((profile) => profile.id === id)?.full_name || "Student", count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
    : [];

  return (
    <main className="flex min-h-screen flex-col bg-[#f4f7fb]">
      <header className="border-b border-line bg-white/80 px-4 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-card bg-ink text-white">
            <Building2 size={22} />
          </div>
          <div className="text-center">
            <div className="font-display text-2xl font-extrabold tracking-normal text-ink">DevSphere</div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-signal">CIT Chennai</p>
          </div>
        </div>
      </header>

      <section className="flex flex-1 items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md border-t-4 border-t-signal p-6 shadow-glow sm:p-8">
          <h2 className="text-center font-display text-3xl font-bold text-ink">Sign in</h2>
          <p className="mt-2 text-center text-sm text-mist">Use your campus email and password.</p>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {error ? <Alert tone="error">{error}</Alert> : null}
            <Field label="Email" error={form.formState.errors.email?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 text-mist" size={18} />
                <Input className="pl-10" placeholder="arjun.k@citchennai.edu.in" autoComplete="email" {...form.register("email")} />
              </div>
            </Field>
            <Field label="Password" error={form.formState.errors.password?.message}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 text-mist" size={18} />
                <Input
                  className="pl-10 pr-10"
                  type={showPassword ? "text" : "password"}
                  placeholder="DevSphere@123"
                  autoComplete="current-password"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-mist hover:text-signal"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
            <Button disabled={form.formState.isSubmitting} className="w-full py-3">
              {form.formState.isSubmitting ? "Signing in..." : "Login to DevSphere"}
            </Button>
            <Button type="button" variant="secondary" className="w-full py-3" onClick={fillDemoAccount}>
              Fill demo account
            </Button>
          </form>
          <div className="mt-5 rounded-card border border-dashed border-line bg-[#f8fbff] p-3 text-center text-xs text-mist">
            <p className="font-semibold text-bone">Demo password (copy this):</p>
            <p className="mt-1 select-all font-mono text-sm font-bold text-signal">DevSphere@123</p>
            <p className="mt-2">Student: arjun.k@citchennai.edu.in</p>
            <p>Advisor: advisor.cse@citchennai.edu.in · Admin: admin@citchennai.edu.in</p>
          </div>
        </Card>
      </section>

      <section className="border-t border-line bg-white px-4 py-8">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-mist">Developer Growth Platform</p>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-ink md:text-3xl">
              One professional record for every student achievement.
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-mist md:text-base">
              Track projects, hackathons, certificates, achievements, advisor verification, and placement-ready evidence in one campus workspace.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-card border border-line bg-blue-50 p-4 text-center">
              <ShieldCheck className="mx-auto text-signal" size={22} />
              <p className="mt-3 font-display text-xl font-bold text-ink">Verified</p>
              <p className="text-sm text-mist">Advisor-approved proofs</p>
            </div>
            <div className="rounded-card border border-line bg-white p-4 text-center">
              <Trophy className="mx-auto text-amber" size={22} />
              <p className="mt-3 font-display text-xl font-bold text-ink">Campus</p>
              <p className="text-sm text-mist">Hackathon and project culture</p>
            </div>
            <div className="rounded-card border border-line bg-white p-4 text-center">
              <Users className="mx-auto text-signal" size={22} />
              <p className="mt-3 font-display text-xl font-bold text-ink">Roles</p>
              <p className="text-sm text-mist">Student, advisor, admin</p>
            </div>
          </div>

          <div className="rounded-card border border-line bg-[#f8fbff] p-4 text-center">
            <p className="text-sm font-semibold text-signal">Quote of the day</p>
            <p className="mt-2 text-base font-semibold text-bone md:text-lg">{quotes[day % quotes.length]}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-mist">Upcoming hackathons</p>
              {preview.isLoading ? (
                <Skeleton className="h-24" />
              ) : preview.data?.hackathons.length ? (
                preview.data.hackathons.map((item) => (
                  <p className="mb-2 text-sm font-medium text-bone" key={item.id}>
                    {item.name} <span className="text-mist">by {item.organizer}</span>
                  </p>
                ))
              ) : (
                <p className="text-sm text-mist">No upcoming events yet. Run the demo seed in Supabase.</p>
              )}
            </Card>
            <Card className="p-4">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-mist">Top contributors</p>
              {preview.isLoading ? (
                <Skeleton className="h-24" />
              ) : leaders.length ? (
                leaders.map((item) => (
                  <p className="mb-2 flex justify-between text-sm" key={item.name}>
                    <span className="font-medium text-bone">{item.name}</span>
                    <span className="font-bold text-signal">{item.count}</span>
                  </p>
                ))
              ) : (
                <p className="text-sm text-mist">Leaderboard appears after wins are verified.</p>
              )}
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
