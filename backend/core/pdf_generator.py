"""
ClauseWise PDF Generator
Generates a formal Ombudsman petition PDF using ReportLab.
"""

import io
from datetime import date
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle
)


_PAGE_W, _PAGE_H = A4
_MARGIN = 2.5 * cm

_PRIMARY = colors.HexColor("#10B981")   # ClauseWise emerald
_DARK    = colors.HexColor("#111827")
_GREY    = colors.HexColor("#6B7280")


def _styles() -> dict:
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "CW_Title",
            parent=base["Title"],
            fontSize=16,
            textColor=_DARK,
            spaceAfter=4,
        ),
        "subtitle": ParagraphStyle(
            "CW_Subtitle",
            parent=base["Normal"],
            fontSize=10,
            textColor=_GREY,
            spaceAfter=12,
        ),
        "section_heading": ParagraphStyle(
            "CW_Section",
            parent=base["Heading2"],
            fontSize=11,
            textColor=_PRIMARY,
            spaceBefore=14,
            spaceAfter=4,
            borderPad=0,
        ),
        "body": ParagraphStyle(
            "CW_Body",
            parent=base["Normal"],
            fontSize=10,
            leading=15,
            textColor=_DARK,
            spaceAfter=6,
        ),
        "footer": ParagraphStyle(
            "CW_Footer",
            parent=base["Normal"],
            fontSize=8,
            textColor=_GREY,
            alignment=1,  # center
        ),
    }


def generate_petition_pdf(petition: dict) -> bytes:
    """
    Accepts a petition dict (same shape as /dispute response) and returns
    a PDF as raw bytes suitable for streaming as application/pdf.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=_MARGIN,
        rightMargin=_MARGIN,
        topMargin=_MARGIN,
        bottomMargin=_MARGIN,
    )

    S = _styles()
    story = []

    # ------------------------------------------------------------------
    # Header — To / From block
    # ------------------------------------------------------------------
    story.append(Paragraph("To,", S["body"]))
    story.append(Paragraph("<b>The Insurance Ombudsman</b>", S["body"]))
    story.append(Paragraph("(Office of the Insurance Ombudsman, India)", S["body"]))
    story.append(Spacer(1, 0.3 * cm))
    story.append(Paragraph(f"Date: {date.today().strftime('%d %B %Y')}", S["body"]))
    story.append(HRFlowable(width="100%", thickness=1, color=_PRIMARY, spaceAfter=10))

    # ------------------------------------------------------------------
    # Subject
    # ------------------------------------------------------------------
    subject = petition.get("subject", "Dispute against Wrongful Claim Rejection")
    story.append(Paragraph(f"<b>Subject:</b> {subject}", S["body"]))
    story.append(Spacer(1, 0.3 * cm))

    # ------------------------------------------------------------------
    # Introduction
    # ------------------------------------------------------------------
    story.append(Paragraph("Respected Sir / Madam,", S["body"]))
    intro = petition.get("introduction", "")
    if intro:
        story.append(Paragraph(intro, S["body"]))

    # ------------------------------------------------------------------
    # Legal Grounds
    # ------------------------------------------------------------------
    story.append(Paragraph("Grounds for Dispute", S["section_heading"]))

    grounds = [
        ("Ground 1", petition.get("ground_1", "")),
        ("Ground 2", petition.get("ground_2", "")),
        ("Ground 3", petition.get("ground_3", "")),
    ]
    for label, text in grounds:
        if text:
            story.append(Paragraph(f"<b>{label}:</b> {text}", S["body"]))

    # ------------------------------------------------------------------
    # Relief Sought
    # ------------------------------------------------------------------
    story.append(Paragraph("Relief Sought", S["section_heading"]))
    relief = petition.get("relief_sought", "Full settlement of the claim amount with 9% annual interest.")
    story.append(Paragraph(relief, S["body"]))

    # ------------------------------------------------------------------
    # DSS Score badge (if provided)
    # ------------------------------------------------------------------
    dss_score = petition.get("dss_score")
    if dss_score is not None:
        story.append(Spacer(1, 0.3 * cm))
        badge_data = [[f"ClauseWise Case Strength Score: {int(round(dss_score))} / 100"]]
        badge_table = Table(badge_data, colWidths=[10 * cm])
        badge_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), _PRIMARY),
            ("TEXTCOLOR", (0, 0), (-1, -1), colors.white),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
            ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("ROUNDEDCORNERS", [4, 4, 4, 4]),
        ]))
        story.append(badge_table)

    # ------------------------------------------------------------------
    # Closing + signature
    # ------------------------------------------------------------------
    story.append(Spacer(1, 0.4 * cm))
    closing = petition.get("closing", "")
    if closing:
        story.append(Paragraph(closing, S["body"]))

    story.append(Spacer(1, 1.5 * cm))
    story.append(Paragraph("Yours faithfully,", S["body"]))
    story.append(Spacer(1, 1.0 * cm))
    story.append(Paragraph("[Policyholder Name]", S["body"]))
    story.append(Paragraph("[Policy Number]", S["body"]))
    story.append(Paragraph("[Contact Details]", S["body"]))

    # ------------------------------------------------------------------
    # Footer
    # ------------------------------------------------------------------
    story.append(HRFlowable(width="100%", thickness=0.5, color=_GREY, spaceBefore=20))
    story.append(Paragraph(
        "Generated by <b>ClauseWise</b> — India's Consumer-First Policy Intelligence Engine | clausewise.in",
        S["footer"],
    ))

    doc.build(story)
    return buffer.getvalue()
