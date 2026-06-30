import { BarChart3, FolderGit2, GraduationCap, Home, IdCard, LogOut, Medal, ShieldCheck, Trophy } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/utils";
import { Button } from "../ui";

const studentLinks = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/hackathons", label: "Hackathons", icon: Trophy },
  { to: "/projects", label: "Projects", icon: FolderGit2 },
  { to: "/certificates", label: "Certificates", icon: IdCard },
  { to: "/achievements", label: "Achievements", icon: Medal },
];

export default function Sidebar() {
  const { profile, role, logout } = useAuth();
  const links = role === "advisor" ? [{ to: "/advisor", label: "Advisor", icon: GraduationCap }] : role === "admin" ? [{ to: "/admin", label: "Admin", icon: BarChart3 }] : studentLinks;
  return (
    <aside className="flex min-h-screen w-72 flex-col bg-ink p-4 text-white">
      <div className="mb-8">
        <div className="font-display text-2xl font-extrabold">DevSphere</div>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-blue-100">CIT Chennai</p>
        <div className="mt-4 rounded-card border border-white/15 bg-white/10 p-3">
          <div className="truncate font-semibold">{profile?.full_name || profile?.email}</div>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-xs font-bold text-blue-50">
            <ShieldCheck size={14} /> {role}
          </div>
        </div>
      </div>
      <nav className="space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn("flex items-center gap-3 rounded-card px-3 py-2 text-sm font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white", isActive && "bg-white text-ink shadow-sm")}
          >
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto">
        <Button variant="secondary" className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white" onClick={logout}>
          <LogOut size={16} /> Logout
        </Button>
      </div>
    </aside>
  );
}
