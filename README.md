# BriefReady
### Clarity Before Development. Confidence Before Coding.

<p align="center">

**Transforming vague project ideas into structured, actionable, and traceable project briefs.**

</p>

---

## Overview

**BriefReady** is a project requirement analysis platform designed to bring clarity to the early stages of software development.

It transforms unstructured client requests into organized project briefs by identifying confirmed requirements, ambiguous statements, missing information, priority areas, and essential clarification questions.

Instead of silently filling gaps with assumptions, BriefReady makes uncertainty visible—helping teams understand what is known, what is unclear, and what needs confirmation before development begins.

> **Our principle: Evidence over assumptions. Every missing requirement deserves clarification.**

---

## The Problem

Software projects frequently begin with incomplete, vague, or ambiguous client requirements.

Terms such as *modern, simple, secure,* and *user-friendly* may sound clear but often lack measurable specifications.

This creates challenges such as:

- Misunderstood project expectations.
- Missing functional and technical requirements.
- Unclear budgets and deadlines.
- Repeated client discussions.
- Unnecessary development rework.
- Difficulty tracking requirement changes.

## Our Solution

BriefReady introduces a structured requirement-review workflow that converts an original project request into an organized and reviewable project brief.

It helps project teams:

- Separate explicitly stated information from unclear statements.
- Identify missing project details.
- Classify clarification needs by priority.
- Generate relevant questions for clients.
- Record client responses.
- Track changes to the original requirements.
- Review and compare generated project briefs.

**The goal is simple: establish clarity before development starts.**

---

## Key Capabilities

| Capability | Description |
|---|---|
| Requirement Extraction | Identifies explicitly provided project information. |
| Ambiguity Detection | Highlights vague or unclear statements. |
| Missing Information Analysis | Identifies details requiring clarification. |
| Priority Classification | Categorizes missing details into High and Medium priority. |
| Smart Client Questionnaire | Generates questions based on missing information. |
| Readiness Assessment | Calculates an indicative project brief readiness score. |
| Requirement Traceability | Organizes extracted requirements for review. |
| Project Scope Analysis | Presents an initial view of the proposed project scope. |
| Risk Analysis | Highlights risks associated with missing details. |
| Client Clarification Management | Saves client responses and updates the brief. |
| Change Tracking | Preserves the original request and records clarifications. |
| Brief History | Stores previously generated briefs in browser storage. |
| Brief Comparison | Compares saved briefs and their readiness information. |
| PDF Reporting | Exports project briefs and comparison reports. |

---

## How BriefReady Works

```text
       ORIGINAL CLIENT REQUEST
                 |
                 v
       REQUIREMENT ANALYSIS
                 |
        +--------+--------+
        |        |        |
        v        v        v
     Confirmed  Unclear  Missing
   Requirements Statements Details
        |        |        |
        +--------+--------+
                 |
                 v
       PRIORITY CLASSIFICATION
                 |
                 v
       SMART CLIENT QUESTIONNAIRE
                 |
                 v
        CLIENT CLARIFICATIONS
                 |
                 v
       UPDATED PROJECT BRIEF
                 |
                 v
       REPORT & PDF EXPORT
```

### Step-by-Step Workflow

1. **Input:** The user enters the original project request.
2. **Analysis:** The backend analyzes the request using predefined rules and keyword matching.
3. **Classification:** Information is organized into confirmed, unclear, and missing requirements.
4. **Prioritization:** Missing details are classified according to predefined priority rules.
5. **Question Generation:** Relevant clarification questions are generated.
6. **Client Feedback:** Client responses are recorded through the questionnaire.
7. **Brief Update:** The report is updated to reflect the provided clarifications.
8. **Documentation:** The final report can be reviewed, compared, and exported as a PDF.

---

## Technology Stack

| Technology | Implementation |
|---|---|
| Python | Backend processing and requirement analysis |
| FastAPI | REST API and application backend |
| Pydantic | Request data validation |
| HTML5 | Application structure |
| CSS3 | Dashboard styling and responsive presentation |
| JavaScript | Frontend interactions and report generation |
| Browser LocalStorage | Client-side brief history and saved responses |

