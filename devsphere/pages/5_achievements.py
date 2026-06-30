from __future__ import annotations

import pandas as pd
import streamlit as st

from utils.auth import get_current_user, render_sidebar, require_role
from utils.supabase_client import get_supabase, run_query


st.set_page_config(page_title="Achievements | DevSphere", page_icon="DS", layout="wide")
require_role("student")
render_sidebar()

client = get_supabase()
student_id = get_current_user()["id"]
TYPES = ["hackathon_winner", "paper_published", "internship", "open_source", "patent", "competition"]


@st.cache_data(ttl=300, show_spinner=False)
def load_achievements(student_id: str) -> list[dict]:
    return client.table("achievements").select("*").eq("student_id", student_id).order("date", desc=True).execute().data or []


st.title("Achievements")

with st.expander("Add achievement"):
    with st.form("add_achievement"):
        achievement_type = st.selectbox("Type", TYPES)
        title = st.text_input("Title")
        description = st.text_area("Description")
        proof_url = st.text_input("Proof URL")
        event_date = st.date_input("Date")
        submitted = st.form_submit_button("Add achievement")
    if submitted:
        payload = {"student_id": student_id, "type": achievement_type, "title": title, "description": description, "proof_url": proof_url, "date": str(event_date)}
        response = run_query("Adding achievement", lambda: client.table("achievements").insert(payload).execute())
        if response:
            st.success("Achievement added.")
            st.cache_data.clear()
            st.rerun()

achievements = run_query("Loading achievements", lambda: load_achievements(student_id)) or []
if achievements:
    for item in achievements:
        badge = "Verified" if item.get("verified") else "Pending"
        with st.container(border=True):
            st.caption(f"{item.get('date') or '-'} | {item.get('type') or '-'} | {badge}")
            st.subheader(item.get("title") or "Achievement")
            st.write(item.get("description") or "")
            if item.get("proof_url"):
                st.link_button("Proof", item["proof_url"])
else:
    st.info("No achievements logged yet.")

st.subheader("Achievement table")
st.dataframe(pd.DataFrame(achievements), use_container_width=True, hide_index=True)
