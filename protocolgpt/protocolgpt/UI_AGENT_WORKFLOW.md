# ProtocolGPT: UI & Agent Workflow Architecture

This document outlines the parallel processing architecture designed specifically to support the Angular UI workflow. It details how the **Drafting Agent** (The Writer) and the **Recommendation Agent** (The Strategist) work together to provide instant drafts while keeping the user in full strategic control.

---

## 1. Architectural Concept

When a user interacts with the ProtocolGPT UI, the system uses a **Parallel AI Architecture** to eliminate waiting times and maximize user control.

* **The Foundation (Retrieval):** The system searches the local corpus (`FAISSRetriever`) for historical clinical trials matching the specific disease and section.
* **Agent A: The Drafting Agent (The Writer):** Acts as a Senior Medical Writer. It reads the historical context, follows FDA/ICH guidelines, and drafts a 300-500 word professional protocol section.
* **Agent B: The Recommendation Agent (The Strategist):** Acts as a Clinical Trial Director. It mathematically analyzes the historical context to find specific strategic decisions (e.g., Trial Design, Sample Size, Endpoint types) and formats them into a strict JSON list.

Both Agent A and Agent B run **simultaneously**.

---

## 2. The User Experience (UX) Flow

1. **Auto-Generate:** 
   * The user selects a Disease (e.g., "Stargardt") and Section (e.g., "Study Design") and clicks **Generate**.
   * The UI receives the drafted paragraph and drops it into the main text box.
   * The UI receives the alternative recommendations and displays them as a side-panel of checkboxes.
2. **Review & Strategize:** 
   * The user reviews the auto-populated text. If they want to change the strategic direction (e.g., switch from an "Observational" to a "3-Arm Randomized" design), they **check the box** next to that recommendation.
3. **Regenerate (The Rewrite):** 
   * The user clicks **Regenerate**.
   * The system triggers the Drafting Agent's **Self-Correction Loop**. It takes the user's checked recommendation and seamlessly rewrites the entire text box to incorporate that exact strategy.

---

## 3. API Specifications for Angular UI

### A. The "Generate" Button
**Endpoint:** `POST /api/v1/generation/ui/auto-generate`
**Description:** Fires the Drafting and Recommendation agents in parallel.

**Request Payload:**
```json
{
  "disease_name": "Stargardt",
  "phase": "Phase 2",
  "section_name": "Study Design",
  "target_area": "DESIGN"
}
```

**Response Payload:**
```json
{
  "status": "SUCCESS",
  "drafted_text": "This is a Phase 2, multicenter, observational study designed to evaluate the natural progression of Stargardt disease...",
  "recommendations": {
    "items": [
      {"value": "Observational / Natural Course Study"},
      {"value": "3-arm parallel group randomization (1:1:1 ratio)"},
      {"value": "Masking to minimize bias"}
    ]
  }
}
```

### B. The "Regenerate" Button
**Endpoint:** `POST /api/v1/generation/ui/regenerate`
**Description:** Forces the Drafting Agent to rewrite the text based on the user's specific checkbox selection.

**Request Payload:**
```json
{
  "disease_name": "Stargardt",
  "current_draft": "This is a Phase 2, multicenter, observational study designed to evaluate the natural progression of Stargardt disease...",
  "selected_recommendation": "3-arm parallel group randomization (1:1:1 ratio)"
}
```

**Response Payload:**
```json
{
  "status": "SUCCESS",
  "drafted_text": "This is a Phase 2, multicenter, randomized, 3-arm parallel-group study designed to evaluate the safety and efficacy of..."
}
```

---

## 4. Engineering Resiliency

* **Asynchronous Gathering:** The `/ui/auto-generate` endpoint uses Python's `asyncio.gather()` to ensure the LLM inference for drafting and recommendations happens concurrently, cutting the total wait time in half.
* **Bulletproof JSON Parsing:** The Recommendation Agent utilizes a strict Regex pattern (`r'\{.*\}'`) with `re.DOTALL` to guarantee that even if Claude hallucinates conversational markdown around the JSON array, the backend will cleanly slice the JSON out without throwing a `JSONDecodeError`.
* **Stateful Revision:** The `DraftingAgent.revise()` method preserves the context of the original draft, ensuring the rewrite maintains the correct tone and surrounding context rather than generating disjointed sentences.

