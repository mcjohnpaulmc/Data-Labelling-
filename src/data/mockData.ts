import { 
  AIProvider, 
  ModelRegistryEntry, 
  GoldDataset, 
  BenchmarkProject, 
  EvaluationRun, 
  GroundTruthComparisonItem, 
  RLHFCorrection, 
  PreferencePair, 
  PromptFailure, 
  AgentFeedback 
} from '../types';

export const initialProviders: AIProvider[] = [
  { id: 'p1', name: 'Google', displayName: 'Google Vertex AI', enabled: true, apiKeySet: true, endpoint: 'https://any-api.com/vertex' },
  { id: 'p2', name: 'OpenAI', displayName: 'OpenAI Platform', enabled: true, apiKeySet: true, endpoint: 'https://api.openai.com/v1' },
  { id: 'p3', name: 'Anthropic', displayName: 'Anthropic Console', enabled: true, apiKeySet: true, endpoint: 'https://api.anthropic.com/v1' },
  { id: 'p4', name: 'Mistral', displayName: 'Mistral La Plateforme', enabled: true, apiKeySet: false, endpoint: 'https://api.mistral.ai/v1' },
  { id: 'p5', name: 'Meta', displayName: 'Meta LLaMA API', enabled: false, apiKeySet: false, endpoint: 'https://api.meta.com' },
  { id: 'p6', name: 'Ollama', displayName: 'Ollama Local Host', enabled: true, apiKeySet: true, endpoint: 'http://localhost:11434' },
  { id: 'p7', name: 'LocalSLM', displayName: 'Fine-Tuned SLMs', enabled: true, apiKeySet: true, endpoint: 'http://slm-cluster-internal' },
  { id: 'p8', name: 'XDAS', displayName: 'XDAS Agent Connector', enabled: true, apiKeySet: true, endpoint: 'http://xdas-engine-internal' }
];

export const initialModels: ModelRegistryEntry[] = [
  {
    id: 'm1',
    name: 'Gemini 2.5 Flash',
    version: '2.5-prod-y',
    provider: 'Google',
    endpoint: 'vertex://gemini-2.5-flash',
    apiKeyRef: 'SEC-VERTEX-KEY-09',
    promptTemplate: 'You are an accurate OCR extraction agent. Locate and format the field {{fieldName}} from the document within <value></value> tags.',
    category: 'LLM'
  },
  {
    id: 'm2',
    name: 'Claude 3.5 Sonnet',
    version: '3.5-v2',
    provider: 'Anthropic',
    endpoint: 'api://claude-3-5-sonnet',
    apiKeyRef: 'SEC-ANTHROPIC-KEY',
    promptTemplate: 'Extract the requested fields as strict JSON mapping: {{fieldName}}.',
    category: 'LLM'
  },
  {
    id: 'm3',
    name: 'GPT-4o Mini',
    version: '4o-mini-2024-07-18',
    provider: 'OpenAI',
    endpoint: 'api://gpt-4o-mini',
    apiKeyRef: 'SEC-OPENAI-KEY-MAIN',
    promptTemplate: 'System: Extract details as structured JSON. User: Extract {{fieldName}}.',
    category: 'LLM'
  },
  {
    id: 'm4',
    name: 'Llama 3 8B (Ollama)',
    version: '3-8b-instruct',
    provider: 'Ollama',
    endpoint: 'http://localhost:11434/api/generate',
    apiKeyRef: 'NONE_LOCAL',
    promptTemplate: 'Extract invoice value. Under any circumstances skip introduction, just print the JSON.',
    category: 'LLM'
  },
  {
    id: 'm5',
    name: 'Invoice-SLM-v2b (Fine-Tuned Llama-3.1-8B)',
    version: '2.14-distilled-invoice',
    provider: 'LocalSLM',
    endpoint: 'http://slm-cluster-internal/predict/invoice',
    apiKeyRef: 'SEC-INTERNAL-SLM',
    promptTemplate: '[INST] Extract invoice data. Target Schema: {{fieldName}} [/INST]',
    category: 'SLM'
  },
  {
    id: 'm6',
    name: 'Legal-SLM-Phi4',
    version: '1.0.3-phi4-legal',
    provider: 'LocalSLM',
    endpoint: 'http://slm-cluster-internal/predict/legal',
    apiKeyRef: 'SEC-INTERNAL-SLM',
    promptTemplate: '[INST] Classify clause: {{fieldName}} [/INST]',
    category: 'SLM'
  },
  {
    id: 'm7',
    name: 'XDAS Invoicing Orchestrator',
    version: '3.1-orch-xdas',
    provider: 'XDAS',
    endpoint: 'http://xdas-engine-internal/agent/invoice-flow',
    apiKeyRef: 'SEC-XDAS-INTERNAL',
    promptTemplate: 'Double-pass Agent with OCR parser, validation ruleset {{fieldName}}.',
    category: 'Agent'
  },
  {
    id: 'm8',
    name: 'Tesseract 5.0 (OCR)',
    version: '5.0.0-ubuntu',
    provider: 'LocalSLM',
    endpoint: 'docker://tesseract-ocr-prod',
    apiKeyRef: 'NONE',
    promptTemplate: 'HOCR formatting output raw stream.',
    category: 'OCR'
  }
];

