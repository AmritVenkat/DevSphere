from __future__ import annotations

import pandas as pd
import streamlit as st

from utils.auth import get_current_user, render_sidebar, require_role
from utils.leetcode import fetch_leetcode_stats
from utils.supabase_client import get_supabase, run_query


st.set_page_config(page_title="Advisor Dashboard | DevSphere", page_icon="DS", layout="wide")
require_role("advisor")
render_sidebar()

client = get_supabase()
advisor_id = get_current_user()["id"]


@st.cache_data(ttl=300, show_spinner=False)
def load_advisor_data(advisor_id: str) -> dict:
    students = client.table("profiles").select("*").eq("role", "student").eq("advisor_id", advisor_id).order("full_name").execute().data or []
    ids = [row["id"] for row in students]
    if not ids:
        return {"students": [], "hackathons": [], "projects": [], "certificates": [], "achievements": []}
    hackathons = client.table("hackathons").select("*").in_("student_id", ids).order("created_at", desc=True).execute().data or []
    projects = client.table("projects").select("*").in_("student_id", ids).order("created_at", desc=True).execute().data or []
    certificates = client.table("certificates").select("*").in_("student_id", ids).order("created_at", desc=True).execute().data or []
    achievements = client.table("achievements").select("*").in_("student_id", ids).order("created_at", desc=True).execute().data or []
    return {"students": students, "hackathons": hackathons, "projects": projects, "certificates": certificates, "achievements": achievements}


def verify(table: str, record_id: str, verified: bool) -> None:
    payload = {"verified": verified, "verified_by": advisor_id if verified else None}
    response = run_query(f"Updating {table}", lambda: client.table(table).update(payload).eq("id", record_id).execute())
    if response:
        st.success("Verification updated.")
        st.cache_data.clear()
        st.rerun()


st.title("Advisor Dashboard")
data = run_query("Loading advisor dashboard", lambda: load_advisor_data(advisor_id)) or {}
students = data.get("students", [])
student_names = {row["id"]: row.get("full_name") for row in students}
pending_count = sum(1 for table in ["hackathons", "projects", "certificates"] for row in data.get(table, []) if not row.get("verified"))

c1, c2, c3, c4 = st.columns(4)
c1.metric("Students", len(students))
c2.metric("Hackathons", len(data.get("hackathons", [])))
c3.metric("Projects", len(data.get("projects", [])))
c4.metric("Pending verifications", pending_count)

st.subheader("Students")
search = st.text_input("Search by name, department, or year")
filtered = [
    row for row in students
    if not search or search.lower() in f"{row.get('full_name')} {row.get('department')} {row.get('year')}".lower()
]
st.dataframe(pd.DataFrame(filtered), use_container_width=True, hide_index=True)

if filtered:
    selected_label = st.selectbox("View student", [f"{row.get('full_name')} | {row.get('department')} | Year {row.get('year')}" for row in filtered])
    selected = filtered[[f"{row.get('full_name')} | {row.get('department')} | Year {row.get('year')}" for row in filtered].index(selected_label)]
    st.subheader(selected.get("full_name") or "Student")
    a, b, c = st.columns(3)
    a.write(f"Email: {selected.get('email') or '-'}")
    b.write(f"Department: {selected.get('department') or '-'}")
    c.write(f"Section: {selected.get('section') or '-'}")
    stats = fetch_leetcode_stats(selected.get("leetcode_username") or "")
    l1, l2, l3, l4 = st.columns(4)
    l1.metric("LeetCode total", stats["total"])
    l2.metric("Easy", stats["easy"])
    l3.metric("Medium", stats["medium"])
    l4.metric("Hard", stats["hard"])
    for table in ["hackathons", "projects", "certificates", "achievements"]:
        rows = [row for row in data.get(table, []) if row.get("student_id") == selected["id"]]
        st.markdown(f"#### {table.title()}")
        st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)

st.subheader("Pending verification")
for table in ["hackathons", "projects", "certificates"]:
    pending = [row for row in data.get(table, []) if not row.get("verified")]
    with st.expander(f"{table.title()} ({len(pending)})"):
        for row in pending:
            label = row.get("name") or row.get("title") or row["id"]
            st.write(f"{label} - {student_names.get(row.get('student_id'), 'Student')}")
            col1, col2 = st.columns(2)
            if col1.button("Verify", key=f"v_{table}_{row['id']}"):
                verify(table, row["id"], True)
            if col2.button("Reject", key=f"r_{table}_{row['id']}"):
                verify(table, row["id"], False)

with st.expander("Generate student report"):
    report_rows = []
    for student in students:
        sid = student["id"]
        report_rows.append({
            "student": student.get("full_name"),
            "email": student.get("email"),
            "department": student.get("department"),
            "year": student.get("year"),
            "hackathons": sum(1 for row in data.get("hackathons", []) if row.get("student_id") == sid),
            "projects": sum(1 for row in data.get("projects", []) if row.get("student_id") == sid),
            "certificates": sum(1 for row in data.get("certificates", []) if row.get("student_id") == sid),
            "achievements": sum(1 for row in data.get("achievements", []) if row.get("student_id") == sid),
        })
    report = pd.DataFrame(report_rows)
    st.dataframe(report, use_container_width=True, hide_index=True)
    st.download_button("Download CSV", report.to_csv(index=False), "advisor_student_report.csv", "text/csv")

with st.expander("Send announcement"):
    with st.form("advisor_announcement"):
        title = st.text_input("Title")
        body = st.text_area("Body")
        submitted = st.form_submit_button("Send to students")
    if submitted:
        payload = {"title": title, "body": body, "target_role": "student", "created_by": advisor_id}
        response = run_query("Sending announcement", lambda: client.table("notifications").insert(payload).execute())
        if response:
            st.success("Announcement sent.")
