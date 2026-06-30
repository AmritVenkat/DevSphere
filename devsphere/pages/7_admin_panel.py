from __future__ import annotations

import pandas as pd
import streamlit as st

from utils.auth import get_current_user, render_sidebar, require_role
from utils.supabase_client import get_supabase, run_query


st.set_page_config(page_title="Admin Panel | DevSphere", page_icon="DS", layout="wide")
require_role("admin")
render_sidebar()

client = get_supabase()
admin_id = get_current_user()["id"]


@st.cache_data(ttl=300, show_spinner=False)
def load_admin_data() -> dict:
    profiles = client.table("profiles").select("*").order("created_at", desc=True).execute().data or []
    hackathons = client.table("hackathons").select("*").order("created_at", desc=True).execute().data or []
    projects = client.table("projects").select("*").order("created_at", desc=True).execute().data or []
    certificates = client.table("certificates").select("*").order("created_at", desc=True).execute().data or []
    achievements = client.table("achievements").select("*").order("created_at", desc=True).execute().data or []
    return {"profiles": profiles, "hackathons": hackathons, "projects": projects, "certificates": certificates, "achievements": achievements}


st.title("Admin Panel")
data = run_query("Loading admin dashboard", load_admin_data) or {}
profiles = data.get("profiles", [])
students = [row for row in profiles if row.get("role") == "student"]
advisors = [row for row in profiles if row.get("role") == "advisor"]

m1, m2, m3, m4 = st.columns(4)
m1.metric("Students", len(students))
m2.metric("Advisors", len(advisors))
m3.metric("Hackathons", len(data.get("hackathons", [])))
m4.metric("Projects", len(data.get("projects", [])))

st.subheader("Analytics")
left, right = st.columns(2)
with left:
    if students:
        dept_counts = pd.DataFrame(students)["department"].fillna("Unknown").value_counts()
        st.write("Students per department")
        st.bar_chart(dept_counts)
    hack_df = pd.DataFrame(data.get("hackathons", []))
    if not hack_df.empty and "date" in hack_df:
        hack_df["month"] = pd.to_datetime(hack_df["date"], errors="coerce").dt.to_period("M").astype(str)
        st.write("Monthly hackathon participation")
        st.bar_chart(hack_df["month"].value_counts().sort_index())

with right:
    student_lookup = {row["id"]: row.get("full_name") for row in students}
    hack_counts = pd.Series([student_lookup.get(row.get("student_id"), "Unknown") for row in data.get("hackathons", [])]).value_counts().head(10)
    project_counts = pd.Series([student_lookup.get(row.get("student_id"), "Unknown") for row in data.get("projects", [])]).value_counts().head(10)
    st.write("Top 10 students by hackathon count")
    st.bar_chart(hack_counts)
    st.write("Top 10 students by project count")
    st.bar_chart(project_counts)

if students:
    dept_activity = []
    for student in students:
        sid = student["id"]
        dept_activity.append({
            "department": student.get("department") or "Unknown",
            "activity": sum(1 for table in ["hackathons", "projects", "certificates", "achievements"] for row in data.get(table, []) if row.get("student_id") == sid),
        })
    dept_df = pd.DataFrame(dept_activity).groupby("department", as_index=True)["activity"].sum()
    st.write("Department-wise activity comparison")
    st.bar_chart(dept_df)

with st.expander("Manage students"):
    st.dataframe(pd.DataFrame(students), use_container_width=True, hide_index=True)
    if students:
        st.download_button("Export all students CSV", pd.DataFrame(students).to_csv(index=False), "students.csv", "text/csv")
    upload = st.file_uploader("Bulk import students CSV", type=["csv"])
    if upload is not None:
        csv_rows = pd.read_csv(upload).to_dict(orient="records")
        required = {"id", "email", "full_name", "department", "year", "section"}
        if not csv_rows or not required.issubset(csv_rows[0].keys()):
            st.error("CSV must include id, email, full_name, department, year, and section columns.")
        elif st.button("Import students"):
            payload = [{**row, "role": "student"} for row in csv_rows]
            response = run_query("Importing students", lambda: client.table("profiles").upsert(payload).execute())
            if response:
                st.success("Students imported.")
                st.cache_data.clear()
                st.rerun()

with st.expander("Manage advisors"):
    st.dataframe(pd.DataFrame(advisors), use_container_width=True, hide_index=True)
    if students and advisors:
        student_options = {f"{row.get('full_name')} ({row.get('email')})": row["id"] for row in students}
        advisor_options = {f"{row.get('full_name')} ({row.get('email')})": row["id"] for row in advisors}
        selected_student = st.selectbox("Student", list(student_options))
        selected_advisor = st.selectbox("Advisor", list(advisor_options))
        if st.button("Assign advisor"):
            response = run_query(
                "Assigning advisor",
                lambda: client.table("profiles").update({"advisor_id": advisor_options[selected_advisor]}).eq("id", student_options[selected_student]).execute(),
            )
            if response:
                st.success("Advisor assigned.")
                st.cache_data.clear()
                st.rerun()
    else:
        st.caption("Create advisor and student profiles before assigning.")

with st.expander("Create hackathon event notification"):
    with st.form("hackathon_event"):
        title = st.text_input("Event title")
        body = st.text_area("Details")
        target_role = st.selectbox("Target", ["all", "student", "advisor", "admin"], index=1)
        submitted = st.form_submit_button("Publish")
    if submitted:
        payload = {"title": title, "body": body, "target_role": target_role, "created_by": admin_id}
        response = run_query("Creating event notification", lambda: client.table("notifications").insert(payload).execute())
        if response:
            st.success("Notification published.")

with st.expander("Send notification"):
    with st.form("send_notification"):
        title = st.text_input("Title")
        body = st.text_area("Body")
        target_role = st.selectbox("Target role", ["all", "student", "advisor", "admin"])
        submitted = st.form_submit_button("Send")
    if submitted:
        payload = {"title": title, "body": body, "target_role": target_role, "created_by": admin_id}
        response = run_query("Sending notification", lambda: client.table("notifications").insert(payload).execute())
        if response:
            st.success("Notification sent.")

st.subheader("All pending verifications")
pending_rows = []
for table in ["hackathons", "projects", "certificates"]:
    for row in data.get(table, []):
        if not row.get("verified"):
            pending_rows.append({"table": table, "id": row.get("id"), "student": student_lookup.get(row.get("student_id")), "name": row.get("name")})
st.dataframe(pd.DataFrame(pending_rows), use_container_width=True, hide_index=True)
