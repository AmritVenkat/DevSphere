from __future__ import annotations

from functools import wraps
from typing import Callable, Iterable

import streamlit as st

from utils.supabase_client import get_supabase, run_query


def get_current_user() -> dict | None:
    return st.session_state.get("user")


def get_current_profile() -> dict | None:
    return st.session_state.get("profile")


def load_profile(user_id: str) -> dict | None:
    client = get_supabase()
    response = run_query(
        "Loading profile",
        lambda: client.table("profiles").select("*").eq("id", user_id).single().execute(),
    )
    return response.data if response and response.data else None


def login(email: str, password: str) -> bool:
    client = get_supabase()
    response = run_query(
        "Signing in",
        lambda: client.auth.sign_in_with_password({"email": email, "password": password}),
    )
    if not response or not response.user:
        st.error("Invalid email or password.")
        return False

    user = response.user
    profile = load_profile(user.id)
    if not profile:
        st.error("Your account exists, but no DevSphere profile was found.")
        return False

    st.session_state.user = {
        "id": user.id,
        "email": user.email,
        "access_token": response.session.access_token if response.session else None,
    }
    st.session_state.profile = profile
    st.success("Logged in successfully.")
    return True


def logout() -> None:
    client = get_supabase()
    run_query("Signing out", lambda: client.auth.sign_out())
    st.session_state.pop("user", None)
    st.session_state.pop("profile", None)
    st.switch_page("app.py")


def refresh_profile() -> None:
    user = get_current_user()
    if user:
        st.session_state.profile = load_profile(user["id"])


def get_user_role() -> str | None:
    profile = get_current_profile()
    return profile.get("role") if profile else None


def ensure_logged_in() -> None:
    if not get_current_user() or not get_current_profile():
        st.warning("Please log in to continue.")
        st.switch_page("app.py")


def require_role(roles: str | Iterable[str]) -> None:
    ensure_logged_in()
    allowed = {roles} if isinstance(roles, str) else set(roles)
    role = get_user_role()
    if role not in allowed:
        st.error("You do not have permission to view this page.")
        redirect_by_role(role)


def role_guard(roles: str | Iterable[str]) -> Callable:
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        def wrapper(*args, **kwargs):
            require_role(roles)
            return func(*args, **kwargs)

        return wrapper

    return decorator


def redirect_by_role(role: str | None = None) -> None:
    role = role or get_user_role()
    if role == "student":
        st.switch_page("pages/1_student_dashboard.py")
    if role == "advisor":
        st.switch_page("pages/6_advisor_dashboard.py")
    if role == "admin":
        st.switch_page("pages/7_admin_panel.py")
    st.switch_page("app.py")


def render_sidebar() -> None:
    profile = get_current_profile() or {}
    with st.sidebar:
        st.subheader("DevSphere")
        st.caption(profile.get("full_name") or profile.get("email") or "User")
        st.caption(f"Role: {profile.get('role', 'unknown').title()}")
        if st.button("Logout", use_container_width=True):
            logout()
