import { format } from "date-fns";
import { useAuth } from "../../context/AuthContext";

export default function Topbar() {
  const { profile } = useAuth();
  return (
    <header className="flex items-center justify-between border-b border-line bg-white/90 px-6 py-4 backdrop-blur">
      <div>
        <p className="text-sm text-mist">{format(new Date(), "EEEE, dd MMM yyyy")}</p>
        <h1 className="font-display text-2xl font-bold text-ink">Welcome, {profile?.full_name?.split(" ")[0] || "builder"}</h1>
      </div>
      {profile?.photo_url ? <img src={profile.photo_url} alt="" className="h-11 w-11 rounded-full border border-line object-cover" /> : <div className="grid h-11 w-11 place-items-center rounded-full border border-line bg-blue-50 font-display font-bold text-ink">{profile?.full_name?.[0] || "D"}</div>}
    </header>
  );
}
