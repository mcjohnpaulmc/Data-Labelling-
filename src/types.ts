export type ModelProvider = 'OpenAI' | 'Anthropic' | 'Google' | 'Mistral' | 'Meta' | 'Ollama' | 'XDAS' | 'LocalSLM';

export interface AIProvider {
  id: string;
  name: ModelProvider;
  displayName: string;
  enabled: boolean;
  apiKeySet: boolean;
  endpoint: string;
}

export interface ModelRegistryEntry {
  id: string;
  name: string;
  version: string;
  provider: ModelProvider;
  endpoint: string;
  apiKeyRef: string;
  promptTemplate: string;
  category: 'LLM' | 'SLM' | 'Agent' | 'OCR';
}

export interface GoldDataset {
  id: string;
  name: string;
  version: string;
  status: 'Approved' | 'Draft' | 'In Review';
  rowCount: number;
  lineage: string; // e.g., Ingestion -> PII Redaction -> Human Review
  createdDate: string;
}

export type EvalRunStatus = 'Pending' | 'Evaluating' | 'Completed' | 'Failed';

export interface BenchmarkProject {
  id: string;
  name: string;
  datasetId: string;
  selectedModels: string[]; // Model IDs
  selectedMetrics: string[]; // ["Accuracy", "F1", "OCR Match", etc.]
  createdDate: string;
}

export interface EvaluationRun {
  id: string;
  name: string;
  projectName: string;
  datasetName: string;
  modelsCount: number;
  status: EvalRunStatus;
  startedAt: string;
  completedAt: string;
  metrics: {
    modelId: string;
    accuracy: number;
    precision: number;
    recall: number;
    f1: number;
    coverage: number;
    hallucinationRate: number;
    invoiceAccuracy: number;
    correctionRate: number;
  }[];
}

export interface GroundTruthComparisonItem {
  id: string;
  fieldName: string;
  groundTruth: string;
  modelOutputs: {
    modelId: string;
    modelName: string;
    output: string;
    status: 'match' | 'mismatch' | 'missing' | 'hallucinated';
  }[];
}

export interface RLHFCorrection {
  id: string;
  fieldName: string;
  groundTruth: string;
  modelOutput: string;
  reviewerCorrection: string;
  modelId: string;
  schemaId: string;
  source: string;
  correctedDate: string;
  confidence: number;
  slmCandidate: boolean;
}

export interface PreferencePair {
  id: string;
  prompt: string;
  responseA: string;
  responseB: string;
  modelA: string;
  modelB: string;
  chosen?: 'A' | 'B' | 'tie';
  votedDate?: string;
  category: string;
}

export interface PromptFailure {
  id: string;
  prompt: string;
  failureCount: number;
  failureType: 'Format Error' | 'Missing Context' | 'Constraint Violation' | 'Hallucination';
  affectedModel: string;
  mitigationPrompt?: string;
}

export interface AgentFeedback {
  id: string;
  agentName: string;
  workflowStep: string;
  decision: string;
  confidence: number;
  status: 'error' | 'wrong_decision' | 'escalated' | 'human_overriden';
  overrideValue?: string;
  timestamp: string;
}

export interface SyntheticField {
  name: string;
  type: 'invoice_number' | 'date' | 'currency' | 'company' | 'name' | 'email' | 'address';
  pattern?: string;
}
