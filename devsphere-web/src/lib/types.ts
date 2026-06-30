export type Role = "student" | "advisor" | "admin";
export type VerificationTable = "hackathons" | "projects" | "certificates";

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  department: string | null;
  year: number | null;
  section: string | null;
  role: Role;
  advisor_id: string | null;
  github: string | null;
  linkedin: string | null;
  leetcode_username: string | null;
  portfolio: string | null;
  photo_url: string | null;
  created_at: string;
};

export type Hackathon = {
  id: string;
  student_id: string;
  name: string | null;
  organizer: string | null;
  team_name: string | null;
  result: string | null;
  certificate_url: string | null;
  github_link: string | null;
  demo_link: string | null;
  date: string | null;
  verified: boolean;
  verified_by: string | null;
  created_at: string;
};

export type Project = {
  id: string;
  student_id: string;
  name: string | null;
  description: string | null;
  tech_stack: string[] | null;
  github_link: string | null;
  live_demo: string | null;
  status: "ongoing" | "completed" | null;
  verified: boolean;
  verified_by: string | null;
  created_at: string;
};

export type Certificate = {
  id: string;
  student_id: string;
  name: string | null;
  issuer: string | null;
  file_url: string | null;
  issued_date: string | null;
  verified: boolean;
  verified_by: string | null;
  created_at: string;
};

export type Achievement = {
  id: string;
  student_id: string;
  type: "hackathon_winner" | "paper_published" | "internship" | "open_source" | "patent" | "competition" | null;
  title: string | null;
  description: string | null;
  proof_url: string | null;
  date: string | null;
  verified: boolean;
  created_at: string;
};

export type Notification = {
  id: string;
  title: string | null;
  body: string | null;
  target_role: "all" | Role;
  created_by: string | null;
  created_at: string;
};