## 5. UI Implementation Rules

These are the places where your backend's Recommendation Agent actually adds value.

When user clicks Generate:

**Draft Generated**

**Recommendations:**
- [ ] Option A
- [ ] Option B
- [ ] Option C

`[Accept Recommendation]`  
`[Regenerate]`

---

## 6. Comprehensive Section Mapping

### §1 INTRODUCTION

#### 1.1 Disease Background
*Reason: No strategic choices. Just scientific writing.*

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| 1.1.1 Disease Overview | ❌ | ✅ |
| 1.1.2 Epidemiology | ❌ | ✅ |
| 1.1.3 Current Standard of Care | ❌ | ✅ |
| 1.1.4 Unmet Medical Need | ❌ | ✅ |

#### 1.2 Investigational Product Background

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| 1.2.1 Product Description | ❌ | ✅ |
| 1.2.2 Mechanism of Action | ❌ | ✅ |
| 1.2.3 Nonclinical Experience | ❌ | ✅ |
| 1.2.4 Clinical Experience | ❌ | ✅ |

#### 1.3 Scientific Rationale
*Reason: Different historical protocols can justify different approaches.*

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| 1.3.1 Study Rationale | ✅ | ✅ |
| 1.3.2 Benefit-Risk Assessment | ✅ | ✅ |
| 1.3.3 Dose Selection Rationale | ✅ | ✅ |

#### 1.4 Quality by Design

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| 1.4.1 Critical-to-Quality Factors | ✅ | ✅ |
| 1.4.2 Risk-Based Quality Management | ✅ | ✅ |

### §2 OBJECTIVES & ENDPOINTS
*ALL OF THESE SHOULD HAVE RECOMMENDATIONS*

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| 2.1 Primary Objectives | ✅ | ✅ |
| 2.1.1 Primary Efficacy | ✅ | ✅ |
| 2.1.2 Primary Safety | ✅ | ✅ |
| 2.2 Secondary Objectives | ✅ | ✅ |
| 2.2.1 Secondary Efficacy | ✅ | ✅ |
| 2.2.2 Secondary Safety | ✅ | ✅ |
| 2.3 Exploratory Objectives | ✅ | ✅ |
| 2.3.1 Biomarker | ✅ | ✅ |
| 2.3.2 PK/PD | ✅ | ✅ |
| 2.3.3 Quality of Life | ✅ | ✅ |
| 2.4.1 Primary Endpoint | ✅ | ✅ |
| 2.4.2 Key Secondary Endpoints | ✅ | ✅ |
| 2.4.3 Secondary Endpoints | ✅ | ✅ |
| 2.4.4 Exploratory Endpoints | ✅ | ✅ |
| 2.4.5 Safety Endpoints | ✅ | ✅ |
| 2.4.6 PK Endpoints | ✅ | ✅ |
| 2.4.7 PD Endpoints | ✅ | ✅ |
| 2.4.8 Biomarker Endpoints | ✅ | ✅ |

### §3 STUDY DESIGN
*ALL SHOULD HAVE RECOMMENDATIONS*  
*This is where your Recommendation Agent is most valuable.*

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| 3.1 Overall Study Design | ✅ | ✅ |
| 3.2 Study Schema | ✅ | ✅ |
| 3.3 Screening Period | ✅ | ✅ |
| 3.3 Run-in Period | ✅ | ✅ |
| 3.3 Treatment Period | ✅ | ✅ |
| 3.3 Follow-up Period | ✅ | ✅ |
| 3.3 Extension Period | ✅ | ✅ |
| 3.4 Study Population | ✅ | ✅ |
| 3.5 Number of Subjects | ✅ | ✅ |
| 3.6 Study Centers | ✅ | ✅ |
| 3.7 Randomization | ✅ | ✅ |
| 3.8 Stratification | ✅ | ✅ |
| 3.9 Blinding Procedures | ✅ | ✅ |
| 3.11 Dose Escalation Strategy | ✅ | ✅ |
| 3.14 Stopping Rules | ✅ | ✅ |
| 3.16 Data Monitoring Committee | ✅ | ✅ |

