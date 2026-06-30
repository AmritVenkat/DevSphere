from __future__ import annotations

import pandas as pd
import streamlit as st

from utils.auth import get_current_profile, get_current_user, refresh_profile, render_sidebar, require_role
from utils.leetcode import fetch_leetcode_stats
from utils.supabase_client import get_supabase, run_query, upload_file


st.set_page_config(page_title="Student Dashboard | DevSphere", page_icon="DS", layout="wide")
require_role("student")
render_sidebar()

client = get_supabase()
user = get_current_user()
profile = get_current_profile()
student_id = user["id"]


@st.cache_data(ttl=300, show_spinner=False)
def load_dashboard(student_id: str, advisor_id: str | None) -> dict:
    advisor = None
    if advisor_id:
        advisor_response = client.table("profiles").select("full_name,email").eq("id", advisor_id).maybe_single().execute()
        advisor = advisor_response.data
    projects = client.table("projects").select("*").eq("student_id", student_id).order("created_at", desc=True).execute().data or []
    hackathons = client.table("hackathons").select("*").eq("student_id", student_id).order("created_at", desc=True).execute().data or []
    certificates = client.table("certificates").select("*").eq("student_id", student_id).order("created_at", desc=True).execute().data or []
    achievements = client.table("achievements").select("*").eq("student_id", student_id).order("created_at", desc=True).execute().data or []
    return {
        "advisor": advisor,
        "projects": projects,
        "hackathons": hackathons,
        "certificates": certificates,
        "achievements": achievements,
    }


data = run_query("Loading student dashboard", lambda: load_dashboard(student_id, profile.get("advisor_id"))) or {}

st.title("Student Dashboard")
left, right = st.columns([1, 2])

with left:
    if profile.get("photo_url"):
        st.image(profile["photo_url"], width=160)
    st.subheader(profile.get("full_name") or "Student")
    st.caption(profile.get("email"))
    st.write(f"{profile.get('department') or '-'} | Year {profile.get('year') or '-'} | Section {profile.get('section') or '-'}")
    advisor = data.get("advisor") or {}
    st.write(f"Advisor: {advisor.get('full_name', 'Not assigned')}")
    if profile.get("github"):
        st.link_button("GitHub", profile["github"], use_container_width=True)
    if profile.get("portfolio"):
        st.link_button("Portfolio", profile["portfolio"], use_container_width=True)

with right:
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Projects", len(data.get("projects", [])))
    c2.metric("Hackathons", len(data.get("hackathons", [])))
    c3.metric("Wins", sum(1 for h in data.get("hackathons", []) if "win" in (h.get("result") or "").lower()))
    c4.metric("Certificates", len(data.get("certificates", [])))

    with st.spinner("Fetching LeetCode stats"):
        stats = fetch_leetcode_stats(profile.get("leetcode_username") or "")
    l1, l2, l3, l4, l5 = st.columns(5)
    l1.metric("LC Total", stats["total"])
    l2.metric("Easy", stats["easy"])
    l3.metric("Medium", stats["medium"])
    l4.metric("Hard", stats["hard"])
    l5.metric("Contest", stats["contest_rating"] or "-")
    if stats.get("error"):
        st.warning(stats["error"])

with st.expander("Edit profile"):
    with st.form("profile_form"):
        full_name = st.text_input("Full name", profile.get("full_name") or "")
        github = st.text_input("GitHub", profile.get("github") or "")
        linkedin = st.text_input("LinkedIn", profile.get("linkedin") or "")
        leetcode_username = st.text_input("LeetCode username", profile.get("leetcode_username") or "")
        portfolio = st.text_input("Portfolio", profile.get("portfolio") or "")
        photo = st.file_uploader("Profile photo", type=["png", "jpg", "jpeg", "webp"])
        submitted = st.form_submit_button("Save profile")
    if submitted:
        photo_url = upload_file("avatars", student_id, photo) if photo else profile.get("photo_url")
        payload = {
            "full_name": full_name,
            "github": github,
            "linkedin": linkedin,
            "leetcode_username": leetcode_username,
            "portfolio": portfolio,
            "photo_url": photo_url,
        }
        response = run_query("Updating profile", lambda: client.table("profiles").update(payload).eq("id", student_id).execute())
        if response:
            st.success("Profile updated.")
            refresh_profile()
            st.cache_data.clear()
            st.rerun()

st.subheader("Recent activity")
activity = []
for label, rows in {
    "Project": data.get("projects", []),
    "Hackathon": data.get("hackathons", []),
    "Certificate": data.get("certificates", []),
    "Achievement": data.get("achievements", []),
}.items():
    for row in rows:
        activity.append({"Type": label, "Title": row.get("name") or row.get("title"), "Created": row.get("created_at")})
activity = sorted(activity, key=lambda item: item.get("Created") or "", reverse=True)[:5]
st.dataframe(pd.DataFrame(activity), use_container_width=True, hide_index=True)
