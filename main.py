
from fastapi import FastAPI
from fastapi.responses import FileResponse
from pathlib import Path
from pydantic import BaseModel
import re

app = FastAPI(
    title="BriefReady",
    description="Turn vague project requests into clear project briefs.",
    version="1.1.0"
)


class BriefRequest(BaseModel):
    project_request: str


def generate_brief(request: str):
    text = request.strip()
    lower_text = text.lower()

    sentences = re.split(r"(?<=[.!?])\s+|\n+", text)
    sentences = [s.strip() for s in sentences if s.strip()]

    # Identify unclear statements
    unclear_keywords = [
        "easy to use",
        "user-friendly",
        "modern",
        "fast",
        "secure",
        "best",
        "advanced",
        "attractive",
        "simple"
    ]

    unclear = []
    confirmed = []

    for sentence in sentences:
        sentence_lower = sentence.lower()

        if any(word in sentence_lower for word in unclear_keywords):
            unclear.append(sentence)
        else:
            confirmed.append(sentence)

    # Identify missing project information
    checks = {
        "Target users": [
            "student", "students", "user", "users",
            "customer", "customers", "admin", "audience"
        ],
        "Budget": [
            "budget", "cost", "price", "₹", "rs "
        ],
        "Deadline": [
            "deadline", "due date", "by ",
            "within", "days", "weeks"
        ],
        "Platform": [
            "website", "web app", "android",
            "ios", "mobile", "desktop"
        ],
        "Design preferences": [
            "design", "colour", "color", "theme", "layout"
        ],
        "Login requirements": [
            "login", "sign in", "authentication",
            "register", "registration", "account"
        ],
        "Integrations": [
            "api", "payment gateway",
            "integration", "third-party"
        ]
    }

    missing = []

    for detail, keywords in checks.items():
        if not any(word in lower_text for word in keywords):
            missing.append(detail)

    priority_rules = {
        "Target users": "High",
        "Budget": "High",
        "Deadline": "High",
        "Platform": "High",
        "Login requirements": "Medium",
        "Integrations": "Medium",
        "Design preferences": "Medium"
    }


    question_templates = {
        "Target users": "Who are the primary users of this product?",
        "Budget": "What is the expected project budget?",
        "Deadline": "What is the expected completion date?",
        "Platform": "Which platforms should the product support?",
        "Design preferences": "Are there any specific design or branding preferences?",
        "Login requirements": "What authentication and account features are required?",
        "Integrations": "Are any external APIs or third-party services required?"
    }

    questions = [
        question_templates[item] for item in missing
    ]
    client_questionnaire = [
        {
            "question_id": f"Q-{index:03d}",
            "missing_detail": item,
            "question": question_templates[item],
            "priority": priority_rules[item],
            "client_response": ""
        }
        for index, item in enumerate(missing, start=1)
    ]
    
    priority_classification = [
        {
            "detail": item,
            "priority": priority_rules[item]
        }
        for item in missing
    ]
    deliverables = [
        "Detailed requirements document",
        "Functional product prototype",
        "Testing and validation",
        "Final project documentation"
    ]

    if "website" in lower_text or "web app" in lower_text:
        deliverables.append("Responsive web interface")

    if "dashboard" in lower_text:
        deliverables.append("Dashboard interface")

    if "mobile app" in lower_text or "android" in lower_text:
        deliverables.append("Mobile application interface")

    readiness_score = max(
        0,
        100 - (len(missing) * 10) - (len(unclear) * 5)
    )
           
        # Scope Analysis
    project_scope = []

    if "website" in lower_text or "web app" in lower_text:
        project_scope.append("Web-based application")

    if "android" in lower_text or "mobile app" in lower_text:
        project_scope.append("Mobile application")

    if "dashboard" in lower_text:
        project_scope.append("Dashboard interface")

    if "students" in lower_text or "student" in lower_text:
        project_scope.append("Student-focused functionality")

    if "teacher" in lower_text or "teachers" in lower_text:
        project_scope.append("Teacher-related functionality")

    if not project_scope:
        project_scope.append("Project scope requires further clarification.")

    # Risk Analysis
    risk_analysis = []

    risk_rules = {
        "Deadline": "Unclear timeline may affect project planning.",
        "Budget": "Unclear budget may affect resource planning.",
        "Login requirements": "Unclear authentication requirements may affect access control planning.",
        "Integrations": "Unclear integration requirements may affect system compatibility.",
        "Platform": "Unclear platform requirements may affect technical architecture.",
        "Target users": "Unclear target users may affect product design.",
        "Design preferences": "Unclear design preferences may cause design rework."
    }

    for detail in missing:
        risk_analysis.append({
            "risk": risk_rules.get(
                detail,
                "Missing information may affect project planning."
            ),
            "related_detail": detail,
            "priority": priority_rules.get(detail, "Medium"),
            "status": "Needs Client Clarification"
        })
    requirement_traceability = []

    for index, sentence in enumerate(sentences, start=1):

        if sentence in unclear:
            classification = "Unclear"
        else:
            classification = "Explicitly Provided"

        requirement_traceability.append({
            "requirement_id": f"REQ-{index:03d}",
            "requirement": sentence,
            "source": "Original Client Request",
            "classification": classification,
            "verification_status": "Not Independently Verified"
        })
    return {
        "original_request": text,
        "readiness_score": readiness_score,
        "requirement_traceability": requirement_traceability,
        "project_scope": project_scope,
        "risk_analysis": risk_analysis,
        "confirmed_requirements": confirmed,
        "unclear_requirements": unclear,
        "missing_details": missing,
        "priority_classification": priority_classification,
        "client_questions": questions,
        "client_questionnaire": client_questionnaire,
        "deliverables_checklist": deliverables,
        "review_note": (
            "This is an automated rule-based draft based on "
            "the information provided. "
            "Unclear statements are separated from other "
            "explicitly provided statements. "
            "Missing details must be reviewed with the client. "
            "Keyword matching does not guarantee that a "
            "requirement is complete or accurate."
        )
    }


@app.get("/")
def home():
    return FileResponse(Path(__file__).parent / "index.html")


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "BriefReady"
    }


@app.post("/api/generate-brief")
def create_brief(data: BriefRequest):
    if not data.project_request.strip():
        return {
            "error": "Please enter a project request."
        }

    return generate_brief(data.project_request)
