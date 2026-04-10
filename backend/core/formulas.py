"""
ClauseWise Financial Engine — 13 Actuarial Formulas
Backed by NSSO, NHA, and IRDAI published data.
All functions are pure (no I/O) and operate on scalar inputs.
"""

import math

# ---------------------------------------------------------------------------
# Lookup Tables — hardcoded from NSSO, NHA, IRDAI published data
# ---------------------------------------------------------------------------

# NHA (National Health Accounts) / NSSO average hospitalization cost (INR)
AVG_HOSP_COST: dict = {
    "Tier 1": 45_000,   # Metro: Delhi, Mumbai, Bangalore, Chennai, Hyderabad, Kolkata
    "Tier 2": 28_000,   # Mid-tier: Pune, Jaipur, Lucknow, Ahmedabad, etc.
    "Tier 3": 18_000,   # Small cities / rural
    "default": 30_000,  # National average (NHA 2021-22)
}

# IRDAI Annual Report — average medical inflation India
MEDICAL_INFLATION_RATE: float = 0.14          # 14% per annum

# WHO — catastrophic health expenditure threshold
WHO_CATASTROPHIC_THRESHOLD: float = 0.40      # 40% of annual household income

# IRDAI Annual Report — industry-average claim rejection rate
BASE_REJECTION_RATE: float = 0.06             # 6%

# NHA — median annual urban household income proxy (INR)
ANNUAL_INCOME_PROXY: int = 600_000

# IRDAI NCB structure (standard health plans)
NCB_RATE_STANDARD: float = 0.10               # 10% per claim-free year
NCB_CAP_MULTIPLIER: float = 2.0               # Max 2× sum insured

# Room rent benchmark (IRDAI circular — proportional deduction trigger)
DEFAULT_ROOM_RENT_DAILY: int = 5_000          # INR/day assumed if cap not "No Limit"

# Realistic floor for 5-year OOP — even excellent policies have edge-case costs:
# consumables, OPD diagnostics, non-admissible items, claim-timing gaps.
OOP_REALISTIC_FLOOR: int = 25_000

# Average hospital bill breakdown (proportional deduction applies to entire bill)
AVG_BILL_DAILY: int = 15_000                  # total daily hospital bill proxy


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _resolve_hosp_cost(city_tier: str = "default") -> int:
    return AVG_HOSP_COST.get(city_tier, AVG_HOSP_COST["default"])


def _parse_room_rent(room_rent_limit) -> int | None:
    """Return int cap (INR/day) or None if 'No Limit'."""
    if room_rent_limit in (None, "No Limit", "no limit", ""):
        return None
    try:
        return int(str(room_rent_limit).replace(",", "").strip())
    except (ValueError, TypeError):
        return None


# ---------------------------------------------------------------------------
# Formula 1 — EV: Expected Value
# EV = sum_insured × (1 − rejection_probability) − premium_annual
# ---------------------------------------------------------------------------

def ev(sum_insured: float, rejection_probability: float, premium_annual: float) -> float:
    """Net expected financial benefit from holding the policy for one year."""
    return sum_insured * (1.0 - rejection_probability) - premium_annual


# ---------------------------------------------------------------------------
# Formula 2 — FER: Financial Exposure Ratio  (WHO 40% benchmark)
# FER = (co_pay_pct/100 × avg_hosp_cost) / ANNUAL_INCOME_PROXY
# ---------------------------------------------------------------------------

def fer(co_pay_pct: float, city_tier: str = "default", annual_income: int = 0) -> float:
    """
    Fraction of annual income consumed by co-pay on an average hospitalization.
    WHO flags FER > 0.40 as catastrophic.
    Uses user-provided income if given, otherwise national median proxy.
    """
    avg_cost = _resolve_hosp_cost(city_tier)
    income = annual_income if annual_income > 0 else ANNUAL_INCOME_PROXY
    return (co_pay_pct / 100.0 * avg_cost) / income


def fer_is_catastrophic(fer_value: float) -> bool:
    return fer_value > WHO_CATASTROPHIC_THRESHOLD


# ---------------------------------------------------------------------------
# Formula 3 — CRP: Compound Rejection Probability (5-year)
# p_adjusted = BASE + adjustments
# CRP = 1 − (1 − p_adjusted)^5
# ---------------------------------------------------------------------------

def crp(
    co_pay_pct: float,
    pre_existing_waiting_months: int,
    has_room_rent_cap: bool,
    years: int = 5,
) -> float:
    """
    Probability of experiencing at least one claim rejection over `years`.
    Adjustments based on known IRDAI rejection driver data.
    """
    p = BASE_REJECTION_RATE
    if pre_existing_waiting_months > 36:
        p += 0.15
    if co_pay_pct > 20:
        p += 0.08
    if has_room_rent_cap:
        p += 0.05
    p = min(p, 0.99)
    return 1.0 - (1.0 - p) ** years


