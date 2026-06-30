from __future__ import annotations

import pandas as pd
import streamlit as st

from utils.auth import get_current_user, render_sidebar, require_role
from utils.supabase_client import get_supabase, run_query, upload_file


st.set_page_config(page_title="Hackathon Log | DevSphere", page_icon="DS", layout="wide")
require_role("student")
render_sidebar()

client = get_supabase()
student_id = get_current_user()["id"]


@st.cache_data(ttl=300, show_spinner=False)
def load_hackathons(student_id: str) -> list[dict]:
    return client.table("hackathons").select("*").eq("student_id", student_id).order("date", desc=True).execute().data or []


st.title("Hackathon Log")
rows = run_query("Loading hackathons", lambda: load_hackathons(student_id)) or []
table = [{**row, "status": "verified" if row.get("verified") else "pending"} for row in rows]
st.dataframe(pd.DataFrame(table), use_container_width=True, hide_index=True)

with st.expander("Add new hackathon"):
    with st.form("add_hackathon"):
        name = st.text_input("Name")
        organizer = st.text_input("Organizer")
        team_name = st.text_input("Team name")
        result = st.text_input("Result")
        event_date = st.date_input("Date")
        github_link = st.text_input("GitHub link")
        demo_link = st.text_input("Demo link")
        certificate = st.file_uploader("Certificate PDF/image", type=["pdf", "png", "jpg", "jpeg", "webp"])
        submitted = st.form_submit_button("Add hackathon")
    if submitted:
        certificate_url = upload_file("certificates", student_id, certificate) if certificate else None
        payload = {
            "student_id": student_id,
            "name": name,
            "organizer": organizer,
            "team_name": team_name,
            "result": result,
            "date": str(event_date),
            "github_link": github_link,
            "demo_link": demo_link,
            "certificate_url": certificate_url,
        }
        response = run_query("Adding hackathon", lambda: client.table("hackathons").insert(payload).execute())
        if response:
            st.success("Hackathon added for verification.")
            st.cache_data.clear()
            st.rerun()

with st.expander("Delete unverified entry"):
    pending = [row for row in rows if not row.get("verified")]
    if pending:
        options = {f"{row['name']} ({row.get('date', '-')})": row["id"] for row in pending}
        choice = st.selectbox("Entry", list(options))
        if st.button("Delete selected", type="primary"):
            response = run_query("Deleting hackathon", lambda: client.table("hackathons").delete().eq("id", options[choice]).eq("student_id", student_id).eq("verified", False).execute())
            if response:
                st.success("Entry deleted.")
                st.cache_data.clear()
                st.rerun()
    else:
        st.caption("No pending entries can be deleted.")
