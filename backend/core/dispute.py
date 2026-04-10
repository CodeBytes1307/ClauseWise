"""
ClauseWise Dispute Resolution — LangGraph multi-step agent
Workflow: Intake → Legal Stance (+ DSS) → Petition
"""

import logging
from typing import TypedDict
from langgraph.graph import StateGraph, END

from .formulas import dss
from .gemini_client import generate_json as _generate_json
from .pii_redactor import redact_pii

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# LangGraph State
# ---------------------------------------------------------------------------

class DisputeState(TypedDict):
    reason: str
    claim_details: dict          # populated by intake node
    legal_grounds: list[str]     # populated by legal_stance node
    dss_score: float             # populated by legal_stance node
    petition: dict               # populated by petition node


# ---------------------------------------------------------------------------
# Node 1 — Intake
# Extract structured claim details from free-text rejection reason.
# ---------------------------------------------------------------------------

def intake_node(state: DisputeState) -> DisputeState:
    # Redact PII from the free-text reason before it reaches the LLM
    _redacted = redact_pii(state["reason"])
    safe_reason = _redacted.sanitized_text
    if _redacted.redaction_count > 0:
        logger.info("[PII] Redacted %d items from dispute reason.", _redacted.redaction_count)

    prompt = f"""
    A policyholder submitted the following insurance claim rejection dispute:
    "{safe_reason}"

    Extract the following details into JSON:
    - insurer_name: Name of insurance company (string or null).
    - policy_type: Type of insurance — "Health", "Life", "Auto", "Home", or "Other" (string).
    - rejection_reason_category: Category of rejection — one of:
        "Pre-existing Condition", "Procedural / Documentation",
        "Waiting Period", "Policy Exclusion", "Claim Limit Exceeded",
        "Fraud Allegation", "Other" (string).
    - claim_amount: Approximate claim amount in INR as integer, or null if not mentioned.
    - has_evidence: Boolean — does the policyholder mention having supporting documents?
    - policy_active: Boolean — does the description suggest the policy was active and premiums were paid?

    Output ONLY valid JSON.
    """
    claim_details = _generate_json(prompt)
    return {**state, "claim_details": claim_details}


# ---------------------------------------------------------------------------
# Node 2 — Legal Stance + DSS computation
# Map claim details to IRDAI regulations, compute DSS, generate legal grounds.
# ---------------------------------------------------------------------------

# DSS precedent scores by rejection category (IRDAI ombudsman data)
_PRECEDENT_SCORES: dict[str, float] = {
    "Pre-existing Condition": 72.0,
    "Procedural / Documentation": 68.0,
    "Waiting Period": 60.0,
    "Policy Exclusion": 55.0,
    "Claim Limit Exceeded": 50.0,
    "Fraud Allegation": 30.0,
    "Other": 50.0,
}


def legal_stance_node(state: DisputeState) -> DisputeState:
    details = state["claim_details"]

    # --- DSS sub-scores ---
    policy_validity = 95.0 if details.get("policy_active") else 40.0
    has_evidence = details.get("has_evidence", False)
    doc_score = 80.0 if has_evidence else 45.0
    category = details.get("rejection_reason_category", "Other")
    precedent = _PRECEDENT_SCORES.get(category, 50.0)

    # Grounds strength determined by Gemini in next step; use 70 as prior
    # We'll update after Gemini assigns grounds
    grounds_strength_prior = 70.0

    dss_score = dss(policy_validity, grounds_strength_prior, doc_score, precedent)

    # --- Legal grounds via Gemini ---
    prompt = f"""
    A policyholder's insurance claim was rejected. Details:
    - Rejection reason: "{redact_pii(state['reason']).sanitized_text}"
    - Category: {category}
    - Policy type: {details.get('policy_type', 'Health')}
    - Insurer: {details.get('insurer_name', 'the insurer')}
    - Claim amount: {details.get('claim_amount', 'unspecified')} INR

    Identify exactly 3 strong legal grounds to challenge this rejection before the Insurance Ombudsman.
    Reference relevant IRDAI circulars, IRDA (Protection of Policyholders' Interests) Regulations 2017,
    and the Insurance Act 1938 where applicable.

    Return JSON with a single key "grounds": a list of 3 strings, each a concise legal ground (1-2 sentences).
    Output ONLY valid JSON.
    """
    result = _generate_json(prompt)
    legal_grounds = result.get("grounds", [])

    # Refine grounds_strength based on how many grounds were found (max 3)
    grounds_strength = min(100.0, (len(legal_grounds) / 3) * 100.0)
    dss_score = dss(policy_validity, grounds_strength, doc_score, precedent)

    return {**state, "legal_grounds": legal_grounds, "dss_score": round(dss_score, 1)}


