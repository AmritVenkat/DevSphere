from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

import streamlit as st
from supabase import Client, create_client


def _secret(name: str) -> str:
    value = st.secrets.get(name, "")
    if not value:
        raise RuntimeError(f"Missing {name} in .streamlit/secrets.toml")
    return str(value)


@st.cache_resource(show_spinner=False)
def get_supabase() -> Client:
    """Return one shared Supabase client for the Streamlit process."""
    return create_client(_secret("SUPABASE_URL"), _secret("SUPABASE_KEY"))


def run_query(label: str, func):
    """Run a Supabase operation with consistent loading and error feedback."""
    try:
        with st.spinner(label):
            return func()
    except Exception as exc:
        st.error(f"{label} failed: {exc}")
        return None


def unique_filename(user_id: str, filename: str) -> str:
    suffix = Path(filename).suffix
    stem = Path(filename).stem.replace(" ", "_")
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
    return f"{user_id}_{timestamp}_{uuid4().hex[:8]}_{stem}{suffix}"


def upload_file(bucket: str, user_id: str, uploaded_file: Any) -> str | None:
    """Upload a Streamlit file object and return its public URL."""
    if uploaded_file is None:
        return None

    client = get_supabase()
    path = unique_filename(user_id, uploaded_file.name)
    content_type = getattr(uploaded_file, "type", None) or "application/octet-stream"
    data = uploaded_file.getvalue()

    def _upload():
        return client.storage.from_(bucket).upload(
            path,
            data,
            file_options={"content-type": content_type, "upsert": "false"},
        )

    result = run_query(f"Uploading {uploaded_file.name}", _upload)
    if result is None:
        return None

    try:
        public_url = client.storage.from_(bucket).get_public_url(path)
        return public_url if isinstance(public_url, str) else public_url.get("publicUrl")
    except Exception:
        try:
            signed = client.storage.from_(bucket).create_signed_url(path, 60 * 60 * 24 * 7)
            return signed.get("signedURL") or signed.get("signedUrl")
        except Exception as exc:
            st.warning(f"Uploaded file, but could not create a URL: {exc}")
            return None
