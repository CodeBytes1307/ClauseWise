"""
ClauseWise — PII Redactor
=========================
Deterministic, regex-based privacy layer for every LLM prompt in ClauseWise.
No external dependencies — pure stdlib regex, O(n) per document.

Design principles
-----------------
• Conservative: prefers false-negatives over false-positives.
  "HDFC Ergo", "Star Health", "₹2,50,000" and "2019" are NEVER redacted.
• Preserves all LLM-reasoning-critical content: medical conditions, insurer
  names, city tiers, claim amounts, general treatment/hospitalization dates.
• Only redacts explicitly-labelled DOBs (keeps treatment dates intact for
  waiting-period logic).
• Partial-match replacement: "my father [NAME_1]" keeps relational context.
• Thread-safe: compiled patterns are module-level constants.

Usage
-----
    from core.pii_redactor import redact_pii, restore_pii, restore_petition_pii

    result = redact_pii(user_text)
    # Pass result.sanitized_text to LLM
    # Store result.redaction_map for later restoration

    restored_text     = restore_pii(llm_output, result.redaction_map)
    restored_petition = restore_petition_pii(petition_dict, merged_map)
"""

import re
import logging
from dataclasses import dataclass, field
from typing import Optional

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────────────────────
# Public result type
# ─────────────────────────────────────────────────────────────────────────────

@dataclass
class RedactionResult:
    """Return value of redact_pii()."""
    sanitized_text: str
    redaction_map: dict = field(default_factory=dict)   # placeholder → original
    redaction_count: int = 0
    privacy_protected: bool = True


# ─────────────────────────────────────────────────────────────────────────────
# Internal rule type
# ─────────────────────────────────────────────────────────────────────────────

@dataclass(frozen=True)
class _Rule:
    tag: str                       # placeholder prefix, e.g. "NAME" → [NAME_1]
    pattern: re.Pattern
    named_group: Optional[str] = None  # if set, only this group is replaced


def _rule(
    tag: str,
    pattern: str,
    flags: int = 0,
    named_group: Optional[str] = None,
) -> _Rule:
    return _Rule(tag=tag, pattern=re.compile(pattern, flags), named_group=named_group)


# ─────────────────────────────────────────────────────────────────────────────
# Pattern library — most specific first
# ─────────────────────────────────────────────────────────────────────────────

