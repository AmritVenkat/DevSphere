import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Role } from "../../lib/types";
import { Skeleton } from "../ui";

function dashboardFor(role: Role | null) {
  if (role === "advisor") return "/advisor";
  if (role === "admin") return "/admin";
  return "/dashboard";
}

export default function ProtectedRoute({ allowedRoles }: { allowedRoles?: Role[] }) {
  const { session, role, loading } = useAuth();
  if (loading) return <div className="p-6"><Skeleton className="h-40" /></div>;
  if (!session) return <Navigate to="/login" replace />;
  if (allowedRoles?.length && (!role || !allowedRoles.includes(role))) return <Navigate to={dashboardFor(role)} replace />;
  return <Outlet />;
}
