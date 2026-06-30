from __future__ import annotations

import pandas as pd
import streamlit as st

from utils.auth import get_current_user, render_sidebar, require_role
from utils.supabase_client import get_supabase, run_query


st.set_page_config(page_title="Projects | DevSphere", page_icon="DS", layout="wide")
require_role("student")
render_sidebar()

client = get_supabase()
student_id = get_current_user()["id"]
STACKS = ["Python", "Java", "C++", "JavaScript", "TypeScript", "React", "Node.js", "Streamlit", "FastAPI", "Django", "PostgreSQL", "Supabase", "TensorFlow", "PyTorch", "Docker", "AWS"]


@st.cache_data(ttl=300, show_spinner=False)
def load_projects(student_id: str) -> list[dict]:
    return client.table("projects").select("*").eq("student_id", student_id).order("created_at", desc=True).execute().data or []


st.title("Projects")
projects = run_query("Loading projects", lambda: load_projects(student_id)) or []
display = [{**row, "badge": "verified" if row.get("verified") else "pending"} for row in projects]
st.dataframe(pd.DataFrame(display), use_container_width=True, hide_index=True)

with st.expander("Add new project"):
    with st.form("add_project"):
        name = st.text_input("Name")
        description = st.text_area("Description")
        tech_stack = st.multiselect("Tech stack", STACKS)
        github_link = st.text_input("GitHub")
        live_demo = st.text_input("Live demo")
        status = st.selectbox("Status", ["ongoing", "completed"])
        submitted = st.form_submit_button("Add project")
    if submitted:
        payload = {
            "student_id": student_id,
            "name": name,
            "description": description,
            "tech_stack": tech_stack,
            "github_link": github_link,
            "live_demo": live_demo,
            "status": status,
        }
        response = run_query("Adding project", lambda: client.table("projects").insert(payload).execute())
        if response:
            st.success("Project added for verification.")
            st.cache_data.clear()
            st.rerun()

with st.expander("Edit or delete unverified project"):
    pending = [row for row in projects if not row.get("verified")]
    if pending:
        options = {row["name"]: row for row in pending}
        selected = st.selectbox("Project", list(options))
        project = options[selected]
        with st.form("edit_project"):
            name = st.text_input("Name", project.get("name") or "")
            description = st.text_area("Description", project.get("description") or "")
            tech_stack = st.multiselect("Tech stack", STACKS, default=[s for s in project.get("tech_stack", []) if s in STACKS])
            github_link = st.text_input("GitHub", project.get("github_link") or "")
            live_demo = st.text_input("Live demo", project.get("live_demo") or "")
            status = st.selectbox("Status", ["ongoing", "completed"], index=0 if project.get("status") == "ongoing" else 1)
            save = st.form_submit_button("Save changes")
        c1, c2 = st.columns(2)
        if save:
            payload = {"name": name, "description": description, "tech_stack": tech_stack, "github_link": github_link, "live_demo": live_demo, "status": status}
            response = run_query("Updating project", lambda: client.table("projects").update(payload).eq("id", project["id"]).eq("student_id", student_id).eq("verified", False).execute())
            if response:
                st.success("Project updated.")
                st.cache_data.clear()
                st.rerun()
        with c1:
            if st.button("Delete project", type="primary"):
                response = run_query("Deleting project", lambda: client.table("projects").delete().eq("id", project["id"]).eq("student_id", student_id).eq("verified", False).execute())
                if response:
                    st.success("Project deleted.")
                    st.cache_data.clear()
                    st.rerun()
    else:
        st.caption("No pending projects can be edited.")