export const initialDatasets: GoldDataset[] = [
  { id: 'd1', name: 'Fortune 500 Invoices Gold Set', version: 'v3.2', status: 'Approved', rowCount: 1500, lineage: 'S3 Ingest -> Redact PII -> Human Review v3', createdDate: '2026-05-18' },
  { id: 'd2', name: 'EU Financial Statements Dataset', version: 'v1.0', status: 'Approved', rowCount: 450, lineage: 'SFTP Batch Upload -> PII Scrubbing -> Dual Expert Sign-Off', createdDate: '2026-06-01' },
  { id: 'd3', name: 'Healthcare Medical Bills Sample', version: 'v2.1-draft', status: 'In Review', rowCount: 200, lineage: 'EMR API Pull -> Strict HIPAA Masking -> Pending Review', createdDate: '2026-06-07' },
  { id: 'd4', name: 'Synthetic E-Commerce Receipts', version: 'v1.4', status: 'Approved', rowCount: 5000, lineage: 'Synthetic Generator v2 -> Schema Check', createdDate: '2026-06-05' }
];

export const initialProjects: BenchmarkProject[] = [
  {
    id: 'p_b1',
    name: 'Invoice Extraction Benchmark Q2',
    datasetId: 'd1',
    selectedModels: ['m1', 'm2', 'm3', 'm5', 'm7'],
    selectedMetrics: ['Accuracy', 'Precision', 'Recall', 'F1', 'Coverage', 'Invoice Accuracy', 'Correction Rate', 'Hallucination Rate'],
    createdDate: '2026-06-02'
  },
  {
    id: 'p_b2',
    name: 'EU Compliance Audit Benchmark',
    datasetId: 'd2',
    selectedModels: ['m1', 'm2', 'm6'],
    selectedMetrics: ['Accuracy', 'Coverage', 'Hallucination Rate'],
    createdDate: '2026-06-08'
  }
];

export const initialRuns: EvaluationRun[] = [
  {
    id: 'run_1',
    name: 'Weekly Invoice Eval - Run #4',
    projectName: 'Invoice Extraction Benchmark Q2',
    datasetName: 'Fortune 500 Invoices Gold Set',
    modelsCount: 5,
    status: 'Completed',
    startedAt: '2026-06-08 09:12:05',
    completedAt: '2026-06-08 09:28:44',
    metrics: [
      {
        modelId: 'm7', // XDAS Agent
        accuracy: 97.4,
        precision: 98.1,
        recall: 96.8,
        f1: 97.4,
        coverage: 99.2,
        hallucinationRate: 0.15,
        invoiceAccuracy: 96.5,
        correctionRate: 2.1
      },
      {
        modelId: 'm2', // Claude 3.5 Sonnet
        accuracy: 94.8,
        precision: 95.5,
        recall: 94.2,
        f1: 94.8,
        coverage: 98.5,
        hallucinationRate: 0.40,
        invoiceAccuracy: 93.0,
        correctionRate: 4.8
      },
      {
        modelId: 'm1', // Gemini 2.5 Flash
        accuracy: 91.2,
        precision: 92.0,
        recall: 90.6,
        f1: 91.3,
        coverage: 97.0,
        hallucinationRate: 0.90,
        invoiceAccuracy: 89.2,
        correctionRate: 8.5
      },
      {
        modelId: 'm3', // GPT-4o Mini
        accuracy: 89.5,
        precision: 89.8,
        recall: 89.2,
        f1: 89.5,
        coverage: 96.2,
        hallucinationRate: 1.10,
        invoiceAccuracy: 86.8,
        correctionRate: 10.4
      },
      {
        modelId: 'm5', // Invoice-SLM-v2b
        accuracy: 92.5,
        precision: 93.1,
        recall: 92.0,
        f1: 92.5,
        coverage: 98.0,
        hallucinationRate: 0.65,
        invoiceAccuracy: 91.0,
        correctionRate: 6.9
      }
    ]
  },
  {
    id: 'run_2',
    name: 'Compliance Sweep - Baseline Alpha',
    projectName: 'EU Compliance Audit Benchmark',
    datasetName: 'EU Financial Statements Dataset',
    modelsCount: 3,
    status: 'Completed',
    startedAt: '2026-06-09 11:00:12',
    completedAt: '2026-06-09 11:14:30',
    metrics: [
      {
        modelId: 'm2',
        accuracy: 95.2,
        precision: 96.0,
        recall: 94.5,
        f1: 95.2,
        coverage: 98.0,
        hallucinationRate: 0.30,
        invoiceAccuracy: 94.0,
        correctionRate: 3.5
      },
      {
        modelId: 'm6',
        accuracy: 91.8,
        precision: 92.5,
        recall: 91.2,
        f1: 91.8,
        coverage: 95.5,
        hallucinationRate: 0.95,
        invoiceAccuracy: 89.8,
        correctionRate: 8.0
      },
      {
        modelId: 'm1',
        accuracy: 88.4,
        precision: 89.0,
        recall: 87.9,
        f1: 88.4,
        coverage: 94.0,
        hallucinationRate: 1.50,
        invoiceAccuracy: 85.0,
        correctionRate: 12.1
      }
    ]
  },
  {
    id: 'run_3',
    name: 'Daily Scheduled Auto-Regression',
    projectName: 'Invoice Extraction Benchmark Q2',
    datasetName: 'Fortune 500 Invoices Gold Set',
    modelsCount: 4,
    status: 'Evaluating',
    startedAt: '2026-06-09 18:00:00',
    completedAt: '—',
    metrics: []
  }
];

