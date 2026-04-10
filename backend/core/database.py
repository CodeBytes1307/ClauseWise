"""
ClauseWise — Supabase database helpers.
Uses the service_role key (admin) so it can read/write on behalf of any user
without being blocked by Row Level Security.
"""

import os
import logging
from supabase import create_client, Client

logger = logging.getLogger(__name__)

_client: Client | None = None


def _get_client() -> Client:
    global _client
    if _client is None:
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        if not url or not key:
            raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env")
        _client = create_client(url, key)
    return _client


def get_user_id_from_token(authorization: str | None) -> str | None:
    """
    Verify a Supabase JWT from the Authorization header.
    Returns the user's UUID string, or None if the token is missing / invalid.
    Never raises — a bad token just means the request is unauthenticated.
    """
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization[7:]  # strip "Bearer "
    try:
        response = _get_client().auth.get_user(token)
        return str(response.user.id)
    except Exception as e:
        logger.warning("Token verification failed: %s", e)
        return None


def save_analysis(user_id: str, scorecard: dict) -> None:
    """
    Persist one analysis record for the authenticated user.
    Failure is logged but never raised — a DB hiccup must not break the API response.
    """
    try:
        summary = scorecard.get("policy_summary", {})
        _get_client().table("analyses").insert({
            "user_id":           user_id,
            "carrier":           summary.get("carrier") or summary.get("policy_name"),
            "policy_name":       summary.get("policy_name"),
            "score":             scorecard.get("score"),
            "risk_level":        scorecard.get("risk_level"),
            "oop_5yr":           scorecard.get("oop_5yr_formatted"),
            "red_flags":         scorecard.get("red_flags", []),
            "strengths":         scorecard.get("strengths", []),
            "formula_breakdown": scorecard.get("formula_breakdown", {}),
            "policy_summary":    summary,
        }).execute()
        logger.info("Saved analysis for user %s — score=%s", user_id, scorecard.get("score"))
    except Exception as e:
        logger.error("Failed to save analysis for user %s: %s", user_id, e)


def get_profile(user_id: str) -> dict | None:
    """Return the user's saved profile, or None if not found."""
    try:
        response = (
            _get_client()
            .table("profiles")
            .select("age, city_tier, annual_income, pre_existing_conditions")
            .eq("id", user_id)
            .execute()
        )
        return response.data[0] if response.data else None
    except Exception as e:
        logger.error("Failed to get profile for user %s: %s", user_id, e)
        return None


def upsert_profile(user_id: str, age, city_tier, annual_income, pre_existing_conditions) -> None:
    """Save or update a user's personal details. Never raises."""
    try:
        payload = {"id": user_id}
        if age is not None:                     payload["age"] = age
        if city_tier is not None:               payload["city_tier"] = city_tier
        if annual_income is not None:           payload["annual_income"] = annual_income
        if pre_existing_conditions is not None: payload["pre_existing_conditions"] = pre_existing_conditions
        _get_client().table("profiles").upsert(payload).execute()
    except Exception as e:
        logger.error("Failed to upsert profile for user %s: %s", user_id, e)


def get_user_history(user_id: str) -> list:
    """Return all analyses for a user, newest first. Returns [] on error."""
    try:
        response = (
            _get_client()
            .table("analyses")
            .select("id, carrier, policy_name, score, risk_level, oop_5yr, created_at")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        return response.data or []
    except Exception as e:
        logger.error("Failed to fetch history for user %s: %s", user_id, e)
        return []
