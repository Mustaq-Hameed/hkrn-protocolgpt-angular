import { FieldDef, ProtocolSectionDef, SubsectionDef } from '../models/protocol-template.model';

// --- Typed builder helpers (keep the data declarative + DRY) -----------------
const txt = (id: string, label: string, placeholder?: string): FieldDef => ({ id, label, type: 'text', placeholder });
const ta = (id: string, label: string): FieldDef => ({ id, label, type: 'textarea' });
const rt = (id: string, label: string): FieldDef => ({ id, label, type: 'rich_text' });
const num = (id: string, label: string, units?: string): FieldDef => ({ id, label, type: 'number', units });
const sel = (id: string, label: string, options: readonly string[]): FieldDef => ({ id, label, type: 'select', options });
const bool = (id: string, label: string): FieldDef => ({ id, label, type: 'boolean' });
const file = (id: string, label: string): FieldDef => ({ id, label, type: 'file_upload' });
const repeater = (
  id: string,
  label: string,
  rowFields: readonly FieldDef[],
  repeaterStyle: 'rows' | 'numbered' | 'references' = 'rows',
): FieldDef => ({ id, label, type: 'repeater', rowFields, repeaterStyle });

/** Subsection holding fields. */
const sub = (number: string, title: string, fields: readonly FieldDef[], complianceNote?: string): SubsectionDef => ({
  id: number,
  number,
  title,
  fields,
  complianceNote,
});
/** Rich-text-only subsection ("X — [rich_text]"). */
const rsub = (number: string, title: string, description?: string, complianceNote?: string): SubsectionDef => ({
  id: number,
  number,
  title,
  description,
  fields: [rt(`${number}.v`, title)],
  complianceNote,
});
/** Parent label that only renders nested children. */
const parent = (number: string, title: string, children: readonly SubsectionDef[]): SubsectionDef => ({
  id: number,
  number,
  title,
  children,
});
// Study Information (front matter) is no longer authored in the Studio — the
// study setup (anchor inputs) is collected on the New Protocol create form and
// seeded into the store. The Studio holds the 15 protocol sections only.