export const initialComparisonItems: GroundTruthComparisonItem[] = [
  {
    id: 'c1',
    fieldName: 'Invoice Total',
    groundTruth: '$14,245.50',
    modelOutputs: [
      { modelId: 'm2', modelName: 'Claude 3.5 Sonnet', output: '$14,245.50', status: 'match' },
      { modelId: 'm5', modelName: 'Invoice-SLM-v2b', output: '$14,245.50', status: 'match' },
      { modelId: 'm7', modelName: 'XDAS Orchestrator', output: '$14,245.50', status: 'match' },
      { modelId: 'm1', modelName: 'Gemini 2.5 Flash', output: '$14,245.00', status: 'mismatch' },
      { modelId: 'm3', modelName: 'GPT-4o Mini', output: 'Invoice amount is $14,245.50 total', status: 'hallucinated' }
    ]
  },
  {
    id: 'c2',
    fieldName: 'Tax Registration No.',
    groundTruth: 'EU34920491',
    modelOutputs: [
      { modelId: 'm2', modelName: 'Claude 3.5 Sonnet', output: 'EU34920491', status: 'match' },
      { modelId: 'm5', modelName: 'Invoice-SLM-v2b', output: 'EU34920491', status: 'match' },
      { modelId: 'm7', modelName: 'XDAS Orchestrator', output: 'EU34920491', status: 'match' },
      { modelId: 'm1', modelName: 'Gemini 2.5 Flash', output: '', status: 'missing' },
      { modelId: 'm3', modelName: 'GPT-4o Mini', output: 'EU34920491-TAX', status: 'mismatch' }
    ]
  },
  {
    id: 'c3',
    fieldName: 'Issue Date',
    groundTruth: '2026-05-15',
    modelOutputs: [
      { modelId: 'm2', modelName: 'Claude 3.5 Sonnet', output: '2026-05-15', status: 'match' },
      { modelId: 'm5', modelName: 'Invoice-SLM-v2b', output: '05/15/2026', status: 'mismatch' }, // Format error/mismatch
      { modelId: 'm7', modelName: 'XDAS Orchestrator', output: '2026-05-15', status: 'match' },
      { modelId: 'm1', modelName: 'Gemini 2.5 Flash', output: '2026-05-15', status: 'match' },
      { modelId: 'm3', modelName: 'GPT-4o Mini', output: '2026-05-15', status: 'match' }
    ]
  },
  {
    id: 'c4',
    fieldName: 'IBAN Number',
    groundTruth: 'DE89370400440532013000',
    modelOutputs: [
      { modelId: 'm2', modelName: 'Claude 3.5 Sonnet', output: 'DE89370400440532013000', status: 'match' },
      { modelId: 'm5', modelName: 'Invoice-SLM-v2b', output: 'DE89370400440532013000', status: 'match' },
      { modelId: 'm7', modelName: 'XDAS Orchestrator', output: 'DE89370400440532013000', status: 'match' },
      { modelId: 'm1', modelName: 'Gemini 2.5 Flash', output: 'DE893704004405320', status: 'mismatch' }, // truncated
      { modelId: 'm3', modelName: 'GPT-4o Mini', output: 'DE89370400440532013000 (Citi)', status: 'hallucinated' }
    ]
  }
];

