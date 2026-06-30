from __future__ import annotations

from datetime import date

import pandas as pd
import streamlit as st

from utils.auth import get_current_user, login, redirect_by_role
from utils.supabase_client import get_supabase, run_query


st.set_page_config(page_title="DevSphere", page_icon="DS", layout="wide")


QUOTES = [
    "Small commits compound into serious craft.",
    "Build in public, learn in motion, document the climb.",
    "Consistency beats intensity when the semester gets loud.",
    "Your portfolio is a living proof of curiosity.",
    "Debug the system, then debug the habit.",
    "A good engineer ships evidence, not just effort.",
    "Today's clean log is tomorrow's confident interview.",
]


@st.cache_data(ttl=300, show_spinner=False)
def load_home_data() -> dict:
    client = get_supabase()
    projects = client.table("projects").select("name,tech_stack,created_at,profiles(full_name)").order("created_at", desc=True).limit(8).execute()
    hackathons = client.table("hackathons").select("name,organizer,date").gte("date", str(date.today())).order("date").limit(6).execute()
    leaderboard = client.table("profiles").select("id,full_name,department,projects(id),hackathons(id)").eq("role", "student").execute()
    return {
        "projects": projects.data or [],
        "hackathons": hackathons.data or [],
        "leaderboard": leaderboard.data or [],
    }


def show_public_preview() -> None:
    st.title("DevSphere")
    st.caption("Developer Growth & Student Achievement Management Platform")
    st.info(QUOTES[date.today().toordinal() % len(QUOTES)])

    data = run_query("Loading campus activity", load_home_data) or {"projects": [], "hackathons": [], "leaderboard": []}
    left, middle, right = st.columns(3)

    with left:
        st.subheader("Upcoming hackathons")
        if data["hackathons"]:
            st.dataframe(pd.DataFrame(data["hackathons"]), use_container_width=True, hide_index=True)
        else:
            st.caption("No upcoming hackathon announcements yet.")

    with middle:
        st.subheader("Recently added projects")
        rows = [
            {
                "Project": item.get("name"),
                "Student": (item.get("profiles") or {}).get("full_name"),
                "Stack": ", ".join(item.get("tech_stack") or []),
            }
            for item in data["projects"]
        ]
        if rows:
            st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)
        else:
            st.caption("No projects have been added yet.")

    with right:
        st.subheader("Top contributors")
        leaders = []
        for row in data["leaderboard"]:
            score = len(row.get("projects") or []) + len(row.get("hackathons") or [])
            leaders.append({"Student": row.get("full_name"), "Department": row.get("department"), "Activity": score})
        leaders = sorted(leaders, key=lambda item: item["Activity"], reverse=True)[:10]
        if leaders:
            st.dataframe(pd.DataFrame(leaders), use_container_width=True, hide_index=True)
        else:
            st.caption("Leaderboard will appear after student activity is logged.")


def show_login() -> None:
    st.subheader("Sign in")
    with st.form("login_form"):
        email = st.text_input("Email")
        password = st.text_input("Password", type="password")
        submitted = st.form_submit_button("Login", use_container_width=True)
    if submitted:
        if login(email, password):
            redirect_by_role()


def main() -> None:
    if get_current_user():
        redirect_by_role()
    preview, auth = st.columns([2, 1])
    with preview:
        show_public_preview()
    with auth:
        show_login()


if __name__ == "__main__":
    main()
