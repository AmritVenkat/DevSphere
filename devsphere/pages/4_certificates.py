from __future__ import annotations

import pandas as pd
import streamlit as st

from utils.auth import get_current_user, render_sidebar, require_role
from utils.supabase_client import get_supabase, run_query, upload_file


st.set_page_config(page_title="Certificates | DevSphere", page_icon="DS", layout="wide")
require_role("student")
render_sidebar()

client = get_supabase()
student_id = get_current_user()["id"]


@st.cache_data(ttl=300, show_spinner=False)
def load_certificates(student_id: str) -> list[dict]:
    return client.table("certificates").select("*").eq("student_id", student_id).order("issued_date", desc=True).execute().data or []


st.title("Certificates")
certificates = run_query("Loading certificates", lambda: load_certificates(student_id)) or []

with st.expander("Upload certificate"):
    with st.form("upload_certificate"):
        name = st.text_input("Name")
        issuer = st.text_input("Issuer")
        issued_date = st.date_input("Issued date")
        file = st.file_uploader("Certificate file", type=["pdf", "png", "jpg", "jpeg", "webp"])
        submitted = st.form_submit_button("Upload")
    if submitted:
        file_url = upload_file("certificates", student_id, file)
        if file_url:
            payload = {"student_id": student_id, "name": name, "issuer": issuer, "issued_date": str(issued_date), "file_url": file_url}
            response = run_query("Saving certificate", lambda: client.table("certificates").insert(payload).execute())
            if response:
                st.success("Certificate uploaded.")
                st.cache_data.clear()
                st.rerun()

if certificates:
    cols = st.columns(3)
    for index, cert in enumerate(certificates):
        with cols[index % 3]:
            st.subheader(cert.get("name") or "Certificate")
            st.caption(f"{cert.get('issuer') or '-'} | {cert.get('issued_date') or '-'}")
            if cert.get("verified"):
                st.success("Verified")
            else:
                st.warning("Pending")
            file_url = cert.get("file_url")
            if file_url and file_url.lower().split("?")[0].endswith(("png", "jpg", "jpeg", "webp")):
                st.image(file_url, use_container_width=True)
            elif file_url:
                st.caption("Preview unavailable for this file type.")
            if file_url:
                st.link_button("Download", file_url, use_container_width=True)
else:
    st.info("No certificates uploaded yet.")

st.subheader("All certificates")
st.dataframe(pd.DataFrame(certificates), use_container_width=True, hide_index=True)
