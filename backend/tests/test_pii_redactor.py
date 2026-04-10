"""
Tests for core/pii_redactor.py
===============================
Covers 10 realistic rejection-letter samples + 5 policy-schedule snippets.

Run with:
    cd backend
    python -m pytest tests/test_pii_redactor.py -v
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from core.pii_redactor import redact_pii, restore_pii, restore_petition_pii


# ─────────────────────────────────────────────────────────────────────────────
# Helper
# ─────────────────────────────────────────────────────────────────────────────

def assert_redacted(text: str, should_contain: list[str], should_not_contain: list[str]):
    """Run redact_pii and assert presence/absence of substrings in sanitized output."""
    result = redact_pii(text)
    for token in should_contain:
        assert token in result.sanitized_text, (
            f"Expected '{token}' in sanitized text.\nGot: {result.sanitized_text}"
        )
    for token in should_not_contain:
        assert token not in result.sanitized_text, (
            f"Expected '{token}' to be REMOVED from sanitized text.\nGot: {result.sanitized_text}"
        )
    return result


# ─────────────────────────────────────────────────────────────────────────────
# 10 Rejection-letter samples
# ─────────────────────────────────────────────────────────────────────────────

class TestRejectionLetters:

    def test_rl_01_ped_with_name_and_phone(self):
        """Classic PED rejection — contains insured name, phone, policy number."""
        text = (
            "Dear Mr. Ramesh Kumar Sharma, your claim for cataract surgery has been "
            "rejected. The condition was pre-existing as per your medical history. "
            "Policy No: P/190034567. For queries call 9876543210."
        )
        result = assert_redacted(
            text,
            should_contain=["cataract surgery", "pre-existing", "rejected"],
            should_not_contain=["Ramesh Kumar Sharma", "9876543210", "P/190034567"],
        )
        assert result.redaction_count >= 3
        assert "[NAME_1]" in result.sanitized_text
        assert "[PHONE_1]" in result.sanitized_text
        assert "[POLICY_ID_1]" in result.sanitized_text

    def test_rl_02_waiting_period_with_email(self):
        """Waiting period rejection — contains email and DOB."""
        text = (
            "This is to inform Mrs. Priya Mehta (DOB: 15/06/1980) that your claim "
            "dated 10/01/2024 for knee replacement has been repudiated as the "
            "24-month waiting period was not completed. "
            "Kindly write to us at complaints@starhealth.in."
        )
        result = assert_redacted(
            text,
            should_contain=["knee replacement", "24-month waiting period", "repudiated"],
            should_not_contain=["Priya Mehta", "15/06/1980", "complaints@starhealth.in"],
        )
        # Treatment date "10/01/2024" should be preserved (not a DOB)
        assert "10/01/2024" in result.sanitized_text, (
            "Treatment date should NOT be redacted — needed for waiting period logic"
        )

    def test_rl_03_non_disclosure_with_aadhaar(self):
        """Non-disclosure rejection — contains Aadhaar number."""
        text = (
            "We regret to inform Mr. Vikram Anand Joshi that claim CLM/2024/00893 "
            "is rejected due to non-disclosure of diabetes at policy inception. "
            "Aadhaar: 1234 5678 9012."
        )
        result = assert_redacted(
            text,
            should_contain=["non-disclosure", "diabetes", "rejected"],
            should_not_contain=["Vikram Anand Joshi", "1234 5678 9012", "CLM/2024/00893"],
        )
        assert "[AADHAAR_1]" in result.sanitized_text
        # Claim ID may be tagged as CLAIM_ID or POLICY_ID — either is correct
        redacted_ids = {"[CLAIM_ID_1]", "[POLICY_ID_1]"}
        assert any(tag in result.sanitized_text for tag in redacted_ids)

    def test_rl_04_room_rent_dispute_with_pan(self):
        """Room rent dispute — contains PAN card number."""
        text = (
            "Claim for Smt. Anita Devi Pillai has been partially settled. "
            "Room rent deduction applied as per policy sub-limit (₹3,000/day). "
            "PAN: ABCDE1234F. Contact member ID MEM/2023/00456."
        )
        result = assert_redacted(
            text,
            should_contain=["Room rent deduction", "₹3,000/day", "partially settled"],
            should_not_contain=["Anita Devi Pillai", "ABCDE1234F", "MEM/2023/00456"],
        )
        assert "[PAN_1]" in result.sanitized_text

    def test_rl_05_documentation_with_address(self):
        """Documentation rejection — contains home address."""
        text = (
            "Dear policyholder, your reimbursement claim has been put on hold "
            "due to missing discharge summary. Please send documents to our office "
            "at Flat No. 304, Sunshine Apartments, Andheri West, Mumbai. "
            "The claim amount of ₹85,000 remains pending."
        )
        result = assert_redacted(
            text,
            should_contain=["missing discharge summary", "₹85,000", "reimbursement claim"],
            should_not_contain=["Flat No. 304, Sunshine Apartments"],
        )
        assert "[ADDRESS_1]" in result.sanitized_text

    def test_rl_06_fraud_allegation_plain_language(self):
        """Fraud rejection — plain language from frustrated user, no titles."""
        text = (
            "They said my husband filed a fake bill. His name is Suresh Babu and "
            "they are accusing him of fraud. I am so upset. "
            "Call me on 8765432109 to discuss."
        )
        result = assert_redacted(
            text,
            should_contain=["fraud", "fake bill", "upset"],
            should_not_contain=["Suresh Babu", "8765432109"],
        )
        # "my husband" context should have triggered NAME redaction
        assert "[NAME_1]" in result.sanitized_text

    def test_rl_07_cashless_denial_with_uhid(self):
        """Cashless denial — contains hospital UHID."""
        text = (
            "Pre-authorisation for cashless treatment at Apollo Hospital has been "
            "denied. UHID A20240018765. The treatment for gallbladder stones is "
            "not covered under the current network arrangement."
        )
        result = assert_redacted(
            text,
            should_contain=["cashless treatment", "gallbladder stones", "denied"],
            should_not_contain=["UHID A20240018765"],
        )
        assert "[UHID_1]" in result.sanitized_text

    def test_rl_08_sub_limit_claim_with_policy_id(self):
        """Sub-limit dispute — policy ID in common format."""
        text = (
            "Dear Dr. Kavitha Rajan, your claim under policy NI-20012345678 for "
            "cataract procedure has been capped at ₹40,000 as per policy sub-limit. "
            "The billed amount of ₹72,000 exceeds the allowed limit."
        )
        result = assert_redacted(
            text,
            should_contain=["cataract procedure", "₹40,000", "₹72,000", "sub-limit"],
            should_not_contain=["Kavitha Rajan", "NI-20012345678"],
        )
        assert "[NAME_1]" in result.sanitized_text
        assert "[POLICY_ID_1]" in result.sanitized_text

    def test_rl_09_late_filing_with_email_and_phone(self):
        """Late filing — multiple contact details."""
        text = (
            "The claim by the insured Mohan Lal Gupta was filed 45 days after "
            "discharge, exceeding the 30-day intimation window. "
            "For appeals: appeals@hdfcergo.com or 1800 266 0700."
        )
        result = assert_redacted(
            text,
            should_contain=["45 days", "30-day intimation window", "appeals"],
            should_not_contain=["Mohan Lal Gupta", "appeals@hdfcergo.com"],
        )
        assert "[NAME_1]" in result.sanitized_text
        assert "[EMAIL_1]" in result.sanitized_text

    def test_rl_10_amount_mismatch_with_all_pii(self):
        """Partial settlement — multiple PII types in one message."""
        text = (
            "Mr. Arun Prakash Nair (PAN: NAIRP1234A, Aadhaar: 9876 5432 1098) "
            "has been paid ₹1,20,000 against a claim of ₹2,50,000. "
            "Policy: HDFC/HL/9900012345. "
            "Queries: 9988776655 or nair.arun@gmail.com. "
            "Address: Plot No. 22, MG Road, Bengaluru. PIN code: 560001."
        )
        result = assert_redacted(
            text,
            should_contain=["₹1,20,000", "₹2,50,000"],
            should_not_contain=[
                "Arun Prakash Nair",
                "NAIRP1234A",
                "9876 5432 1098",
                "9988776655",
                "nair.arun@gmail.com",
                "HDFC/HL/9900012345",
                "Plot No. 22",
            ],
        )
        assert result.redaction_count >= 6


# ─────────────────────────────────────────────────────────────────────────────
# 5 Policy-schedule snippets
# ─────────────────────────────────────────────────────────────────────────────

class TestPolicyScheduleSnippets:

    def test_ps_01_basic_schedule_header(self):
        """Typical policy schedule header with insured details."""
        text = (
            "POLICY SCHEDULE\n"
            "Insured Name    : Rajesh Subramaniam\n"
            "Date of Birth   : 22/09/1975\n"
            "Policy Number   : NI/2023/00123456\n"
            "Sum Insured     : ₹5,00,000\n"
            "Premium         : ₹12,450\n"
            "Insurer         : Niva Bupa Health Insurance\n"
        )
        result = assert_redacted(
            text,
            should_contain=[
                "₹5,00,000",       # sum insured preserved
                "₹12,450",         # premium preserved
                "Niva Bupa",       # insurer name preserved
                "POLICY SCHEDULE", # document structure preserved
            ],
            should_not_contain=["Rajesh Subramaniam", "22/09/1975", "NI/2023/00123456"],
        )
        assert "[DOB_1]" in result.sanitized_text

    def test_ps_02_schedule_with_dependent(self):
        """Schedule listing a dependent member."""
        text = (
            "Primary Member : Mrs. Sunita Rao\n"
            "Dependent 1    : Mr. Harish Rao (Spouse)\n"
            "Member ID      : MBR/2022/778899\n"
            "Policy Period  : 01/04/2023 to 31/03/2024\n"
            "Co-payment     : 10% for non-network hospitals\n"
        )
        result = assert_redacted(
            text,
            should_contain=[
                "10% for non-network hospitals",
                "01/04/2023",   # policy dates preserved (not a DOB)
                "31/03/2024",
            ],
            should_not_contain=["Sunita Rao", "Harish Rao", "MBR/2022/778899"],
        )

    def test_ps_03_schedule_contact_section(self):
        """Policy schedule contact / communication section."""
        text = (
            "Communication Address: H.No. 45, Model Colony, Pune - 411016\n"
            "Email              : suresh.patil123@rediffmail.com\n"
            "Mobile             : +91 9123456789\n"
            "Nominee            : Meena Patil (Wife)\n"
        )
        result = assert_redacted(
            text,
            should_contain=["Communication Address", "Mobile", "Nominee"],
            should_not_contain=[
                "suresh.patil123@rediffmail.com",
                "9123456789",
                "Meena Patil",
                "H.No. 45",
            ],
        )
        assert "[EMAIL_1]" in result.sanitized_text
        assert "[PHONE_1]" in result.sanitized_text

    def test_ps_04_schedule_financial_values_intact(self):
        """Verify that financial amounts and policy terms are never redacted."""
        text = (
            "Room Rent Limit         : ₹4,000 per day\n"
            "ICU Charges             : ₹8,000 per day\n"
            "Pre-existing Waiting    : 36 months\n"
            "Specific Illness Waiting: 24 months\n"
            "No Claim Bonus          : 10% per year\n"
            "Restoration             : 100% once a policy year\n"
            "Network Hospitals       : 10,000+ across India\n"
        )
        result = redact_pii(text)
        # Nothing should be redacted — this is all policy terms, no PII
        assert result.redaction_count == 0, (
            f"Financial/policy terms should not be redacted. "
            f"Got count={result.redaction_count}, text={result.sanitized_text}"
        )
        assert result.sanitized_text == text

    def test_ps_05_schedule_with_aadhaar_and_pan(self):
        """Schedule with government ID verification section."""
        text = (
            "KYC Details:\n"
            "Aadhaar Number : 2345 6789 0123\n"
            "PAN Number     : PQRST5678U\n"
            "Insured        : Dr. Meera Krishnamurthy\n"
            "Carrier        : Star Health and Allied Insurance\n"
            "Sum Insured    : ₹10,00,000\n"
        )
        result = assert_redacted(
            text,
            should_contain=[
                "Star Health and Allied Insurance",
                "₹10,00,000",
                "KYC Details",
            ],
            should_not_contain=[
                "2345 6789 0123",
                "PQRST5678U",
                "Meera Krishnamurthy",
            ],
        )
        assert "[AADHAAR_1]" in result.sanitized_text
        assert "[PAN_1]" in result.sanitized_text
        assert "[NAME_1]" in result.sanitized_text


# ─────────────────────────────────────────────────────────────────────────────
# Restore / round-trip tests
# ─────────────────────────────────────────────────────────────────────────────

class TestRestoration:

    def test_restore_single_placeholder(self):
        result = redact_pii("Call Mr. Ramesh Sharma at 9876543210.")
        # Simulate LLM output that used the placeholder
        llm_output = f"The complainant {result.sanitized_text} should be contacted."
        restored = restore_pii(llm_output, result.redaction_map)
        assert "Ramesh Sharma" in restored
        assert "9876543210" in restored

    def test_restore_petition_dict(self):
        """restore_petition_pii restores values in all string fields."""
        result = redact_pii("Policy P/123456789 for Dr. Anjali Bose.")
        petition = {
            "subject":      f"Complaint re {result.sanitized_text}",
            "introduction": f"Dr. {result.sanitized_text} holds policy {result.sanitized_text}",
            "ground_1":     "IRDAI regulation applies.",
            "evidence_checklist": [f"Rejection letter for {result.sanitized_text}"],
            "dss_score":    72.5,
        }
        restored = restore_petition_pii(petition, result.redaction_map)
        assert "Anjali Bose" in restored["subject"] or "P/123456789" in restored["subject"]
        assert isinstance(restored["evidence_checklist"], list)
        assert restored["dss_score"] == 72.5  # non-string unchanged

    def test_restore_empty_map(self):
        """restore_pii with empty map returns text unchanged."""
        text = "Some petition text with [NAME_1] already there."
        assert restore_pii(text, {}) == text

    def test_idempotent_redaction(self):
        """Calling redact_pii twice should not double-redact."""
        text = "Mr. Amit Verma, Aadhaar 1234 5678 9012, filed claim CLM/2024/55555."
        first  = redact_pii(text)
        second = redact_pii(first.sanitized_text)
        # Second pass should find nothing new
        assert second.redaction_count == 0, (
            f"Double-redaction found items on second pass: {second.redaction_map}"
        )


# ─────────────────────────────────────────────────────────────────────────────
# Negative / non-redaction tests — verify no false positives
# ─────────────────────────────────────────────────────────────────────────────

class TestRealWorldFormats:
    """Formats caught from live testing that exposed pattern gaps."""

    def test_no_separator_policy_id(self):
        """SH123456789 — Star Health style: 2-letter prefix + digits, no slash."""
        r = redact_pii("His Star Health policy number is SH123456789.")
        assert "SH123456789" not in r.sanitized_text
        assert r.redaction_count >= 1

    def test_cl_prefix_claim_id(self):
        """CL99887766 — 'CL' prefix claim ID without slash separator."""
        r = redact_pii("The claim number is CL99887766.")
        assert "CL99887766" not in r.sanitized_text
        assert r.redaction_count >= 1

    def test_full_real_world_pii_message(self):
        """Exact message from live end-to-end test — all identifiers must go."""
        text = (
            "Hi, my father Ramesh Sharma, DOB 12/08/1965, lives at "
            "A-302, Rose Apartments, Baner, Pune 411045. "
            "His Star Health policy number is SH123456789, "
            "and the claim number is CL99887766. "
            "He had cataract surgery in both eyes but the second surgery was "
            "rejected saying only one eye is covered in a year."
        )
        r = redact_pii(text)
        # These MUST be redacted
        assert "Ramesh Sharma" not in r.sanitized_text, "Name not redacted"
        assert "12/08/1965" not in r.sanitized_text,    "DOB not redacted"
        assert "SH123456789" not in r.sanitized_text,   "Policy ID not redacted"
        assert "CL99887766" not in r.sanitized_text,    "Claim ID not redacted"
        # These MUST be preserved for LLM reasoning
        assert "Star Health" in r.sanitized_text,        "Insurer name was wrongly redacted"
        assert "cataract surgery" in r.sanitized_text,   "Medical condition was wrongly redacted"
        assert "one eye is covered" in r.sanitized_text, "Rejection reason was wrongly redacted"
        print(f"\nSanitized: {r.sanitized_text}")
        print(f"Redacted {r.redaction_count} items: {list(r.redaction_map.keys())}")


class TestNoFalsePositives:

    def test_insurer_names_not_redacted(self):
        """Well-known insurer names must never be redacted."""
        text = (
            "Your policy with HDFC Ergo General Insurance has been flagged. "
            "Star Health and Allied Insurance issued this policy. "
            "Niva Bupa and Bajaj Allianz are also well-known insurers."
        )
        result = redact_pii(text)
        assert "HDFC Ergo" in result.sanitized_text
        assert "Star Health" in result.sanitized_text
        assert "Niva Bupa" in result.sanitized_text
        assert "Bajaj Allianz" in result.sanitized_text

    def test_claim_amounts_not_redacted(self):
        """₹-prefixed claim amounts must never be redacted."""
        text = "Claim amount ₹2,50,000 approved. Outstanding: ₹75,000."
        result = redact_pii(text)
        assert "₹2,50,000" in result.sanitized_text
        assert "₹75,000" in result.sanitized_text
        assert result.redaction_count == 0

    def test_medical_conditions_not_redacted(self):
        """Medical conditions must never be redacted (needed for LLM reasoning)."""
        text = (
            "Rejection due to pre-existing diabetes, hypertension, and cataract. "
            "Treatment for gallbladder stones was excluded."
        )
        result = redact_pii(text)
        assert "diabetes" in result.sanitized_text
        assert "hypertension" in result.sanitized_text
        assert "cataract" in result.sanitized_text
        assert "gallbladder stones" in result.sanitized_text

    def test_treatment_dates_not_redacted(self):
        """Generic treatment/hospitalization dates must be preserved."""
        text = (
            "Patient was admitted on 15/06/2023 and discharged on 22/06/2023. "
            "Policy was purchased in March 2021."
        )
        result = redact_pii(text)
        assert "15/06/2023" in result.sanitized_text
        assert "22/06/2023" in result.sanitized_text
        assert "March 2021" in result.sanitized_text

    def test_city_names_not_redacted(self):
        """City names must not be redacted (used for tier recommendations)."""
        text = "The treatment was received in Mumbai. Policy registered in Delhi."
        result = redact_pii(text)
        assert "Mumbai" in result.sanitized_text
        assert "Delhi" in result.sanitized_text

    def test_empty_and_none_safe(self):
        """redact_pii should handle empty/whitespace gracefully."""
        assert redact_pii("").sanitized_text == ""
        assert redact_pii("   ").sanitized_text == "   "
        assert redact_pii("No PII here.").redaction_count == 0


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
