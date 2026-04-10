import logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s"
)

from fastapi import FastAPI, UploadFile, File, HTTPException, Form, Response, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).parent / ".env")

from core.engine import run_risk_engine
from core.extractor import analyze_policy_pdf, merge_extractions
from core.recommender import recommend_policies
from core.pdf_generator import generate_petition_pdf
from core.formulas import _parse_room_rent
from core.database import get_user_id_from_token, save_analysis, get_user_history, get_profile, upsert_profile
from core.dispute_chatbot import create_session, process_message, generate_petition_content, DisputeSession

# Debug mode: set CLAUSEWISE_DEBUG=true in .env to expose PII-protection metadata
_DEBUG = os.getenv("CLAUSEWISE_DEBUG", "false").lower() == "true"

# In-memory session store (prototype-grade; sessions reset on server restart)
_dispute_sessions: dict = {}

app = FastAPI(title="ClauseWise API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"status": "ClauseWise Engine Online"}


@app.post("/debug/extract")
async def debug_extract(file: UploadFile = File(...)):
    """
    Returns raw extraction output from the PDF — no engine, no formulas.
    Use this to verify the PDF is being read correctly.
    """
    temp_path = f"/tmp/cw_debug_{file.filename}"
    with open(temp_path, "wb") as f:
        f.write(await file.read())
    try:
        from core.extractor import extract_text_from_pdf, analyze_policy_pdf
        raw_text = extract_text_from_pdf(temp_path)
        extracted = analyze_policy_pdf(temp_path)
        return {
            "pdf_text_length": len(raw_text),
            "pdf_first_500_chars": raw_text[:500],
            "extracted_fields": extracted
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


# ---------------------------------------------------------------------------
# Branch A — Analyze single policy PDF
# ---------------------------------------------------------------------------

@app.post("/analyze")
async def analyze_pdf(
    schedule: UploadFile = File(...),
    wording: Optional[UploadFile] = File(None),
    age: Optional[str] = Form(None),
    city_tier: Optional[str] = Form(None),
    annual_income: Optional[str] = Form(None),
    pre_existing_conditions: Optional[str] = Form(None),
    authorization: Optional[str] = Header(None),
):
    if not schedule.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Policy Schedule must be a PDF file.")
    if wording and not wording.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Policy Wording must be a PDF file.")

    schedule_path = f"/tmp/cw_schedule_{schedule.filename}"
    wording_path  = f"/tmp/cw_wording_{wording.filename}" if wording else None

    try:
        # Save uploaded files
        with open(schedule_path, "wb") as f:
            f.write(await schedule.read())
        if wording and wording_path:
            with open(wording_path, "wb") as f:
                f.write(await wording.read())

        # Extract from each document
        schedule_data = analyze_policy_pdf(schedule_path)

        if wording_path:
            wording_data  = analyze_policy_pdf(wording_path)
            extracted_data = merge_extractions(schedule_data, wording_data)
        else:
            extracted_data = schedule_data

        # Inject personal context from user inputs
        if city_tier and city_tier in ("Tier 1", "Tier 2", "Tier 3"):
            extracted_data["_city_tier"] = city_tier
        if annual_income:
            try:
                extracted_data["_annual_income"] = int(annual_income)
            except ValueError:
                pass
        if age:
            try:
                extracted_data["_age"] = int(age)
            except ValueError:
                pass
        if pre_existing_conditions:
            extracted_data["_pre_existing_conditions"] = pre_existing_conditions

        scorecard = run_risk_engine(extracted_data)

        # Save to DB if user is authenticated — never blocks the response
        user_id = get_user_id_from_token(authorization)
        if user_id:
            save_analysis(user_id, scorecard)
            upsert_profile(
                user_id,
                age=int(age) if age else None,
                city_tier=city_tier if city_tier in ("Tier 1", "Tier 2", "Tier 3") else None,
                annual_income=int(annual_income) if annual_income else None,
                pre_existing_conditions=pre_existing_conditions.strip() if pre_existing_conditions else None,
            )

        return scorecard

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(schedule_path):
            os.remove(schedule_path)
        if wording_path and os.path.exists(wording_path):
            os.remove(wording_path)


# ---------------------------------------------------------------------------
# Branch B — Compare up to 3 policy PDFs
# ---------------------------------------------------------------------------

@app.post("/compare")
async def compare_policies(files: List[UploadFile] = File(...)):
    if len(files) < 2:
        raise HTTPException(status_code=400, detail="Upload at least 2 PDF files to compare.")
    if len(files) > 3:
        raise HTTPException(status_code=400, detail="Maximum 3 PDF files allowed.")

    results = []
    temp_paths = []

    try:
        for upload in files:
            if not upload.filename.lower().endswith(".pdf"):
                raise HTTPException(status_code=400, detail=f"{upload.filename} is not a PDF.")
            temp_path = f"/tmp/cw_compare_{upload.filename}"
            with open(temp_path, "wb") as f:
                f.write(await upload.read())
            temp_paths.append(temp_path)

            extracted = analyze_policy_pdf(temp_path)
            scorecard = run_risk_engine(extracted)
            summary = scorecard["policy_summary"]

            # Shape expected by Compare.jsx
            co_pay = summary.get("co_payment", 0)
            co_pay_str = f"{int(co_pay)}%" if co_pay else "0%"

            room_rent = summary.get("room_rent_limit", "No Limit")
            cap = _parse_room_rent(room_rent)
            caps_str = f"₹{cap:,}/day" if cap else "No Limit"

            restoration = summary.get("restoration_benefit", False)
            restore_str = "Yes, 100%" if restoration else "No"

            premium = summary.get("premium_annual")
            premium_str = f"₹ {int(premium):,}/yr" if premium else "Check Document"

            per_val = scorecard["formula_breakdown"].get("per")

            results.append({
                "insurer": summary.get("carrier") or summary.get("policy_name") or "Unknown",
                "premium": premium_str,
                "score": scorecard["score"],
                "copay": co_pay_str,
                "caps": caps_str,
                "restore": restore_str,
                "recommended": False,                    # set below
                "_per": per_val if per_val is not None else -9999,
            })

        # Rank by PER (Premium Efficiency Ratio) — highest = most value per rupee
        results.sort(key=lambda x: x["_per"], reverse=True)
        results[0]["recommended"] = True

        # Strip internal _per key before returning
        for r in results:
            r.pop("_per", None)

        return results

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        for p in temp_paths:
            if os.path.exists(p):
                os.remove(p)


# ---------------------------------------------------------------------------
# Branch A2 — User profile (personal details)
# ---------------------------------------------------------------------------

@app.get("/profile")
async def get_user_profile(authorization: Optional[str] = Header(None)):
    user_id = get_user_id_from_token(authorization)
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return get_profile(user_id) or {}


# ---------------------------------------------------------------------------
# Branch A3 — Analysis history for authenticated user
# ---------------------------------------------------------------------------

@app.get("/history")
async def analysis_history(authorization: Optional[str] = Header(None)):
    user_id = get_user_id_from_token(authorization)
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return get_user_history(user_id)


# ---------------------------------------------------------------------------
# Branch C — Recommend policies (no PDF, first-time buyer flow)
# ---------------------------------------------------------------------------

class RecommendRequest(BaseModel):
    age: int
    city: str
    conditions: Optional[str] = None


@app.post("/recommend")
def get_recommendations(req: RecommendRequest):
    try:
        results = recommend_policies(req.age, req.city, req.conditions)
        return {"recommendations": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Branch D — Dispute Resolution Chatbot
# ---------------------------------------------------------------------------

@app.post("/dispute/start")
async def dispute_start():
    """Start a new dispute session. Returns session_id and the opening bot message."""
    try:
        session = create_session()
        _dispute_sessions[session.session_id] = session
        response = {
            "session_id": session.session_id,
            "message":    session.messages[0]["content"],
            "stage":      session.stage,
        }
        if _DEBUG:
            response["privacy_protected"] = True
            response["redaction_count"]   = 0
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class DisputeChatRequest(BaseModel):
    session_id: str
    message: str


@app.post("/dispute/chat")
async def dispute_chat(req: DisputeChatRequest):
    """Send a user message and receive the next bot reply (or final analysis)."""
    session: DisputeSession = _dispute_sessions.get(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found. Please start a new dispute session.")
    try:
        result = process_message(session, req.message)
        if _DEBUG:
            result["privacy_protected"] = True
            result["redaction_count"]   = session.total_redacted
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Branch D — Generate Ombudsman Petition PDF (from session)
# ---------------------------------------------------------------------------

class PetitionFromSessionRequest(BaseModel):
    session_id: str


@app.post("/dispute/petition")
async def generate_petition_from_session(req: PetitionFromSessionRequest):
    """Generate and download an Ombudsman petition PDF from a completed dispute session."""
    session: DisputeSession = _dispute_sessions.get(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    if session.stage != "complete":
        raise HTTPException(status_code=400, detail="Case analysis must be complete before generating a petition.")
    try:
        petition_data = generate_petition_content(session)
        pdf_bytes = generate_petition_pdf(petition_data)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": 'attachment; filename="ombudsman_petition.pdf"'},
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Keep legacy endpoint for direct petition generation
class PetitionModel(BaseModel):
    subject: str
    introduction: str
    ground_1: str
    ground_2: str
    ground_3: Optional[str] = None
    relief_sought: str
    closing: str
    dss_score: Optional[float] = None


@app.post("/dispute/generate-pdf")
async def generate_dispute_pdf(petition: PetitionModel):
    try:
        pdf_bytes = generate_petition_pdf(petition.dict())
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": 'attachment; filename="ombudsman_petition.pdf"'},
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