export const initialCorrections: RLHFCorrection[] = [
  {
    id: 'rlhf_c1',
    fieldName: 'Vendor Name',
    groundTruth: 'Acme Logistics GmbH',
    modelOutput: 'Acme Logistics',
    reviewerCorrection: 'Acme Logistics GmbH',
    modelId: 'm5',
    schemaId: 'schema_invoice',
    source: 'Weekly Invoice Run v4',
    correctedDate: '2026-06-08 14:22:15',
    confidence: 0.98,
    slmCandidate: true
  },
  {
    id: 'rlhf_c2',
    fieldName: 'Line Item 1 Unit Price',
    groundTruth: '124.50',
    modelOutput: '12450',
    reviewerCorrection: '124.50',
    modelId: 'm5',
    schemaId: 'schema_invoice',
    source: 'Daily Backlog Batch',
    correctedDate: '2026-06-08 15:40:02',
    confidence: 0.99,
    slmCandidate: true
  },
  {
    id: 'rlhf_c3',
    fieldName: 'VAT Percentage',
    groundTruth: '19%',
    modelOutput: '19.0',
    reviewerCorrection: '19%',
    modelId: 'm1',
    schemaId: 'schema_invoice',
    source: 'Batch Evaluation',
    correctedDate: '2026-06-07 10:11:44',
    confidence: 0.85,
    slmCandidate: false // Lower confidence/redundant format
  },
  {
    id: 'rlhf_c4',
    fieldName: 'Contract Termination Period',
    groundTruth: '90 days prior to expiry',
    modelOutput: '90 days',
    reviewerCorrection: '90 days prior to expiry',
    modelId: 'm6',
    schemaId: 'schema_legal',
    source: 'Manual Verification',
    correctedDate: '2026-06-09 10:05:00',
    confidence: 0.95,
    slmCandidate: true
  },
  {
    id: 'rlhf_c5',
    fieldName: 'Billed Entity State',
    groundTruth: 'Nordrhein-Westfalen',
    modelOutput: 'NRW',
    reviewerCorrection: 'Nordrhein-Westfalen',
    modelId: 'm5',
    schemaId: 'schema_invoice',
    source: 'Daily Ingestion Check',
    correctedDate: '2026-06-09 15:12:10',
    confidence: 0.92,
    slmCandidate: true
  }
];

export const initialPreferences: PreferencePair[] = [
  {
    id: 'pref_1',
    category: 'Invoice Parsing Summarization',
    prompt: 'Summarize the payment terms and notes from the footer of this document:\n"Payment due strictly within 30 days of invoice date. Early settlement discount of 2% applicable if paid within 10 days. Late payments subject to 8% interest per annum."',
    responseA: 'The payment terms specify that the balance must be settled within 30 days. An early payment discount of 2% is offered if paid within 10 days, while outstanding payments will accumulate interest at 8% per year.',
    responseB: 'Terms: 30 days net. Discount: 2% cash discount for payments within 10 days. Default interest: 8% p.a. calculated daily.',
    modelA: 'm2', // Claude 3.5 Sonnet
    modelB: 'm5', // Invoice-SLM-v2b
    chosen: 'A',
    votedDate: '2026-06-08 16:30'
  },
  {
    id: 'pref_2',
    category: 'Complex Clause Extraction',
    prompt: 'Extract details on Limitation of Liability from clause 14:\n"Neither party shall be liable for indirect or consequential damages. Maximum aggregate liability under this agreement is restricted to $50,000 or total fees paid in the past 12 months, whichever is greater."',
    responseA: 'Under Clause 14, liability for indirect/consequential damages is waived. The global liability cap is set at the larger of: (1) $50,000, or (2) Total fees paid during the preceding 12-month period.',
    responseB: 'Liability cap is restricted to $50,000 minimum or total fees paid in past 12 months. Consequential damages are excluded. Liability is mutual.',
    modelA: 'm1', // Gemini 2.5 Flash
    modelB: 'm6', // Legal-SLM-Phi4
    chosen: 'B',
    votedDate: '2026-06-09 11:24'
  },
  {
    id: 'pref_3',
    category: 'Strict JSON Alignment',
    prompt: 'Generate an extraction object containing the following keys: invoiceId, duedate, totalGross, provider.\nReference Invoice # INV-2026-904, issued yesterday, due June 30, grossing 845.20 EUR from Shell PLC.',
    responseA: '```json\n{\n  "invoiceId": "INV-2026-904",\n  "duedate": "2026-06-30",\n  "totalGross": 845.20,\n  "provider": "Shell PLC"\n}\n```',
    responseB: 'Here is the extracted data you requested:\n{\n  "invoiceId": "INV-2026-904",\n  "duedate": "30 June",\n  "totalGross": "845.20 EUR",\n  "provider": "Shell PLC"\n}',
    modelA: 'm5', // Invoice-SLM-v2b
    modelB: 'm3', // GPT-4o Mini
    chosen: undefined, // Pending review!
    votedDate: undefined
  },
  {
    id: 'pref_4',
    category: 'System Address Parsing',
    prompt: 'Parse standard address fields for: 10 Downing Street, Westminster, London SW1A 2AA, England.',
    responseA: '{\n  "street": "10 Downing Street",\n  "city": "London",\n  "subdivision": "Westminster",\n  "postcode": "SW1A 2AA",\n  "country": "United Kingdom"\n}',
    responseB: '{\n  "address_line_1": "10 Downing Street",\n  "locality": "Westminster",\n  "postal_town": "London",\n  "postal_code": "SW1A 2AA",\n  "country": "England"\n}',
    modelA: 'm2',
    modelB: 'm7',
    chosen: undefined
  }
];

