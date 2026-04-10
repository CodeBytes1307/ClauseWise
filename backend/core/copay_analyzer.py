"""
ClauseWise Co-pay Risk Analyzer.

Computes a normalized co-pay risk schema from three sources:
  1. Explicit co-pay clause (base %)
  2. Hidden/conditional co-pay (room rent proportional deduction, age-based,
     non-network, zone mismatch, disease-specific, AYUSH, maternity, cataract)
  3. Deductible risk (compulsory deductible as a % of sum insured over 5 years)

All inputs come from the extraction dict produced by extractor.py.
No I/O — pure function.
"""

from .formulas import (
    _parse_room_rent,
    room_rent_proportional_deduction,
    DEFAULT_ROOM_RENT_DAILY,
    AVG_BILL_DAILY,
)


def analyze_copay(data: dict) -> dict:
    """
    Returns:
    {
        explicitCopayPercent : float   — base co-pay % from policy (0 if none)
        hiddenCopayRisk      : float   — 0-100 score from conditional/implicit sources
        deductibleRisk       : float   — 0-100 score from compulsory deductible
        confidence           : float   — 0-1, how many signals were explicitly found
        finalCopayScore      : float   — 0-100 weighted composite
        explanation          : list[str] — plain-English findings for each active risk
    }
    """
    sum_insured = float(data.get("sum_insured") or 500_000)
    user_age    = int(data.get("_age") or 0)
    pre_existing = (data.get("_pre_existing_conditions") or "").lower().strip()

    explanation: list[str] = []
    confidence_pts = 0.0  # accumulate, cap at 1.0

    # ------------------------------------------------------------------
    # 1. Explicit co-pay
    # ------------------------------------------------------------------
    raw_copay = data.get("co_payment")
    explicit_pct = float(raw_copay) if raw_copay is not None else 0.0
    if raw_copay is not None:
        confidence_pts += 0.30
        if explicit_pct > 0:
            explanation.append(
                f"Explicit co-payment of {int(explicit_pct)}%: you pay {int(explicit_pct)}% of every "
                f"approved hospital bill from your own pocket — even after insurance kicks in."
            )

    # ------------------------------------------------------------------
    # 2. Conditional / hidden co-pay sources
    # ------------------------------------------------------------------
    cond: dict = data.get("conditional_copay") or {}
    if any(v is not None for v in cond.values()):
        confidence_pts += 0.20

    hidden_components: list[float] = []

    # 2a. Room rent cap → proportional deduction (IRDAI rule)
    room_rent_limit = data.get("room_rent_limit", "No Limit")
    cap = _parse_room_rent(room_rent_limit)
    if cap is not None:
        confidence_pts += 0.25
        rr = room_rent_proportional_deduction(
            actual_room_rent=DEFAULT_ROOM_RENT_DAILY,
            covered_room_rent=cap,
            total_bill=AVG_BILL_DAILY,
        )
        rr_effective_pct = rr["deduction_pct"] * 100
        if rr_effective_pct > 0:
            hidden_components.append(rr_effective_pct)
            explanation.append(
                f"Room rent cap of ₹{cap:,}/day triggers IRDAI proportional deduction: "
                f"ALL bill components (doctor fees, medicines, tests) are cut by {rr_effective_pct:.1f}% "
                f"when you choose a room above the cap — an implicit co-pay equivalent."
            )

    # 2b. Age-based co-pay
    ab = cond.get("age_based")
    if ab and ab.get("copay_pct"):
        ab_pct       = float(ab["copay_pct"])
        threshold    = int(ab.get("threshold_age") or 60)
        if user_age > 0:
            if user_age >= threshold:
                weight = 1.0
                timing = f"ACTIVE — your age ({user_age}) is at or above the threshold ({threshold})"
            elif user_age >= threshold - 5:
                weight = 0.70
                timing = f"triggers within 5 years (threshold age: {threshold})"
            else:
                weight = 0.20
                timing = f"future risk (threshold age: {threshold}; your current age: {user_age})"
        else:
            weight = 0.40   # unknown age — moderate default
            timing = f"threshold age: {threshold} (your age not provided)"
        hidden_components.append(ab_pct * weight)
        explanation.append(
            f"Age-based co-pay of {int(ab_pct)}%: {timing}. "
            f"Effective weighted contribution: {ab_pct * weight:.1f}%."
        )

    # 2c. Non-network hospital co-pay
    nn_pct = cond.get("non_network")
    if nn_pct:
        # ~40% empirical likelihood of hitting a non-network hospital in an emergency
        weight = 0.40
        hidden_components.append(float(nn_pct) * weight)
        explanation.append(
            f"Non-network co-pay of {int(nn_pct)}%: Indian cashless networks cover ~60-70% of hospitals. "
            f"In an emergency you may have no choice — estimated effective contribution: "
            f"{float(nn_pct) * weight:.1f}%."
        )

    # 2d. Zone / city-class mismatch co-pay
    zone_pct = cond.get("zone_mismatch")
    if zone_pct:
        weight = 0.25
        hidden_components.append(float(zone_pct) * weight)
        explanation.append(
            f"Zone mismatch co-pay of {int(zone_pct)}%: applies if you are treated in a city "
            f"outside your registered zone. Effective weighted contribution: {float(zone_pct) * weight:.1f}%."
        )

    # 2e. Disease-specific co-pay
    ds_pct = cond.get("disease_specific")
    if ds_pct:
        weight = 0.50 if pre_existing else 0.15
        hidden_components.append(float(ds_pct) * weight)
        suffix = (
            " — elevated risk given your reported pre-existing conditions."
            if pre_existing else "."
        )
        explanation.append(
            f"Disease-specific co-pay of {int(ds_pct)}%: applies to listed conditions{suffix} "
            f"Effective weighted contribution: {float(ds_pct) * weight:.1f}%."
        )

    # 2f. AYUSH treatment co-pay
    ayush_pct = cond.get("ayush")
    if ayush_pct:
        weight = 0.10
        hidden_components.append(float(ayush_pct) * weight)
        explanation.append(
            f"AYUSH co-pay of {int(ayush_pct)}%: applies if you use Ayurveda, Yoga, Unani, "
            f"Siddha, or Homeopathy treatment. Low typical trigger rate."
        )

    # 2g. Maternity co-pay
    mat_pct = cond.get("maternity")
    if mat_pct:
        weight = 0.15
        hidden_components.append(float(mat_pct) * weight)
        explanation.append(
            f"Maternity co-pay of {int(mat_pct)}%: applies to delivery and related claims. "
            f"Effective weighted contribution: {float(mat_pct) * weight:.1f}%."
        )

    # 2h. Cataract surgery co-pay
    cat_pct = cond.get("cataract")
    if cat_pct:
        weight = 0.30 if user_age >= 50 else 0.10
        hidden_components.append(float(cat_pct) * weight)
        age_note = " — elevated risk at your age." if user_age >= 50 else "."
        explanation.append(
            f"Cataract co-pay of {int(cat_pct)}%: applies to cataract surgery{age_note} "
            f"Effective weighted contribution: {float(cat_pct) * weight:.1f}%."
        )

    # Normalise: sum of effective %s → 0-100 risk score
    # Anchor: 50% cumulative effective hidden co-pay = max risk (score 100)
    hidden_total = sum(hidden_components)
    hidden_copay_risk = min(100.0, hidden_total * 2.0)

    # ------------------------------------------------------------------
    # 3. Deductible risk
    # ------------------------------------------------------------------
    deductible = float(data.get("deductible") or 0)
    if deductible >= 0 and data.get("deductible") is not None:
        confidence_pts += 0.15

    deductible_risk = 0.0
    if deductible > 0:
        # Scale: deductible / sum_insured × 100 × 6 (5-year, ~1 claim/yr amplifier)
        ded_ratio = deductible / sum_insured
        deductible_risk = min(100.0, ded_ratio * 100.0 * 6.0)
        explanation.append(
            f"Compulsory deductible of ₹{int(deductible):,}: you pay this on EVERY claim "
            f"before the insurer pays anything. That is {ded_ratio:.1%} of your sum insured "
            f"per claim — adds up significantly over a 5-year horizon."
        )

    # ------------------------------------------------------------------
    # 4. Confidence
    # ------------------------------------------------------------------
    if float(sum_insured) > 0:
        confidence_pts += 0.10
    confidence = round(min(1.0, confidence_pts), 2)

    # ------------------------------------------------------------------
    # 5. Final composite score
    # ------------------------------------------------------------------
    # Explicit: scale so 25% copay = 100 risk (aggressive but fair)
    explicit_score = min(100.0, explicit_pct * 4.0)

    final_score = min(100.0,
        0.40 * explicit_score +
        0.35 * hidden_copay_risk +
        0.25 * deductible_risk
    )

    # ------------------------------------------------------------------
    # 6. Realistic floor — even clean policies carry residual risk
    #    from consumables, OPD gaps, non-admissible items, and
    #    claim-timing disputes that the formula cannot model.
    # ------------------------------------------------------------------
    COPAY_RESIDUAL_FLOOR = 5.0   # minimum score regardless of what was extracted
    final_score = max(final_score, COPAY_RESIDUAL_FLOOR)

    if not explanation:
        explanation.append(
            "No explicit co-pay, conditional co-pay clauses, room rent cap, or compulsory "
            "deductible detected in the extracted text. A residual risk floor of 5/100 is "
            "applied — consumables, OPD costs, and claim-timing gaps are never fully eliminated."
        )

    return {
        "explicitCopayPercent": round(explicit_pct, 2),
        "hiddenCopayRisk":      round(hidden_copay_risk, 2),
        "deductibleRisk":       round(deductible_risk, 2),
        "confidence":           confidence,
        "finalCopayScore":      round(final_score, 2),
        "explanation":          explanation,
    }
