import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/layout/AppShell";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import Achievements from "./pages/Achievements";
import AdminPanel from "./pages/AdminPanel";
import AdvisorDashboard from "./pages/AdvisorDashboard";
import Certificates from "./pages/Certificates";
import HackathonLog from "./pages/HackathonLog";
import Login from "./pages/Login";
import Projects from "./pages/Projects";
import StudentDashboard from "./pages/StudentDashboard";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute allowedRoles={["student", "advisor", "admin"]} />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/dashboard" element={<StudentDashboard />} />
            <Route path="/hackathons" element={<HackathonLog />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/certificates" element={<Certificates />} />
            <Route path="/achievements" element={<Achievements />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["advisor"]} />}>
            <Route path="/advisor" element={<AdvisorDashboard />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminPanel />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