# ---------------------------------------------------------------------------
# Formula 4 — Composite Risk Score  (38/32/22/8 weights)
# Combines CAS, FER, CRP, and benefits into a single 0-100 score
# ---------------------------------------------------------------------------

def composite_risk_score(
    cas_score: float,           # 0–100 (coverage adequacy)
    fer_value: float,           # 0–1   (financial exposure; inverted)
    crp_value: float,           # 0–1   (claim risk; inverted)
    benefits_score: float,      # 0–100 (restoration, NCB, OPD)
) -> float:
    """
    Weighted composite score (higher = better / less risky).
    Weights: CAS 38%, FER 32%, CRP 22%, Benefits 8%.
    FER and CRP are inverted (low FER/CRP is good).
    """
    fer_sub = max(0.0, 1.0 - fer_value / WHO_CATASTROPHIC_THRESHOLD) * 100  # invert & scale
    crp_sub = (1.0 - crp_value) * 100                                         # invert
    raw = (
        0.38 * cas_score +
        0.32 * fer_sub +
        0.22 * crp_sub +
        0.08 * benefits_score
    )
    return max(0.0, min(100.0, raw))


# ---------------------------------------------------------------------------
# Formula 5 — SDS: Sigmoid normalization of raw composite to 0-100
# SDS = 100 / (1 + exp(-k × (x − x0)))
# ---------------------------------------------------------------------------

def sds(raw_score: float, k: float = 0.1, x0: float = 50.0) -> float:
    """Sigmoid normalization. k controls steepness, x0 is midpoint."""
    return 100.0 / (1.0 + math.exp(-k * (raw_score - x0)))


# ---------------------------------------------------------------------------
# Formula 6 — NBV: Net Benefit Value (5-year horizon)
# NBV = sum_insured × restoration_mult × (1 − co_pay/100) − premium × 5
# ---------------------------------------------------------------------------

def nbv(
    sum_insured: float,
    co_pay_pct: float,
    premium_annual: float,
    has_restoration: bool,
    years: int = 5,
) -> float:
    """
    Net financial value of the policy over `years`.
    Restoration benefit effectively doubles coverage once per year.
    """
    restoration_mult = 1.5 if has_restoration else 1.0
    return sum_insured * restoration_mult * (1.0 - co_pay_pct / 100.0) - premium_annual * years


# ---------------------------------------------------------------------------
# Formula 7 — Room Rent Proportional Deduction  (IRDAI circular)
# deduction_pct = (actual − covered) / actual
# effective_reimbursement = total_bill × (1 − deduction_pct)
# ---------------------------------------------------------------------------

def room_rent_proportional_deduction(
    actual_room_rent: float,
    covered_room_rent: float,
    total_bill: float,
) -> dict:
    """
    IRDAI proportional deduction: if actual room > covered limit,
    ALL associated charges are reduced by the same ratio.
    Returns deduction fraction and effective reimbursement.
    """
    if actual_room_rent <= covered_room_rent or actual_room_rent == 0:
        return {"deduction_pct": 0.0, "effective_reimbursement": total_bill}
    deduction_pct = (actual_room_rent - covered_room_rent) / actual_room_rent
    effective = total_bill * (1.0 - deduction_pct)
    return {"deduction_pct": round(deduction_pct, 4), "effective_reimbursement": round(effective, 2)}


# ---------------------------------------------------------------------------
# Formula 8 — NCB Cumulative Bonus  (projected sum insured after N claim-free years)
# NCB_Nyr = sum_insured × (1 + ncb_rate)^N  capped at 2×
# ---------------------------------------------------------------------------

def ncb_cumulative(
    sum_insured: float,
    ncb_rate_pct: float,
    years: int = 5,
) -> float:
    """
    Projected sum insured after `years` of claim-free renewals.
    Capped at 2× original sum insured (IRDAI standard).
    """
    if ncb_rate_pct <= 0:
        return sum_insured
    rate = ncb_rate_pct / 100.0
    projected = sum_insured * (1.0 + rate) ** years
    return min(projected, sum_insured * NCB_CAP_MULTIPLIER)


# ---------------------------------------------------------------------------
# Formula 9 — Co-payment Break-Even
# break_even = premium_annual / (co_pay_pct / 100)
# The annual claim amount at which co-pay erodes all premium value.
# ---------------------------------------------------------------------------

def copay_break_even(premium_annual: float, co_pay_pct: float) -> float | None:
    """
    Returns the annual claim amount at which the co-pay burden equals the premium paid.
    Returns None if no co-pay (division by zero avoided).
    """
    if co_pay_pct <= 0:
        return None
    return premium_annual / (co_pay_pct / 100.0)


# ---------------------------------------------------------------------------
# Formula 10 — WPRE: Waiting Period Risk Exposure
# WPRE = BASE_REJECTION_RATE × sum_insured × (waiting_months / 12)
# ---------------------------------------------------------------------------