export const initialPromptFailures: PromptFailure[] = [
  {
    id: 'pf_1',
    prompt: 'System: You output raw currency floats only. No sign. User: Extract $14.50.',
    failureCount: 142,
    failureType: 'Format Error',
    affectedModel: 'm3', // GPT-4o Mini
    mitigationPrompt: 'Strictly strip prefix and suffixes including currency symbols. Return float cast value. For example, $15.22 becomes 15.22. Do not explain.'
  },
  {
    id: 'pf_2',
    prompt: 'Extract VAT ID under taxId key.',
    failureCount: 95,
    failureType: 'Missing Context',
    affectedModel: 'm4', // Llama 3 8B
    mitigationPrompt: 'Search specifically for strings matching regex: ^[A-Z]{2}[0-9A-Z]{5,12}$. Map to key taxId. If not found, map as null.'
  },
  {
    id: 'pf_3',
    prompt: 'Given the clinical chart, locate blood pressure reading values.',
    failureCount: 38,
    failureType: 'Constraint Violation',
    affectedModel: 'm1', // Gemini 2.5 Flash
    mitigationPrompt: 'Do not state medical disclaimers in the output JSON. Simply output systolic/diastolic key-pair. Maintain HIPPA compliance compliance guidelines.'
  },
  {
    id: 'pf_4',
    prompt: 'Retrieve the contract signer title.',
    failureCount: 29,
    failureType: 'Hallucination',
    affectedModel: 'm5', // Invoice-SLM-v2b (Llama-Instruct)
    mitigationPrompt: 'If a signer signature exists but no printed written title exists, set title as "NOT_SPECIFIED" rather than inferring from company context.'
  }
];

export const initialAgentFeedbacks: AgentFeedback[] = [
  {
    id: 'af_1',
    agentName: 'XDAS Invoicing Agent',
    workflowStep: 'Tax Match Validator',
    decision: 'Vendor VAT mismatch. Reject Invoice.',
    confidence: 0.94,
    status: 'human_overriden',
    overrideValue: 'Approve - Vendor registered foreign entity under different VAT index.',
    timestamp: '2026-06-09 14:15:33'
  },
  {
    id: 'af_2',
    agentName: 'XDAS Invoicing Agent',
    workflowStep: 'Duplicate Checker Block',
    decision: 'Strict Duplicate Block Triggered on Hash #90349A.',
    confidence: 1.00,
    status: 'escalated',
    overrideValue: undefined,
    timestamp: '2026-06-09 15:20:00'
  },
  {
    id: 'af_3',
    agentName: 'XDAS Purchasing Agent',
    workflowStep: 'Fulfillment Checker',
    decision: 'PO lines matched to Receipt #REC-982.',
    confidence: 0.81,
    status: 'wrong_decision',
    overrideValue: 'Re-align PO lines manually (Matched incorrect line 3)',
    timestamp: '2026-06-09 16:04:12'
  },
  {
    id: 'af_4',
    agentName: 'XDAS Legal Compliance Agent',
    workflowStep: 'Indemnity Auditing',
    decision: 'Indemnity cap meets baseline policy.',
    confidence: 0.72,
    status: 'error',
    overrideValue: 'Flag for secondary assessment - $1M policy applies instead of standard $50k.',
    timestamp: '2026-06-09 17:34:44'
  }
];