# ---------------------------------------------------------------------------
# Node 3 — Petition
# Draft formal Ombudsman petition using legal grounds.
# ---------------------------------------------------------------------------

def petition_node(state: DisputeState) -> DisputeState:
    grounds = state["legal_grounds"]
    details = state["claim_details"]
    insurer = details.get("insurer_name") or "the insurer"
    policy_type = details.get("policy_type", "Health")
    amount_str = (
        f"₹{details['claim_amount']:,}" if details.get("claim_amount") else "the full claim amount"
    )

    grounds_text = "\n".join(f"  {i+1}. {g}" for i, g in enumerate(grounds))

    prompt = f"""
    Draft a formal petition to the Insurance Ombudsman on behalf of a policyholder
    whose {policy_type} insurance claim was rejected by {insurer}.

    The following legal grounds have been identified:
{grounds_text}

    Original rejection reason: "{redact_pii(state['reason']).sanitized_text}"

    Return JSON with these exact keys:
    - subject: Formal subject line (1 sentence).
    - introduction: Professional opening paragraph (3-4 sentences), includes placeholders [Policyholder Name], [Policy Number].
    - ground_1: First legal ground elaborated (2-3 sentences, cite regulation).
    - ground_2: Second legal ground elaborated (2-3 sentences, cite regulation).
    - ground_3: Third legal ground elaborated (2-3 sentences, cite regulation).
    - relief_sought: The specific relief requested — settlement of {amount_str} with 9% annual interest and costs.
    - closing: Formal closing paragraph (2-3 sentences).

    Output ONLY valid JSON.
    """
    petition = _generate_json(prompt)
    return {**state, "petition": petition}


# ---------------------------------------------------------------------------
# Build and compile the LangGraph workflow
# ---------------------------------------------------------------------------

def _build_workflow():
    graph = StateGraph(DisputeState)
    graph.add_node("intake", intake_node)
    graph.add_node("legal_stance", legal_stance_node)
    graph.add_node("petition", petition_node)
    graph.set_entry_point("intake")
    graph.add_edge("intake", "legal_stance")
    graph.add_edge("legal_stance", "petition")
    graph.add_edge("petition", END)
    return graph.compile()


_workflow = None


def _get_workflow():
    global _workflow
    if _workflow is None:
        _workflow = _build_workflow()
    return _workflow


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def analyze_dispute(reason: str) -> dict:
    """
    Run the 3-step LangGraph dispute workflow and return petition + dss_score.
    Return shape matches the /dispute endpoint contract.
    """
    workflow = _get_workflow()
    initial_state: DisputeState = {
        "reason": reason,
        "claim_details": {},
        "legal_grounds": [],
        "dss_score": 0.0,
        "petition": {},
    }
    final_state = workflow.invoke(initial_state)
    petition = final_state.get("petition", {})

    # Merge ground_3 from petition into a unified response
    # Frontend expects ground_1, ground_2 (+ relief_sought shown as 3rd item)
    return {
        "subject": petition.get("subject", "Dispute against Wrongful Claim Rejection"),
        "introduction": petition.get("introduction", ""),
        "ground_1": petition.get("ground_1", ""),
        "ground_2": petition.get("ground_2", ""),
        "ground_3": petition.get("ground_3", ""),
        "relief_sought": petition.get("relief_sought", "Full settlement with 9% annual interest."),
        "closing": petition.get("closing", ""),
        "dss_score": final_state.get("dss_score", 0.0),
        # Extra data useful for PDF generation
        "_claim_details": final_state.get("claim_details", {}),
        "_legal_grounds": final_state.get("legal_grounds", []),
    }
