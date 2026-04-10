"""
ClauseWise Risk Engine
Runs all 13 financial formulas and produces a consumer-friendly scorecard.
All messages are written for people with no insurance or finance background.
"""

import logging
from .copay_analyzer import analyze_copay
from .formulas import (
    AVG_HOSP_COST,
    ev, fer, fer_is_catastrophic, crp,
    composite_risk_score, sds, nbv,
    room_rent_proportional_deduction,
    ncb_cumulative, copay_break_even, wpre,
    cas, per, benefits_sub_score,
    oop_5yr, format_inr, format_oop,
    _parse_room_rent,
    AVG_BILL_DAILY,
)

logger = logging.getLogger(__name__)


def _safe_int(value, default: int = 0) -> int:
    if value is None:
        return default
    if isinstance(value, bool):
        return default
    try:
        return int(str(value).replace(",", "").replace("%", "").strip())
    except (ValueError, TypeError):
        return default


def _safe_float(value, default: float = 0.0) -> float:
    if value is None:
        return default
    if isinstance(value, bool):
        return default
    try:
        return float(str(value).replace(",", "").replace("%", "").strip())
    except (ValueError, TypeError):
        return default


def run_risk_engine(data: dict) -> dict:
    # ------------------------------------------------------------------
    # 1. Parse extracted fields — track which ones used defaults
    # ------------------------------------------------------------------
    defaults_used = []

    raw_sum     = data.get("sum_insured")
    raw_premium = data.get("premium_annual")

    sum_insured    = _safe_int(raw_sum, 500_000)
    premium_annual = _safe_int(raw_premium, 15_000)

    if raw_sum is None:
        defaults_used.append("sum_insured")
    if raw_premium is None:
        defaults_used.append("premium_annual")

    co_pay_pct      = _safe_float(data.get("co_payment"), 0.0)
    room_rent_limit = data.get("room_rent_limit", "No Limit")
    ncb_rate_pct    = _safe_float(data.get("no_claim_bonus"), 0.0)
    deductible      = _safe_int(data.get("deductible"), 0)
    has_restoration = bool(data.get("restoration_benefit", False))
    has_opd         = bool(data.get("opd_coverage", False))
    icu_limit       = data.get("icu_charges_limit", "No Limit")

    waiting        = data.get("waiting_periods") or {}
    pre_existing_w = _safe_int(waiting.get("pre_existing"), 48)
    specific_w     = _safe_int(waiting.get("specific_illness"), 24)

    if waiting.get("pre_existing") is None:
        defaults_used.append("waiting_period")

    has_room_rent_cap = _parse_room_rent(room_rent_limit) is not None

    # Use city tier from user input if provided, else default
    city_tier = data.get("_city_tier", "default")
    if city_tier not in AVG_HOSP_COST:
        city_tier = "default"
    avg_hosp_cost = AVG_HOSP_COST[city_tier]

    # Use annual income from user input if provided (for FER personalisation)
    user_income = _safe_int(data.get("_annual_income"), 0)


    logger.info("Engine running with: sum=%s, premium=%s, co_pay=%s%%, room=%s, restoration=%s, defaults_used=%s",
                sum_insured, premium_annual, co_pay_pct, room_rent_limit, has_restoration, defaults_used)

    # ------------------------------------------------------------------
    # 2a. Co-pay risk analysis (rich multi-source scoring)
    # ------------------------------------------------------------------
    copay_analysis = analyze_copay(data)
    logger.info("Co-pay analysis: explicit=%.1f%%, hidden_risk=%.1f, deductible_risk=%.1f, final=%.1f, confidence=%.2f",
                copay_analysis["explicitCopayPercent"], copay_analysis["hiddenCopayRisk"],
                copay_analysis["deductibleRisk"], copay_analysis["finalCopayScore"],
                copay_analysis["confidence"])

    # ------------------------------------------------------------------
    # 2. Run all 13 formulas
    # ------------------------------------------------------------------
    crp_value    = crp(co_pay_pct, pre_existing_w, has_room_rent_cap)
    ev_value     = ev(sum_insured, crp_value, premium_annual)
    fer_value    = fer(co_pay_pct, city_tier, user_income)
    is_catastrophic = fer_is_catastrophic(fer_value)
    cas_score    = cas(sum_insured, city_tier)
    nbv_value    = nbv(sum_insured, co_pay_pct, premium_annual, has_restoration)
    ncb_5yr      = ncb_cumulative(sum_insured, ncb_rate_pct, years=5)
    break_even   = copay_break_even(premium_annual, co_pay_pct)
    wpre_value   = wpre(sum_insured, pre_existing_w)
    per_value    = per(ev_value, premium_annual)
    benefits     = benefits_sub_score(has_restoration, ncb_rate_pct, has_opd)
    composite    = composite_risk_score(cas_score, fer_value, crp_value, benefits)
    sds_quality  = sds(composite)
    oop_total    = oop_5yr(co_pay_pct, room_rent_limit, city_tier)

    rr_cap = _parse_room_rent(room_rent_limit)
    if rr_cap is not None:
        actual_room = rr_cap * 2
        rr_deduction = room_rent_proportional_deduction(actual_room, rr_cap, AVG_BILL_DAILY)
    else:
        rr_deduction = {"deduction_pct": 0.0, "effective_reimbursement": AVG_BILL_DAILY}

    # ------------------------------------------------------------------
    # 3. Penalty-based RISK score (0 = safest, 100 = most dangerous)
    # ------------------------------------------------------------------
    risk_pts = 0.0

    # Co-pay risk: use finalCopayScore (0-100) → maps to 0-30 penalty points.
    # This captures explicit co-pay, hidden/conditional co-pay, and deductible together.
    risk_pts += (copay_analysis["finalCopayScore"] / 100.0) * 30.0
    if has_room_rent_cap:
        risk_pts += 20
    if pre_existing_w > 48:
        risk_pts += 20
    elif pre_existing_w > 36:
        risk_pts += 15
    elif pre_existing_w > 24:
        risk_pts += 10
    if not has_restoration:
        risk_pts += 15
    if icu_limit != "No Limit":
        risk_pts += 10
    if crp_value > 0.60:
        risk_pts += 15
    elif crp_value > 0.40:
        risk_pts += 8
    elif crp_value > 0.20:
        risk_pts += 4
    if cas_score < 50:
        risk_pts += 10
    elif cas_score < 75:
        risk_pts += 5
    if deductible > 0:
        risk_pts += 5
    if is_catastrophic:
        risk_pts += 10

    final_score = min(100.0, (risk_pts / 145.0) * 100.0)

    # ------------------------------------------------------------------
    # 4. Consumer-friendly red flags and strengths
    #    Written for someone with no finance or insurance background.
    # ------------------------------------------------------------------
    red_flags = []
    strengths  = []

    # Co-payment — use copay_analyzer explanations for richer, multi-source flags
    copay_score = copay_analysis["finalCopayScore"]
    copay_explanations = copay_analysis["explanation"]

    if copay_score > 0:
        for msg in copay_explanations:
            # Skip the clean-bill placeholder — only real findings become red flags
            if "no explicit co-pay" not in msg.lower():
                red_flags.append(msg)
    else:
        strengths.append(
            "No Co-payment detected: No explicit co-pay, conditional co-pay clause, "
            "or compulsory deductible found. The insurer appears to cover 100% of your "
            "approved bill with no mandatory contribution from you at the hospital."
        )

    # FER catastrophic
    if is_catastrophic:
        red_flags.append(
            "Your co-payment cost is dangerously high compared to your income. "
            "The World Health Organisation considers this level of out-of-pocket spending "
            "'financially catastrophic' — it can push families into debt."
        )

    # Room rent cap
    if has_room_rent_cap:
        deduction_pct = rr_deduction["deduction_pct"]
        red_flags.append(
            f"Room Rent is capped at ₹{rr_cap:,}/day. "
            f"If you stay in a room that costs more (which is standard in most good hospitals), "
            f"the insurer will cut ALL your charges proportionally — not just the room rent. "
            f"This means your doctor fees, medicines, and tests get reduced too. "
            f"On a ₹{AVG_BILL_DAILY:,} hospital bill, you could lose {deduction_pct:.0%} of your reimbursement. "
            f"This is one of the most common hidden traps in Indian health insurance."
        )
    else:
        strengths.append(
            "No Room Rent limit: You can choose any room — private, deluxe, or AC — "
            "without any penalty on your other hospital charges."
        )

    # Pre-existing waiting period
    if pre_existing_w > 36:
        years = pre_existing_w // 12
        red_flags.append(
            f"Your existing health conditions (diabetes, BP, thyroid, etc.) are NOT covered "
            f"for {pre_existing_w} months ({years} year{'s' if years > 1 else ''}). "
            f"If you are hospitalised for any pre-existing illness during this period, "
            f"you pay the entire bill yourself. Your financial exposure during this gap is {format_inr(wpre_value)}."
        )
    elif pre_existing_w <= 24:
        strengths.append(
            f"Pre-existing conditions are covered after just {pre_existing_w} months. "
            f"The industry standard is 3–4 years — this policy is significantly better."
        )

    # CRP — compound rejection probability
    if crp_value > 0.40:
        red_flags.append(
            f"High chance of claim rejection: Based on this policy's terms, "
            f"there is a {crp_value:.0%} chance that at least one of your claims gets rejected "
            f"over the next 5 years. The industry average rejection rate is just 6% per year."
        )

    # CAS — sum insured adequacy
    hospitalizations_covered = int(sum_insured / avg_hosp_cost)
    if cas_score < 60:
        red_flags.append(
            f"Your coverage of {format_inr(sum_insured)} may not be enough. "
            f"It covers only {hospitalizations_covered} average hospitalizations. "
            f"A single serious illness — cancer, cardiac surgery, or a major accident — "
            f"can easily cost ₹5–10 lakhs in a city hospital."
        )
    elif cas_score >= 80:
        strengths.append(
            f"Good coverage amount: {format_inr(sum_insured)} is enough to cover "
            f"{hospitalizations_covered} average hospitalizations. "
            f"You are well-protected against most medical emergencies."
        )

    # Restoration benefit
    if not has_restoration:
        red_flags.append(
            f"No Sum Restoration: If your full coverage of {format_inr(sum_insured)} is used up "
            f"in one hospitalization, you have zero insurance left for the rest of that year. "
            f"A second health emergency in the same year would be entirely out of your pocket."
        )
    else:
        strengths.append(
            f"Sum Restoration included: Even if your full {format_inr(sum_insured)} coverage "
            f"is used up in one hospital stay, it automatically refills for the next emergency "
            f"in the same year — at no extra cost to you."
        )

    # ICU cap
    if icu_limit != "No Limit":
        red_flags.append(
            "ICU charges are limited by this policy. "
            "Real ICU costs in Indian hospitals run ₹15,000–₹30,000 per day. "
            "If your bill exceeds this cap, you pay the difference for every single day "
            "you are in the ICU — which can add up to lakhs."
        )

    # NCB
    if ncb_rate_pct > 0:
        strengths.append(
            f"No-Claim Bonus of {int(ncb_rate_pct)}% per year: "
            f"Every year you stay healthy and do not claim, your coverage increases by {int(ncb_rate_pct)}% — free. "
            f"Over 5 claim-free years, your coverage could grow from {format_inr(sum_insured)} to {format_inr(ncb_5yr)}."
        )

    # OPD
    if has_opd:
        strengths.append(
            "OPD covered: Doctor consultations, lab tests, and medicines outside the hospital "
            "are also reimbursed — not just emergencies and surgeries. This saves real money on everyday healthcare."
        )

    # Deductible
    if deductible > 0:
        red_flags.append(
            f"Compulsory Deductible of {format_inr(deductible)}: "
            f"You must pay the first {format_inr(deductible)} of every claim yourself "
            f"before the insurance company pays anything. This is non-negotiable."
        )

    # ------------------------------------------------------------------
    # 5. Risk level
    # ------------------------------------------------------------------
    if final_score >= 65:
        risk_level = "High Risk — Not Recommended"
        color = "#EF4444"
    elif final_score >= 40:
        risk_level = "Moderate Risk — Review Carefully"
        color = "#F59E0B"
    else:
        risk_level = "Low Risk — Recommended"
        color = "#10B981"

    # ------------------------------------------------------------------
    # 6. Data quality warnings
    # ------------------------------------------------------------------
    doc_type = data.get("_doc_type", "unknown")

    if doc_type == "wording":
        red_flags.insert(0,
            "⚠️ You uploaded a Policy Wording document (the general terms & conditions booklet). "
            "This does NOT contain your personal sum insured or premium — those are in your Policy Schedule "
            "(a short 2–4 page document with your name and policy number on it). "
            "Please upload your Policy Schedule for a complete and accurate analysis. "
            "The clauses below (waiting periods, exclusions, room rent) have been extracted from the wording and are valid."
        )
    elif len(defaults_used) >= 2:
        if doc_type == "combined":
            red_flags.insert(0,
                "⚠️ Sum insured and premium could not be found in either uploaded document. "
                "The analysis uses estimated national averages for these fields. "
                "Check that your Policy Schedule PDF is the personalised document with your name and policy number on it."
            )
        else:
            red_flags.insert(0,
                "⚠️ Some key details could not be read from your PDF. "
                "The analysis uses estimated values for missing fields. "
                "For accurate results, upload the Policy Schedule — the short 2–4 page document with your name and policy number."
            )

    # ------------------------------------------------------------------
    # 7. Assemble response
    # ------------------------------------------------------------------
    return {
        "score": int(round(final_score)),
        "risk_level": risk_level,
        "indicator_color": color,
        "red_flags": red_flags,
        "strengths": strengths,
        "policy_summary": data,
        "oop_5yr_formatted": format_oop(oop_total),
        "copay_analysis": copay_analysis,
        "formula_breakdown": {
            "ev": round(ev_value, 2),
            "fer": round(fer_value, 4),
            "crp": round(crp_value, 4),
            "nbv": round(nbv_value, 2),
            "cas": round(cas_score, 2),
            "per": round(per_value, 2) if per_value is not None else None,
            "ncb_5yr": round(ncb_5yr, 2),
            "break_even": round(break_even, 2) if break_even is not None else None,
            "wpre": round(wpre_value, 2),
            "room_rent_deduction_pct": rr_deduction["deduction_pct"],
            "composite_quality": round(composite, 2),
            "sds_quality": round(sds_quality, 2),
            "risk_pts_raw": round(risk_pts, 2),
        },
        "defaults_used": defaults_used,
    }