_RULES: list[_Rule] = [

    # ── 1. Aadhaar: 12 digits, optionally separated in groups of 4 ───────────
    #    e.g.  1234 5678 9012  |  1234-5678-9012  |  123456789012
    _rule("AADHAAR",
          r'\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b'),

    # ── 2. PAN card: exactly AAAAA9999A ──────────────────────────────────────
    _rule("PAN",
          r'\b[A-Z]{5}[0-9]{4}[A-Z]\b'),

    # ── 3. Email ──────────────────────────────────────────────────────────────
    _rule("EMAIL",
          r'\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b'),

    # ── 4. Indian mobile numbers (10 digits starting 6-9, optional +91) ──────
    #    Guard: not preceded by ₹ or a digit (avoids matching large amounts)
    _rule("PHONE",
          r'(?<![₹\d])(\+91[\s\-]?)?(?<![0-9])[6-9]\d{9}\b(?!\d)'),

    # ── 5. Explicit DOB only — NOT generic treatment / hospitalization dates ──
    #    Keeps "admitted on 15/08/2022" intact for waiting-period calculations.
    #    Matches "DOB: 12/08/1965" | "Date of Birth — 12.08.65" | "born on …"
    _rule("DOB",
          r'(?i)'
          r'(?:D\.?O\.?B\.?|Date\s+of\s+Birth|Born\s+on)\s*[:\-\/]?\s*'
          r'\d{1,2}[\s\/\-\.]\d{1,2}[\s\/\-\.]\d{2,4}'),

    # ── 6. Claim IDs (CLM/CLAIM/CL/CR prefix) — BEFORE generic POLICY_ID ───────
    #    Order matters: "CLM/2024/00893" and "CL99887766" must tag as CLAIM_ID.
    #    "CL" alone (without slash) is added to catch "CL99887766" format.
    _rule("CLAIM_ID",
          r'\b(?:CLM|CLAIM|CLAIMNO|CL|CR)[\s\/\-]?\d{5,15}\b',
          flags=re.IGNORECASE),

    # ── 7. Policy IDs: letter-prefix + slash/dash + digits ───────────────────
    #    e.g.  P/123456789  |  NI-12345678  |  HDFC/PL/90123456
    _rule("POLICY_ID",
          r'\b[A-Z]{1,6}[\/\-][A-Z0-9\/\-]{0,8}[0-9]{5,15}\b'),

    # ── 8. Policy IDs: 2–4 uppercase letters directly followed by 7–15 digits ─
    #    Catches no-separator formats like SH123456789, NI12345678, HDFC12345678
    #    Guard: must start at a word boundary, letters must be strictly uppercase
    #    (avoids matching lowercase words like "to" or abbreviations mid-sentence)
    _rule("POLICY_ID",
          r'\b[A-Z]{2,4}\d{7,15}\b'),

    # ── 9. Pure numeric IDs ≥ 12 digits (policy / member IDs in PDFs) ────────
    #    Guard: not preceded by ₹, digit, comma-digit (avoids amounts)
    _rule("POLICY_ID",
          r'(?<![₹\d,])\b\d{12,15}\b(?!\d)'),

    # ── 9. Hospital UHID ──────────────────────────────────────────────────────
    _rule("UHID",
          r'\bU\.?H\.?I\.?D\.?\s*[:\-]?\s*[A-Z0-9]{5,15}\b',
          flags=re.IGNORECASE),

    # ── 10. Member / Enrolment IDs ────────────────────────────────────────────
    _rule("MEMBER_ID",
          r'\b(?:MEM(?:BER)?|MBR|ENROL(?:LMENT)?|INSURED[\s_]?ID)\s*[:\-]?\s*[A-Z0-9]{5,15}\b',
          flags=re.IGNORECASE),

    # ── 11. Explicitly-labelled PIN codes only ────────────────────────────────
    #    Avoids false-positives on claim amounts like "Rs 250000".
    _rule("PINCODE",
          r'(?i)\b(?:pin\s*(?:code|no\.?)?\s*[:\-]?\s*|pincode\s*[:\-]?\s*|'
          r'postal\s*code\s*[:\-]?\s*)[1-9][0-9]{5}\b(?!\d)'),

    # ── 12. Address fragments (flat / plot / house / door / sector …) ─────────
    #    Note: c/o, s/o, d/o, w/o REQUIRE the slash to avoid matching "so", "co" etc.
    _rule("ADDRESS",
          r'(?i)\b(?:flat\s*no\.?|door\s*no\.?|h(?:ouse)?\.?\s*no\.?|'
          r'plot\s*(?:no\.?)?|survey\s*(?:no\.?)?|gat\s*no\.?|khasra\s*no\.?|'
          r'c/o|s/o|d/o|w/o|sector|block|phase|ward)\s*'
          r'[#\-\s]?\d*[A-Za-z]?\s*[,\s][A-Za-z0-9][A-Za-z0-9\s,\.\-]{8,70}'),

    # ── 13. Names with honorific titles ───────────────────────────────────────
    #    Mr./Mrs./Ms./Miss./Dr./Shri./Smt./Prof./Er./Adv. + 1-3 name words
    _rule("NAME",
          r'\b(?:Mr\.?|Mrs\.?|Ms\.?|Miss\.?|Dr\.?|Shri\.?|Smt\.?|'
          r'Kumari\.?|Prof\.?|Er\.?|Adv\.?|CA\.?)\s+'
          r'[A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20}){0,2}\b'),

    # ── 14. Names in labelled PDF schedule fields ────────────────────────────
    #    "Insured Name    : Rajesh Subramaniam" | "Nominee : Meena Patil"
    #    Uses named group 'pii' to preserve the field label.
    _rule("NAME",
          r'(?i)\b(?:insured\s+(?:name|person)|primary\s+(?:insured|member)|'
          r'policyholder\s+name|proposer\s+name|nominee\s*(?:name)?|'
          r'member\s+name|claimant\s+name|applicant\s+name|'
          r'life\s+assured|beneficiary\s+name)\s*[:\-]\s*'
          r'(?P<pii>[A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20}){0,2})\b',
          named_group="pii"),

    # ── 15. Names after relational / role context (conversational) ────────────
    #    "my father Ramesh Sharma" → preserves "my father", redacts "Ramesh Sharma"
    #    "His name is Suresh Babu" → preserves "His name is", redacts name
    #    "the insured Mohan Lal Gupta" → preserves "the insured", redacts name
    #
    #    IMPORTANT: inline (?i:...) applies IGNORECASE only to the context prefix.
    #    The name capture group (?P<pii>[A-Z]...) is outside the (?i:...) scope,
    #    so it remains case-sensitive — preventing verbs like "filed" from matching.
    _rule("NAME",
          r'(?i:'
          r'(?:my|our)\s+(?:father|mother|wife|husband|son|daughter|sister|brother|'
          r'parent|child|patient|insured|policyholder|relative|uncle|aunt|'
          r'grandfather|grandmother|spouse|partner)'
          r'|(?:his|her|their)\s+name\s+(?:is|was)'
          r'|(?:the\s+)?(?:insured|patient|policyholder|member|claimant|'
          r'beneficiary|nominee|proposer)(?:\s+(?:is|was))?'
          r')\s+'
          r'(?:named\s+|called\s+)?'
          r'(?P<pii>[A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20}){0,2})\b',
          named_group="pii"),
]