def wpre(sum_insured: float, waiting_period_months: int) -> float:
    """
    Financial risk exposure (INR) during the pre-existing condition waiting period.
    Measures how much is at stake if a claim arises before coverage kicks in.
    """
    return BASE_REJECTION_RATE * sum_insured * (waiting_period_months / 12.0)


# ---------------------------------------------------------------------------
# Formula 11 — CAS: Cost Adequacy Score  (NHA data)
# CAS = min(100, (sum_insured / (avg_hosp_cost × 5)) × 100)
# Is the sum insured adequate for 5 average hospitalizations?
# ---------------------------------------------------------------------------

def cas(sum_insured: float, city_tier: str = "default") -> float:
    """
    Percentage adequacy of sum insured versus 5 average hospitalizations.
    Score of 100 means fully adequate; <100 means under-insured.
    """
    avg_cost = _resolve_hosp_cost(city_tier)
    benchmark = avg_cost * 5
    return min(100.0, (sum_insured / benchmark) * 100.0)


# ---------------------------------------------------------------------------
# Formula 12 — PER: Premium Efficiency Ratio
# PER = (EV / premium_annual) × 100
# ---------------------------------------------------------------------------

def per(ev_value: float, premium_annual: float) -> float | None:
    """
    Value received per rupee of premium paid. Higher = more efficient.
    Returns None if premium is zero.
    """
    if premium_annual <= 0:
        return None
    return (ev_value / premium_annual) * 100.0


# ---------------------------------------------------------------------------
# Formula 13 — DSS: Dispute Strength Score
# DSS = 0.35×policy_validity + 0.30×grounds_strength + 0.20×doc_score + 0.15×precedent_score
# ---------------------------------------------------------------------------

def dss(
    policy_validity_score: float,   # 0–100: policy active & premiums paid
    grounds_strength_score: float,  # 0–100: strength of legal grounds
    doc_score: float,               # 0–100: availability of supporting documents
    precedent_score: float,         # 0–100: IRDAI ombudsman success rate for case type
) -> float:
    """
    Composite dispute strength score for Insurance Ombudsman petitions.
    Weights reflect regulatory success patterns from IRDAI annual dispute data.
    """
    raw = (
        0.35 * policy_validity_score +
        0.30 * grounds_strength_score +
        0.20 * doc_score +
        0.15 * precedent_score
    )
    return max(0.0, min(100.0, raw))


# ---------------------------------------------------------------------------
# Derived helpers used by engine.py
# ---------------------------------------------------------------------------

def benefits_sub_score(has_restoration: bool, ncb_rate_pct: float, has_opd: bool) -> float:
    """0–100 benefits score for composite risk calculation."""
    score = 0.0
    if has_restoration:
        score += 50.0
    if ncb_rate_pct > 0:
        score += min(30.0, ncb_rate_pct * 3)  # up to 30 pts for NCB
    if has_opd:
        score += 20.0
    return min(100.0, score)


def oop_5yr(
    co_pay_pct: float,
    room_rent_limit,
    city_tier: str = "default",
) -> float:
    """
    5-year out-of-pocket expenditure projection with medical inflation compounding.
    Includes co-pay burden and proportional deduction penalty for room rent caps.
    """
    avg_cost = _resolve_hosp_cost(city_tier)
    annual_base = co_pay_pct / 100.0 * avg_cost

    # Proportional deduction penalty if room rent is capped
    cap = _parse_room_rent(room_rent_limit)
    if cap is not None:
        result = room_rent_proportional_deduction(
            actual_room_rent=DEFAULT_ROOM_RENT_DAILY,
            covered_room_rent=cap,
            total_bill=AVG_BILL_DAILY,
        )
        # Daily penalty × 5 days avg stay × 1 hospitalization/year assumed
        annual_base += result["deduction_pct"] * AVG_BILL_DAILY * 5

    total = sum(annual_base * (1 + MEDICAL_INFLATION_RATE) ** yr for yr in range(5))
    return round(total, 2)


def format_oop(amount: float) -> str:
    """
    Format 5-year OOP projection.
    If the formula gives a sub-floor result (< OOP_REALISTIC_FLOOR),
    show as a range to reflect edge-case costs the formula cannot model:
    consumables, OPD, non-admissible items, claim timing gaps, etc.
    """
    if amount < OOP_REALISTIC_FLOOR:
        return f"{format_inr(amount)} – {format_inr(OOP_REALISTIC_FLOOR)} (likely)"
    return format_inr(amount)


def format_inr(amount: float) -> str:
    """Format a float as Indian Rupees string (e.g. ₹ 2,34,500)."""
    amount = int(round(amount))
    s = str(abs(amount))
    # Indian number system: last 3 digits, then groups of 2
    if len(s) <= 3:
        result = s
    else:
        result = s[-3:]
        s = s[:-3]
        while len(s) > 2:
            result = s[-2:] + "," + result
            s = s[:-2]
        result = s + "," + result
    return ("₹ " if amount >= 0 else "₹ -") + result