// =============================================================================
// NUMBERED SECTIONS
// =============================================================================
const NUMBERED: readonly ProtocolSectionDef[] = [
  {
    id: 's1',
    number: 1,
    title: 'Introduction (Background & Rationale)',
    description: 'Background, investigational product, and scientific rationale for the study.',
    subsections: [
      parent('1.1', 'Disease Background', [
        sub('1.1.1', 'Disease Overview', [
          rt('1.1.1.patho', 'Pathophysiology'),
          rt('1.1.1.staging', 'Disease Staging'),
          rt('1.1.1.history', 'Natural History'),
          rt('1.1.1.moa', 'MOA Linkage'),
        ]),
        sub('1.1.2', 'Epidemiology', [
          rt('1.1.2.prevalence', 'Global & Regional Prevalence'),
          rt('1.1.2.demographics', 'Demographics'),
          rt('1.1.2.economic', 'Economic Burden'),
          rt('1.1.2.qol', 'QoL Impact'),
        ]),
        sub('1.1.3', 'Current Standard of Care', [
          rt('1.1.3.approved', 'Approved Therapies'),
          rt('1.1.3.guidelines', 'Clinical Guidelines'),
          rt('1.1.3.limitations', 'Limitations'),
        ]),
        sub('1.1.4', 'Unmet Medical Need', [
          rt('1.1.4.gaps', 'Treatment Gaps'),
          rt('1.1.4.nonresponders', '% Non-Responders'),
          rt('1.1.4.subgroups', 'Patient Subgroups'),
        ]),
      ]),
      parent('1.2', 'Investigational Product Background', [
        sub('1.2.1', 'Product Description', [
          txt('1.2.1.chemical', 'Chemical Name'),
          txt('1.2.1.cas', 'CAS Number'),
          txt('1.2.1.mw', 'Molecular Weight'),
          txt('1.2.1.dosage', 'Dosage Form'),
          txt('1.2.1.strength', 'Strength'),
        ]),
        sub('1.2.2', 'Mechanism of Action', [
          txt('1.2.2.target', 'Target'),
          rt('1.2.2.binding', 'Binding'),
          rt('1.2.2.selectivity', 'Selectivity'),
          rt('1.2.2.pathway', 'Pathway'),
          rt('1.2.2.link', 'Therapeutic Link'),
        ]),
        sub('1.2.3', 'Nonclinical Experience', [
          rt('1.2.3.pharmacology', 'Pharmacology'),
          rt('1.2.3.adme', 'ADME'),
          rt('1.2.3.toxicology', 'Toxicology'),
          rt('1.2.3.safetyPharm', 'Safety Pharmacology'),
          rt('1.2.3.margins', 'Safety Margins'),
        ]),
        sub('1.2.4', 'Clinical Experience', [
          rt('1.2.4.phase1', 'Phase 1 Data'),
          rt('1.2.4.prior', 'Prior Studies'),
          rt('1.2.4.safety', 'Safety Summary'),
          txt('1.2.4.ib', 'Current IB Version'),
        ]),
      ]),
      parent('1.3', 'Scientific Rationale', [
        rsub('1.3.1', 'Study Rationale'),
        rsub('1.3.2', 'Benefit-Risk Assessment'),
        rsub('1.3.3', 'Dose Selection Rationale'),
      ]),
      parent('1.4', 'Quality by Design (QbD)', [
        rsub('1.4.1', 'Critical-to-Quality Factors'),
        rsub('1.4.2', 'Risk-Based Quality Management'),
      ]),
    ],
  },
  {
    id: 's2',
    number: 2,
    title: 'Study Objectives and Endpoints',
    description: 'Primary, secondary, and exploratory objectives with their corresponding endpoints.',
    subsections: [
      parent('2.1', 'Primary Objectives', [
        rsub('2.1.1', 'Primary Efficacy'),
        rsub('2.1.2', 'Primary Safety'),
      ]),
      parent('2.2', 'Secondary Objectives', [
        rsub('2.2.1', 'Secondary Efficacy'),
        rsub('2.2.2', 'Secondary Safety'),
      ]),
      parent('2.3', 'Exploratory Objectives', [
        rsub('2.3.1', 'Biomarker'),
        rsub('2.3.2', 'PK/PD'),
        rsub('2.3.3', 'Quality of Life'),
      ]),
      parent('2.4', 'Endpoints', [
        rsub('2.4.1', 'Primary Endpoint', undefined, 'Per ICH E9(R1), specify the estimand (population, variable, intercurrent-event handling, summary measure).'),
        rsub('2.4.2', 'Key Secondary Endpoints'),
        rsub('2.4.3', 'Secondary Endpoints'),
        rsub('2.4.4', 'Exploratory Endpoints'),
        rsub('2.4.5', 'Safety Endpoints'),
        rsub('2.4.6', 'PK Endpoints'),
        rsub('2.4.7', 'PD Endpoints'),
        rsub('2.4.8', 'Biomarker Endpoints'),
      ]),
    ],
  },
  {
    id: 's3',
    number: 3,
    title: 'Study Design',
    description: 'Overall design, periods, randomization, blinding, and oversight.',
    subsections: [
      sub('3.1', 'Overall Study Design', [
        txt('3.1.type', 'Study Type'),
        rt('3.1.features', 'Key Design Features'),
        rt('3.1.arms', 'Arms'),
        rt('3.1.rationale', 'Rationale'),
      ]),
      sub('3.2', 'Study Schema', [
        rt('3.2.flow', 'Visual Flow Description'),
        file('3.2.diagram', 'Schema Diagram Upload'),
      ]),
      parent('3.3', 'Study Periods', [
        sub('3.3.1', 'Screening Period', [
          txt('3.3.1.duration', 'Duration'),
          rt('3.3.1.procedures', 'Procedures'),
          ta('3.3.1.rescreen', 'Re-screen Policy'),
          ta('3.3.1.icf', 'ICF Process'),
        ]),
        sub('3.3.2', 'Run-in Period', [
          ta('3.3.2.purpose', 'Purpose'),
          txt('3.3.2.duration', 'Duration'),
          ta('3.3.2.meds', 'Medications'),
          ta('3.3.2.compliance', 'Compliance Check'),
        ]),
        sub('3.3.3', 'Treatment Period', [
          txt('3.3.3.duration', 'Duration'),
          rt('3.3.3.visits', 'Visit Schedule'),
          rt('3.3.3.assessments', 'Assessments'),
          rt('3.3.3.ip', 'IP Administration'),
        ]),
        sub('3.3.4', 'Follow-up Period', [
          txt('3.3.4.duration', 'Duration'),
          txt('3.3.4.visitType', 'Visit Type'),
          ta('3.3.4.purpose', 'Purpose'),
          rt('3.3.4.safety', 'Safety Focus'),
        ]),
        sub('3.3.5', 'Extension Period', [
          ta('3.3.5.eligibility', 'Eligibility'),
          txt('3.3.5.dose', 'Dose'),
          txt('3.3.5.duration', 'Duration'),
          bool('3.3.5.consent', 'Separate Consent Required'),
        ]),
      ]),
      parent('3.4', 'Study Population', [
        rsub('3.4.1', 'Inclusion Criteria'),
        rsub('3.4.2', 'Exclusion Criteria'),
      ]),
      sub('3.5', 'Number of Subjects', [
        num('3.5.total', 'Total Enrollment', 'subjects'),
        num('3.5.perArm', 'Subjects per Arm', 'subjects'),
        ta('3.5.replacement', 'Replacement Rules'),
      ]),
      sub('3.6', 'Study Centers', [
        rt('3.6.locations', 'Site Locations'),
        txt('3.6.regions', 'Geographic Regions'),
        ta('3.6.investigators', 'Investigators'),
      ]),
      sub('3.7', 'Randomization', [
        txt('3.7.system', 'System'),
        txt('3.7.ratio', 'Ratio'),
        ta('3.7.timing', 'Timing'),
        ta('3.7.stratification', 'Stratification'),
      ]),
      sub('3.8', 'Stratification', [
        ta('3.8.severity', 'Disease Severity'),
        txt('3.8.region', 'Region'),
        ta('3.8.prior', 'Prior Treatment'),
      ]),
      sub('3.9', 'Blinding Procedures', [
        sel('3.9.level', 'Level of Blind', ['Open-label', 'Single-blind', 'Double-blind', 'Triple-blind']),
        rt('3.9.maintenance', 'Maintenance'),
        rt('3.9.unblinding', 'Emergency Unblinding'),
      ]),
      parent('3.11', 'Dose Escalation Strategy', [
        rsub('3.11.1', 'Cohort Escalation'),
        rsub('3.11.2', 'Staggered Dosing'),
        rsub('3.11.3', 'Dose-Limiting Toxicity Definition'),
      ]),
      parent('3.14', 'Stopping Rules', [
        rsub('3.14.1', 'Safety Stopping Rules'),
        rsub('3.14.2', 'Dose Suspension Rules'),
        rsub('3.14.3', 'Early Termination Rules'),
      ]),
      parent('3.16', 'Data Monitoring Committee', [
        rsub('3.16.1', 'Responsibilities'),
        sub('3.16.2', 'Review Frequency', [txt('3.16.2.v', 'Review Frequency')]),
        sub('3.16.3', 'DMC Charter', [ta('3.16.3.v', 'DMC Charter')]),
      ]),
    ],
  },
  {
    id: 's4',
    number: 4,
    title: 'Study Population',
    description: 'Eligibility criteria, restrictions, and withdrawal provisions.',
    subsections: [
      sub(
        '4.1',
        'Inclusion Criteria',
        [repeater('4.1.criteria', 'Inclusion Criteria', [ta('criterion', 'Criterion')], 'numbered')],
        'Criteria must be objective, verifiable, and consistent with the analysis populations (ICH E6(R3)).',
      ),
      sub('4.2', 'Exclusion Criteria', [
        repeater('4.2.criteria', 'Exclusion Criteria', [ta('criterion', 'Criterion')], 'numbered'),
      ]),
      rsub('4.3', 'Lifestyle Restrictions'),
      sub('4.4', 'Contraception Requirements', [
        ta('4.4.wocbp', 'WOCBP Definition'),
        rt('4.4.methods', 'Acceptable Methods'),
        txt('4.4.duration', 'Duration Post-Dose'),
      ]),
      sub('4.5', 'Washout Requirements', [
        repeater(
          '4.5.rows',
          'Washout Requirements',
          [txt('priorTherapy', 'Prior Therapy'), txt('duration', 'Duration'), txt('method', 'Calculation Method')],
          'rows',
        ),
      ]),
      sub('4.7', 'Participant Withdrawal Criteria', [
        rt('4.7.mandatory', 'Mandatory Withdrawal'),
        rt('4.7.voluntary', 'Voluntary Withdrawal'),
        rt('4.7.investigator', 'Investigator-Initiated'),
        rt('4.7.post', 'Post-Withdrawal Procedures'),
      ]),
    ],
  },
  {
    id: 's5',
    number: 5,
    title: 'Enrollment and Randomization',
    description: 'Consent, randomization, and emergency unblinding procedures.',
    subsections: [
      sub('5.2', 'Informed Consent Procedures', [
        ta('5.2.who', 'Who Obtains Consent'),
        ta('5.2.language', 'Language'),
        ta('5.2.lar', 'LAR Provisions'),
        ta('5.2.reconsent', 'Re-consent Triggers'),
      ]),
      sub('5.5', 'Randomization Procedures', [
        txt('5.5.system', 'IVRS/IWRS System'),
        rt('5.5.process', 'Step-by-step Process'),
        ta('5.5.timing', 'Timing'),
        ta('5.5.output', 'Output Description'),
        ta('5.5.backup', 'Backup Procedures'),
      ]),
      sub('5.8', 'Emergency Unblinding Procedures', [
        ta('5.8.necessity', 'Medical Necessity Criterion'),
        rt('5.8.mechanism', 'Mechanism'),
        ta('5.8.documentation', 'Documentation Requirements'),
        ta('5.8.notification', 'Notification Timeline'),
      ]),
    ],
  },
  {
    id: 's6',
    number: 6,
    title: 'Study Treatment (Study Intervention)',
    description: 'Investigational product, dosing, compliance, and accountability.',
    subsections: [
      parent('6.1', 'Investigational Product', [
        rsub('6.1.1', 'Description'),
        rsub('6.1.2', 'Formulation'),
        rsub('6.1.3', 'Packaging & Labeling'),
      ]),
      sub('6.2', 'Dose and Administration', [
        rt('6.2.levels', 'Dose Levels'),
        txt('6.2.route', 'Route'),
        txt('6.2.frequency', 'Frequency'),
        rt('6.2.titration', 'Titration Schedule'),
      ]),
      sub('6.3', 'Treatment Compliance', [
        ta('6.3.definition', 'Compliance Definition'),
        ta('6.3.measurement', 'Measurement Method'),
        rt('6.3.action', 'Action for Non-compliance'),
      ]),
      parent('6.5', 'Drug Accountability', [
        rsub('6.5.1', 'Storage Requirements'),
        rsub('6.5.2', 'Handling Procedures'),
        rsub('6.5.3', 'Disposal Procedures'),
        rsub('6.5.4', 'Accountability Logs'),
      ]),
    ],
  },
  {
    id: 's7',
    number: 7,
    title: 'Concomitant Medications and Procedures',
    description: 'Allowed, prohibited, and rescue medications.',
    subsections: [
      rsub('7.1', 'Allowed Medications'),
      rsub('7.2', 'Prohibited Medications'),
      sub('7.3', 'Rescue Medications', [
        ta('7.3.trigger', 'Trigger'),
        txt('7.3.drug', 'Drug and Dose'),
        ta('7.3.notification', 'Notification Requirements'),
        ta('7.3.impact', 'Impact on Analysis'),
      ]),
    ],
  },
  {
    id: 's8',
    number: 8,
    title: 'Study Assessments',
    description: 'Schedule of Activities plus efficacy, safety, PK, and biomarker assessments.',
    subsections: [
      { id: '8.1', number: '8.1', title: 'Schedule of Activities (SoA)', embed: 'soa' },
      parent('8.2', 'Efficacy Assessments', [
        rsub('8.2.1', 'Disease Scales'),
        rsub('8.2.2', 'Functional Assessments'),
        rsub('8.2.3', 'Imaging'),
        rsub('8.2.4', 'Patient-Reported Outcomes (PROs)'),
      ]),
      parent('8.3', 'Safety Assessments', [
        rsub('8.3.1', 'Adverse Events Collection'),
        rsub('8.3.2', 'Physical Exam'),
        rsub('8.3.3', 'Vital Signs'),
        rsub('8.3.4', 'ECG Assessments'),
        rsub('8.3.5', 'Laboratory Assessments'),
        rsub('8.3.6', 'Pregnancy Testing'),
        rsub('8.3.7', 'C-SSRS / Suicidality'),
      ]),
      parent('8.4', 'Pharmacokinetic Assessments', [
        rsub('8.4.1', 'Blood Sampling Schedule'),
        rsub('8.4.2', 'PK Parameters'),
        rsub('8.4.3', 'Bioanalytical Methods'),
      ]),
      parent('8.6', 'Biomarker Assessments', [
        rsub('8.6.1', 'Genetic Biomarkers'),
        rsub('8.6.2', 'Molecular Biomarkers'),
        rsub('8.6.3', 'Exploratory Biomarkers'),
      ]),
    ],
  },
  {
    id: 's9',
    number: 9,
    title: 'Safety Definitions, Reporting, and Responsibilities',
    description: 'Safety definitions, severity/causality assessment, and monitoring.',
    subsections: [
      parent('9.1', 'Safety Definitions', [
        rsub('9.1.1', 'Adverse Event (AE) Definition'),
        rsub('9.1.2', 'Serious Adverse Event (SAE) Definition', undefined, 'SAE criteria must align with ICH E2A; confirm 24-hour sponsor notification timelines.'),
        rsub('9.1.3', 'SUSAR Definition'),
        rsub('9.1.4', 'Dose-Limiting Toxicity (DLT) Definition'),
      ]),
      rsub('9.2', 'Severity Assessment', 'CTCAE grading.'),
      rsub('9.3', 'Causality Assessment'),
      rsub('9.5', 'SAE Reporting Procedures', undefined, 'Expedited reporting timelines (7/15-day) must be specified per ICH E2A.'),
      parent('9.11', 'Safety Monitoring', [
        rsub('9.11.1', 'Laboratory Monitoring'),
        rsub('9.11.2', 'ECG Monitoring'),
        rsub('9.11.3', 'Vital Signs Monitoring'),
        rsub('9.11.4', 'DMC Oversight'),
      ]),
    ],
  },
  {
    id: 's10',
    number: 10,
    title: 'Statistical Methods',
    description: 'Analysis populations, sample size, and analysis strategy.',
    subsections: [
      parent('10.2', 'Analysis Populations', [
        rsub('10.2.1', 'ITT Population'),
        rsub('10.2.2', 'Safety Population'),
        rsub('10.2.3', 'Per-Protocol Population'),
        rsub('10.2.4', 'PK Population'),
      ]),
      parent('10.3', 'Sample Size Determination', [
        rsub('10.3.1', 'Assumptions'),
        rsub('10.3.2', 'Power Calculations', undefined, 'State the target power, alpha, effect size, and dropout assumptions explicitly.'),
      ]),
      rsub('10.4', 'Primary Efficacy Analysis'),
      parent('10.12', 'Missing Data Handling', [
        rsub('10.12.1', 'Imputation Methods'),
        rsub('10.12.2', 'Sensitivity Analyses'),
      ]),
      rsub('10.13', 'Multiplicity Adjustment'),
    ],
  },
  {
    id: 's11',
    number: 11,
    title: 'Ethical and Regulatory Considerations',
    description: 'Ethical framework, oversight, and registration.',
    subsections: [
      rsub('11.1', 'Declaration of Helsinki'),
      rsub('11.3', 'IRB / Ethics Committee'),
      rsub('11.5', 'Participant Confidentiality'),
      rsub('11.8', 'Clinical Trial Registration'),
    ],
  },
  {
    id: 's12',
    number: 12,
    title: 'Data Handling and Record Keeping',
    description: 'Source data, electronic capture, and retention.',
    subsections: [
      rsub('12.1', 'Source Documentation'),
      sub('12.3', 'Electronic Data Capture (EDC)', [
        txt('12.3.system', 'EDC System'),
        ta('12.3.validation', 'Validation Status'),
        rt('12.3.access', 'Access Controls'),
        rt('12.3.audit', 'Audit Trail Description'),
      ]),
      sub('12.6', 'Record Retention', [
        txt('12.6.duration', 'Retention Duration'),
        txt('12.6.notice', 'Destruction Notification Period'),
        ta('12.6.authorization', 'Authorization Requirements'),
      ]),
    ],
  },
  {
    id: 's13',
    number: 13,
    title: 'Quality Management and Quality Assurance',
    description: 'Monitoring strategy and protocol compliance.',
    subsections: [
      sub('13.1', 'Monitoring Plan', [
        rt('13.1.approach', 'Monitoring Approach'),
        rt('13.1.kri', 'Key Risk Indicators'),
        rt('13.1.central', 'Central Monitoring'),
        rt('13.1.onsite', 'On-site Monitoring'),
      ]),
      sub('13.2', 'Site Monitoring', [
        rt('13.2.siv', 'SIV Description'),
        txt('13.2.frequency', 'Routine Visit Frequency'),
        rt('13.2.closeout', 'Close-out Procedures'),
      ]),
      sub('13.4', 'Protocol Compliance', [
        ta('13.4.minor', 'Minor Deviation Definition'),
        ta('13.4.major', 'Major Deviation Definition'),
        rt('13.4.reporting', 'Reporting Procedures'),
        rt('13.4.capa', 'CAPA Process'),
      ]),
    ],
  },
  {
    id: 's14',
    number: 14,
    title: 'Administrative and Regulatory Procedures',
    description: 'Responsibilities, committees, amendments, and termination.',
    subsections: [
      rsub('14.1', 'Investigator Responsibilities'),
      parent('14.4', 'Study Committees', [
        rsub('14.4.1', 'DMC/DSMB'),
        rsub('14.4.2', 'Endpoint Adjudication Committee'),
        rsub('14.4.3', 'Steering Committee'),
      ]),
      sub('14.5', 'Protocol Amendments', [
        rt('14.5.substantial', 'Substantial Amendment Process'),
        rt('14.5.nonsubstantial', 'Non-substantial Amendment Process'),
        rt('14.5.workflow', 'Approval Workflow'),
        ta('14.5.reconsent', 'Re-consent Requirements'),
      ]),
      rsub('14.6', 'Publication Policy'),
      rsub('14.9', 'Study Termination Procedures'),
    ],
  },
  {
    id: 's15',
    number: 15,
    title: 'References',
    description: 'Scientific, literature, and regulatory references.',
    subsections: [
      sub('15.1', 'Scientific References', [
        repeater('15.1.refs', 'Scientific References', [ta('reference', 'Reference')], 'references'),
      ]),
      sub('15.2', 'Literature Citations', [
        repeater('15.2.refs', 'Literature Citations', [ta('reference', 'Reference')], 'references'),
      ]),
      sub('15.3', 'Regulatory References', [
        repeater('15.3.refs', 'Regulatory References', [ta('reference', 'Reference')], 'references'),
      ]),
    ],
  },
];

/** The ICH E6(R3) protocol template — the 15 numbered sections (§1–§15). */
export const PROTOCOL_SECTIONS: readonly ProtocolSectionDef[] = [...NUMBERED];