# ─────────────────────────────────────────────────────────────────────────────
# Core redaction engine
# ─────────────────────────────────────────────────────────────────────────────

# Placeholder pattern — used to skip already-redacted tokens (idempotency)
_PLACEHOLDER_RE = re.compile(r'^\[[A-Z_]+_\d+\]$')


def _apply_rule(
    rule: _Rule,
    text: str,
    counters: dict[str, int],
    redaction_map: dict[str, str],
) -> str:
    """Apply a single rule to text. Returns modified text."""

    def replacer(m: re.Match) -> str:
        if rule.named_group:
            # Partial-match: only replace the named capture group, keep prefix
            try:
                pii_value = m.group(rule.named_group)
            except IndexError:
                return m.group(0)
            if not pii_value:
                return m.group(0)
            counters[rule.tag] = counters.get(rule.tag, 0) + 1
            placeholder = f"[{rule.tag}_{counters[rule.tag]}]"
            redaction_map[placeholder] = pii_value
            # Splice the placeholder into the correct position within the full match
            full = m.group(0)
            gs = m.start(rule.named_group) - m.start(0)
            ge = m.end(rule.named_group) - m.start(0)
            return full[:gs] + placeholder + full[ge:]
        else:
            # Full-match replacement
            pii_value = m.group(0)
            # Idempotency: skip tokens already wrapped in [TAG_N] placeholders
            if _PLACEHOLDER_RE.match(pii_value):
                return pii_value
            counters[rule.tag] = counters.get(rule.tag, 0) + 1
            placeholder = f"[{rule.tag}_{counters[rule.tag]}]"
            redaction_map[placeholder] = pii_value
            return placeholder

    return rule.pattern.sub(replacer, text)


# ─────────────────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────────────────

def redact_pii(text: str) -> RedactionResult:
    """
    Detect and replace PII in *text* with numbered placeholders.

    Returns a RedactionResult containing:
    - sanitized_text   → safe to send to any LLM
    - redaction_map    → {placeholder: original} for later restoration
    - redaction_count  → total replacements made
    - privacy_protected → always True

    Safe on empty/None input. Idempotent: already-replaced placeholders
    like [NAME_1] are left untouched.
    """
    if not text or not text.strip():
        return RedactionResult(sanitized_text=text or "", redaction_count=0)

    sanitized = text
    redaction_map: dict[str, str] = {}
    counters: dict[str, int] = {}

    for rule in _RULES:
        sanitized = _apply_rule(rule, sanitized, counters, redaction_map)

    total = sum(counters.values())
    if total > 0:
        # Log count only — never log original values
        logger.info(
            "[PII] redaction_count=%d  tags=%s",
            total,
            {k: v for k, v in counters.items()},
        )

    return RedactionResult(
        sanitized_text=sanitized,
        redaction_map=redaction_map,
        redaction_count=total,
    )


def restore_pii(text: str, redaction_map: dict) -> str:
    """
    Replace all [TAG_N] placeholders in *text* back with their original values.

    Typically called after LLM reasoning is complete, just before writing
    the final user-facing document (e.g. petition PDF).

    Args:
        text:           LLM-generated text containing placeholders.
        redaction_map:  {placeholder: original} from redact_pii().

    Returns:
        Text with all known placeholders restored.
    """
    if not text or not redaction_map:
        return text
    for placeholder, original in redaction_map.items():
        text = text.replace(placeholder, original)
    return text


def restore_petition_pii(petition: dict, redaction_map: dict) -> dict:
    """
    Restore PII placeholders in every string field of a petition dict.

    Returns a new dict (original is never modified in place).

    Handles nested lists of strings (e.g. evidence_checklist).
    """
    if not redaction_map:
        return petition

    restored: dict = {}
    for key, value in petition.items():
        if isinstance(value, str):
            restored[key] = restore_pii(value, redaction_map)
        elif isinstance(value, list):
            restored[key] = [
                restore_pii(item, redaction_map) if isinstance(item, str) else item
                for item in value
            ]
        elif isinstance(value, dict):
            restored[key] = restore_petition_pii(value, redaction_map)
        else:
            restored[key] = value
    return restored