### §4 STUDY POPULATION

#### Recommendation Required (✅ Recommendation | ✅ Generate)
* Inclusion Criteria
* Exclusion Criteria
* Washout Requirements
* Withdrawal Criteria

#### Generate Only (❌ Recommendation | ✅ Generate)
* Lifestyle Restrictions
* Contraception Requirements

### §5 ENROLLMENT & RANDOMIZATION

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| Informed Consent Procedures | ❌ | ✅ |
| Randomization Procedures | ✅ | ✅ |
| Emergency Unblinding Procedures | ✅ | ✅ |

### §6 STUDY TREATMENT

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| Investigational Product | ❌ | ✅ |
| Dose and Administration | ✅ | ✅ |
| Treatment Compliance | ✅ | ✅ |
| Drug Accountability | ❌ | ✅ |

### §7 CONCOMITANT MEDICATIONS

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| Allowed Medications | ✅ | ✅ |
| Prohibited Medications | ✅ | ✅ |
| Rescue Medications | ✅ | ✅ |

### §8 STUDY ASSESSMENTS

#### Recommendation Needed (✅ Recommendation | ✅ Generate)
* Schedule of Activities
* Efficacy Assessments
* Disease Scales
* Functional Assessments
* Imaging
* PROs
* PK Assessments
* Biomarker Assessments

#### Generate Only (❌ Recommendation | ✅ Generate)
* AE Collection
* Physical Exam
* Vital Signs
* ECG
* Laboratory Assessments
* Pregnancy Testing
* C-SSRS

### §9 SAFETY

#### Recommendation Needed (✅ Recommendation | ✅ Generate)
* Safety Monitoring
* DMC Oversight

#### Generate Only (❌ Recommendation | ✅ Generate)
* AE Definition
* SAE Definition
* SUSAR Definition
* DLT Definition
* Severity Assessment
* Causality Assessment
* SAE Reporting

### §10 STATISTICAL METHODS
*EVERYTHING SHOULD HAVE RECOMMENDATIONS*

| Subsection | Recommendation | Generate |
| :--- | :---: | :---: |
| Analysis Populations | ✅ | ✅ |
| ITT Population | ✅ | ✅ |
| Safety Population | ✅ | ✅ |
| Per Protocol Population | ✅ | ✅ |
| PK Population | ✅ | ✅ |
| Sample Size Determination | ✅ | ✅ |
| Assumptions | ✅ | ✅ |
| Power Calculations | ✅ | ✅ |
| Primary Efficacy Analysis | ✅ | ✅ |
| Missing Data Handling | ✅ | ✅ |
| Sensitivity Analyses | ✅ | ✅ |
| Multiplicity Adjustment | ✅ | ✅ |

### §11 ETHICS
#### Generate Only (❌ Recommendation | ✅ Generate)
* Declaration of Helsinki
* IRB / Ethics Committee
* Participant Confidentiality
* Clinical Trial Registration

### §12 DATA HANDLING
#### Generate Only (❌ Recommendation | ✅ Generate)
* Source Documentation
* EDC
* Record Retention

### §13 QUALITY MANAGEMENT
#### Recommendation Required (✅ Recommendation | ✅ Generate)
* Monitoring Plan
* Site Monitoring
* Protocol Compliance

### §14 ADMINISTRATIVE

#### Recommendation Required (✅ Recommendation | ✅ Generate)
* Study Committees
* DMC/DSMB
* Endpoint Adjudication Committee
* Steering Committee
* Protocol Amendments
* Study Termination Procedures

#### Generate Only (❌ Recommendation | ✅ Generate)
* Investigator Responsibilities
* Publication Policy

### §15 REFERENCES
#### Generate Only (❌ Recommendation | ✅ Generate)
* Scientific References
* Literature Citations
* Regulatory References