---

## System Architecture

BriefReady follows a lightweight frontend-backend architecture.

**Frontend Layer**
- Accepts project requests.
- Displays structured analysis.
- Manages questionnaire interactions.
- Provides history and comparison interfaces.
- Supports PDF export.

**Backend Layer**
- Receives requests through FastAPI.
- Validates input data.
- Applies rule-based requirement analysis.
- Generates classifications and clarification questions.
- Returns structured JSON responses.

**Storage Layer**
- Uses browser LocalStorage for saved brief history and client-side data.

---

## Readiness Assessment

BriefReady calculates an indicative readiness score based on the number of missing and unclear items.

The current prototype uses the following scoring logic:

`Readiness Score = max(0, 100 - 10 × Missing Details - 5 × Unclear Requirements)`

The score is intended to help users review requirement completeness. It is not a guarantee of project success or a substitute for professional requirement validation.

---

## Getting Started

### Prerequisites

- Python 3.10 or later.
- pip package manager.
- A modern web browser.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/pritisawant7771-collab/BriefReady.git
cd BriefReady
```

**2. Create a virtual environment**

```bash
python -m venv .venv
```

**3. Activate the environment**

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

**4. Install dependencies**

```bash
pip install -r requirements.txt
```

**5. Start the application**

```bash
python -m uvicorn main:app --reload
```

**6. Access the application**

- Application: http://127.0.0.1:8000
- API Documentation: http://127.0.0.1:8000/docs

---

## Implementation Approach

The current version is a functional rule-based prototype.

It uses Python keyword matching, predefined classification rules, and structured response generation to analyze project requests.

The frontend communicates with the FastAPI backend and presents the results through an interactive dashboard.

The system is designed to distinguish information explicitly provided by the client from information that still requires clarification.

---

## Future Roadmap

Potential improvements include:

- NLP-based requirement understanding.
- More advanced ambiguity detection.
- Domain-specific requirement templates.
- User authentication and role-based access.
- Cloud-based project storage.
- Collaborative client-developer workflows.
- Improved requirement traceability and reporting.

---

## Project Information

| Field | Details |
|---|---|
| Project Name | BriefReady |
| Tagline | Clarity Before Development |
| Team | INNOVATRIX |
| Built By | Priti Santosh Sawant |
| Institution | K. K. Wagh Engineering Education and Research Nashik |
| Backend | Python, FastAPI |
| Frontend | HTML, CSS, JavaScript |

---

## Our Vision

We believe successful software development begins with clear communication.

BriefReady aims to make requirement clarification a structured, transparent, and manageable part of the development process.

**Less assumption. More clarity. Better project foundations.**

---

*BriefReady — Clarity Before Development. Confidence Before Coding.*
## Screenshots

### 1. Dashboard
![BriefReady Dashboard](dashboard.png.jpeg)

### 2. Brief Overview
![Brief Overview](brief-overview.png.jpeg)

### 3. Brief Analysis
![Brief Analysis](brief-analysis.png.jpeg)

### 4. Client Questionnaire
![Client Questionnaire](brief-questionnaire.png.jpeg)
## Testing & Verification

BriefReady was tested using multiple sample project requests to verify its core workflow.

### Functional Tests

- Project brief generation — Successful
- Explicit and unclear requirement classification — Successful
- Missing detail identification — Successful
- Priority and risk analysis — Successful
- Client questionnaire generation — Successful
- Client response submission and brief update — Tested
- Brief history — Tested
- Brief comparison — Tested
- PDF export — Tested
- Live deployment on Render — Verified

### Test Scenarios

1. Online Learning Platform — Generated a structured project brief with missing details, risks, priorities, and client questions.
2. Food Delivery Platform — Generated a second brief and used it for comparison testing.

### Known Limitations

- Analysis is keyword and rule-based, not powered by an LLM.
- Readiness score is a heuristic indicator.
- Browser localStorage stores history locally on the user's device.
- Requirements are not independently verified.

Testing confirms the core prototype workflow. It does not establish production readiness or guarantee requirement completeness.
