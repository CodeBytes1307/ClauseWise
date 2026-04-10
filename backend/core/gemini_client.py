"""
ClauseWise LLM Client — Groq (primary) with Gemini fallback.
Groq free tier: 30 RPM / 14,400 req/day — sufficient for hackathon demo.

Set in .env:
  GROQ_API_KEY=<your key from console.groq.com>
  GEMINI_API_KEY=<keep as backup>
  GROQ_MODEL=llama-3.3-70b-versatile  (optional override)
"""

import os
import time
import json
import re
import logging

logger = logging.getLogger(__name__)

_GROQ_MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "mixtral-8x7b-32768",
]

_GEMINI_MODELS = [
    "gemini-2.0-flash",
    "gemini-1.5-flash",
]

_MAX_RETRIES = 3
_BASE_DELAY  = 10  # seconds


def _parse_json(text: str) -> dict:
    try:
        return json.loads(text)
    except Exception:
        m = re.search(r'[\[{].*[\]}]', text, re.DOTALL)
        if m:
            return json.loads(m.group(0))
        raise ValueError(f"Could not parse JSON from response: {text[:300]}")


def _try_groq(prompt: str) -> dict:
    api_key = os.environ.get("GROQ_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GROQ_API_KEY not set.")

    from groq import Groq
    client = Groq(api_key=api_key)

    model_override = os.environ.get("GROQ_MODEL", "").strip()
    models = [model_override] if model_override else _GROQ_MODELS

    last_error = None
    for model in models:
        for attempt in range(_MAX_RETRIES):
            try:
                response = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    response_format={"type": "json_object"},
                    temperature=0.1,
                )
                return _parse_json(response.choices[0].message.content)

            except Exception as e:
                last_error = e
                err_str = str(e)

                if "429" in err_str or "rate_limit" in err_str.lower():
                    if "day" in err_str.lower():
                        logger.warning("Groq daily quota hit for %s, trying next model.", model)
                        break
                    delay = _BASE_DELAY * (attempt + 1)
                    logger.warning("Groq rate limit on %s, waiting %ds (attempt %d).", model, delay, attempt + 1)
                    time.sleep(delay)
                    continue

                logger.warning("Groq error on %s: %s", model, err_str[:200])
                break

    raise RuntimeError(f"Groq exhausted. Last error: {last_error}")


def _try_gemini(prompt: str) -> dict:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY not set.")

    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)

    model_override = os.environ.get("GEMINI_MODEL", "").strip()
    models = [model_override] if model_override else _GEMINI_MODELS

    last_error = None
    for model in models:
        for attempt in range(_MAX_RETRIES):
            try:
                response = client.models.generate_content(
                    model=model,
                    contents=prompt,
                    config=types.GenerateContentConfig(response_mime_type="application/json"),
                )
                return _parse_json(response.text)

            except Exception as e:
                last_error = e
                err_str = str(e)

                if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                    if "PerDay" in err_str:
                        logger.warning("Gemini daily quota hit for %s, trying next model.", model)
                        break
                    delay = _BASE_DELAY * (attempt + 1)
                    logger.warning("Gemini rate limit on %s, waiting %ds.", model, delay)
                    time.sleep(delay)
                    continue

                logger.warning("Gemini error on %s: %s", model, err_str[:200])
                break

    raise RuntimeError(f"Gemini exhausted. Last error: {last_error}")


def generate_json(prompt: str) -> dict:
    """
    Primary: Groq. Fallback: Gemini.
    Raises RuntimeError only if both are unavailable.
    """
    # Try Groq first
    if os.environ.get("GROQ_API_KEY", "").strip():
        try:
            return _try_groq(prompt)
        except RuntimeError as e:
            logger.warning("Groq failed, falling back to Gemini. Reason: %s", e)

    # Fallback to Gemini
    if os.environ.get("GEMINI_API_KEY", "").strip():
        try:
            return _try_gemini(prompt)
        except RuntimeError as e:
            logger.warning("Gemini also failed: %s", e)

    raise RuntimeError(
        "No LLM available. Set GROQ_API_KEY in .env (free at console.groq.com) "
        "or GEMINI_API_KEY."
    )
