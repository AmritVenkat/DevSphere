from __future__ import annotations

import requests
import streamlit as st


LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql"


@st.cache_data(ttl=300, show_spinner=False)
def fetch_leetcode_stats(username: str) -> dict:
    """Fetch solved counts and contest rating from LeetCode's public GraphQL API."""
    empty = {
        "easy": 0,
        "medium": 0,
        "hard": 0,
        "total": 0,
        "contest_rating": None,
        "error": None,
    }
    if not username:
        return {**empty, "error": "No LeetCode username configured."}

    query = """
    query userStats($username: String!) {
      matchedUser(username: $username) {
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
      userContestRanking(username: $username) {
        rating
      }
    }
    """

    try:
        response = requests.post(
            LEETCODE_GRAPHQL_URL,
            json={"query": query, "variables": {"username": username}},
            headers={"Content-Type": "application/json", "Referer": "https://leetcode.com"},
            timeout=12,
        )
        response.raise_for_status()
        payload = response.json()
        if payload.get("errors"):
            return {**empty, "error": "LeetCode returned an error for this username."}

        data = payload.get("data") or {}
        user = data.get("matchedUser")
        if not user:
            return {**empty, "error": "LeetCode username not found."}

        counts = {"Easy": 0, "Medium": 0, "Hard": 0, "All": 0}
        for item in user["submitStatsGlobal"]["acSubmissionNum"]:
            counts[item["difficulty"]] = item["count"]

        ranking = data.get("userContestRanking") or {}
        rating = ranking.get("rating")
        return {
            "easy": counts["Easy"],
            "medium": counts["Medium"],
            "hard": counts["Hard"],
            "total": counts["All"],
            "contest_rating": round(rating, 2) if rating else None,
            "error": None,
        }
    except Exception as exc:
        return {**empty, "error": f"Could not fetch LeetCode stats: {exc}"}
