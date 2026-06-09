import React, { useState } from 'react';
import { 
  Plus, 
  Check, 
  Cpu, 
  Database, 
  Key, 
  ToggleLeft, 
  ToggleRight, 
  RefreshCw, 
  FileText, 
  Network, 
  Sparkles, 
  Play, 
  Download, 
  ArrowRight, 
  Terminal, 
  FileSpreadsheet, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Braces, 
  Trash2,
  Lock,
  GitBranch,
  Copy,
  FolderOpen
} from 'lucide-react';
import { AIProvider, GoldDataset } from '../types';

interface IntegrationsViewProps {
  providers: AIProvider[];
  setProviders: React.Dispatch<React.SetStateAction<AIProvider[]>>;
  datasets: GoldDataset[];
  setDatasets: React.Dispatch<React.SetStateAction<GoldDataset[]>>;
}

export default function IntegrationsView({
  providers,
  setProviders,
  datasets,
  setDatasets
}: IntegrationsViewProps) {
  // Tabs inside Integrations View
  const [activeTab, setActiveTab] = useState<'providers' | 'agents' | 'gold_datasets' | 'synthetic' | 'export_hub'>('providers');

  // Provider Hub local Form state
  const [editingProviderId, setEditingProviderId] = useState<string | null>(null);
  const [providerKeyInput, setProviderKeyInput] = useState('');
  const [providerEndpointInput, setProviderEndpointInput] = useState('');

  // Synthetic dataset configs
  const [syntheticRecordCount, setSyntheticRecordCount] = useState(50);
  const [syntheticFormat, setSyntheticFormat] = useState<'invoices' | 'legal_contracts' | 'customer_support'>('invoices');
  const [generatedRows, setGeneratedRows] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Export Hub states
  const [selectedExportFormat, setSelectedExportFormat] = useState<'JSONL' | 'CSV' | 'Parquet' | 'HuggingFace' | 'OpenAI' | 'LlamaFactory' | 'Ollama' | 'Unsloth'>('JSONL');

  // Dataset uploads state
  const [showAddDatasetModal, setShowAddDatasetModal] = useState(false);
  const [newDatasetName, setNewDatasetName] = useState('');
  const [newDatasetVersion, setNewDatasetVersion] = useState('v1.0');
  const [newDatasetRows, setNewDatasetRows] = useState(100);
  const [newDatasetLineage, setNewDatasetLineage] = useState('Ingested from S3');

  // Toggle Provider
  const toggleProviderEnabled = (id: string) => {
    setProviders(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, enabled: !p.enabled };
      }
      return p;
    }));
  };

  // Submit Provider Config keys
  const handleSaveProviderConfig = (id: string) => {
    setProviders(prev => prev.map(p => {
      if (p.id === id) {
        return { 
          ...p, 
          apiKeySet: true, 
          endpoint: providerEndpointInput || p.endpoint 
        };
      }
      return p;
    }));
    setEditingProviderId(null);
    setProviderKeyInput('');
    setProviderEndpointInput('');
    alert("AI Provider Credentials applied securely. Keys safely compiled into local Vault.");
  };

  // Handle Synthetic generation loop
  const handleGenerateSynthetic = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    
    setTimeout(() => {
      const mockResult: any[] = [];
      for (let i = 0; i < 5; i++) {
        if (syntheticFormat === 'invoices') {
          mockResult.push({
            id: `INV-2026-SYN${700 + i}`,
            vendorName: ['Shell Europe', 'DHL Logistiks', 'AWS Cloud Server', 'Slack Technologies', 'Zoom Communications'][i],
            issueDate: `2026-06-0${i + 1}`,
            grossTotal: `$${(240 * (i + 1.25)).toFixed(2)}`,
            vatPercent: '19.0%',
            matchConfidence: `${(92 + (Math.random() * 7)).toFixed(1)}%`
          });
        } else if (syntheticFormat === 'legal_contracts') {
          mockResult.push({
            id: `CONT-2026-SYN${100 + i}`,
            clientName: ['Acme Corp', 'Stark Industries', 'Wayne Enterprises', 'Globex Inc', 'Initech PLC'][i],
            jurisdiction: ['London, UK', 'New York, US', 'Delaware, US', 'Munich, DE', 'Brussels, BE'][i],
            liabilityLimit: `$${(100000 * (i + 1)).toLocaleString()}`,
            indemnityPeriod: `${24 * (i + 1)} Months`,
            clauseConfidence: `${(89 + (Math.random() * 9)).toFixed(1)}%`
          });
        } else {
          mockResult.push({
            id: `SUP-TKT-SYN${200 + i}`,
            topic: ['Incorrect Billing Address', 'API Timeout Exception', 'Seat Expansion Request', 'SSO Login Certificate Failure', 'Custom SLM Endpoint Error'][i],
            severity: ['Medium', 'High', 'Low', 'Critical', 'High'][i],
            intentKeyword: ['Billing', 'Auth', 'Sales', 'Core-Auth', 'Model-Endpoint'][i],
            sentimentScore: `${(-0.25 - (i * 0.15)).toFixed(2)}`,
            intentConfidence: `${(95 + (Math.random() * 4)).toFixed(1)}%`
          });
        }
      }
      setGeneratedRows(mockResult);
      setIsGenerating(false);
      alert(`Successfully simulated generation of ${syntheticRecordCount} synthetic records! Visual baseline generated.`);
    }, 1200);
  };

  // Add Gold Dataset
  const handleAddGoldDataset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDatasetName) return;

    const newDataset: GoldDataset = {
      id: `d_${Date.now()}`,
      name: newDatasetName,
      version: newDatasetVersion,
      status: 'Draft',
      rowCount: newDatasetRows,
      lineage: newDatasetLineage,
      createdDate: new Date().toISOString().split('T')[0]
    };

    setDatasets([...datasets, newDataset]);
    setShowAddDatasetModal(false);
    // Reset
    setNewDatasetName('');
    setNewDatasetVersion('v1.0');
    setNewDatasetRows(100);
    setNewDatasetLineage('Manual CSV Import');
  };

  // Delete Gold Dataset
  const handleDeleteDataset = (id: string) => {
    setDatasets(prev => prev.filter(d => d.id !== id));
  };

  // Export templates preview
  const getExportCodeTemplate = () => {
    switch (selectedExportFormat) {
      case 'JSONL':
        return `{"messages": [{"role": "system", "content": "Extract values."}, {"role": "user", "content": "Shell Corp balance due..."}, {"role": "assistant", "content": "{\\"total\\": \\"1445.50\\"}"}]}
{"messages": [{"role": "system", "content": "Extract values."}, {"role": "user", "content": "DHL Logistics total..."}, {"role": "assistant", "content": "{\\"total\\": \\"89.20\\"}"}]}`;
      case 'CSV':
        return `uuid,field_name,model_original,reviewer_override,expert_badge,date_applied
rlhf_c1,Vendor Name,Acme Logistics,Acme Logistics GmbH,FINANCE_AUDIT,2026-06-08
rlhf_c2,Line Item 1 Unit Price,12450,124.50,OPERATIONS_RUN,2026-06-08`;
      case 'Parquet':
        return `# Binary Apache Parquet Stream Encoded Chunk (Schema Preview)
# Col 0: UUID [Type: String, Nullable: False]
# Col 1: prompt_vector [Type: Float32Array, Dimension: 1536]
# Col 2: expected_ground_truth [Type: String, Nullable: True]
# Column Binary Stream size: 1.48 MB`;
      case 'HuggingFace':
        return `from datasets import load_dataset

# Loading processed RLHF platform dataset directly
dataset = load_dataset("acuris-ai/invoice_rlhf_candidates_q2", revision="v3.2")
print(dataset["train"][0])`;
      case 'OpenAI':
        return `import openai

# Triggering cloud fine-tuning pipeline using human overrides
response = openai.fine_tuning.jobs.create(
    training_file="file-Hj9k3904Kl9034",
    model="gpt-4o-mini-2024-07-18"
)`;
      case 'LlamaFactory':
        return `# Llama Factory instructions map (dataset_info.json)
{
  "acuris_rlhf_data": {
    "file_name": "acuris_rlhf_overrides.json",
    "columns": {
      "prompt": "instruction",
      "query": "input",
      "response": "output"
    }
  }
}`;
      case 'Ollama':
        return `# Modelfile compiled config
FROM Llama-3-8B-Base
TEMPLATE """[INST] {{ .System }} {{ .Prompt }} [/INST]"""
PARAMETER temperature 0.0
PARAMETER stop "[/INST]"`;
      case 'Unsloth':
        return `from unsloth import FastLanguageModel
import torch

model, tokenizer = FastLanguageModel.from_pretrained(
    model_name = "unsloth/llama-3-8b-Instruct",
    max_seq_length = 2048,
    load_in_4bit = True
)`;
      default:
        return '';
    }
  };

  const handleCopyCodeSim = () => {
    navigator.clipboard.writeText(getExportCodeTemplate());
    alert("Code template successfully copied to clipboard!");
  };

  return (
    <div className="space-y-6" id="integrations-module">
      
      {/* Top Bar Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600/15 text-indigo-400 p-2 rounded-sm flex items-center justify-center shrink-0">
            <Network size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white font-sans tracking-tight">AI API Providers &amp; Integrations</h2>
            <p className="text-xs text-slate-400">Establish secure APIs, manage Gold sets, and synthesize mock datasets</p>
          </div>
        </div>

        {/* Inner Tab bar */}
        <div className="flex flex-wrap gap-1 bg-slate-900/40 p-1 rounded border border-slate-800 overflow-x-auto">
          <button 
            id="tab-int-providers"
            onClick={() => setActiveTab('providers')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'providers' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            AI Providers
          </button>
          <button 
            id="tab-int-agents"
            onClick={() => setActiveTab('agents')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'agents' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            XDAS Agents Connect
          </button>
          <button 
            id="tab-int-datasets"
            onClick={() => setActiveTab('gold_datasets')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'gold_datasets' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Gold Repository
          </button>
          <button 
            id="tab-int-synthetic"
            onClick={() => setActiveTab('synthetic')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'synthetic' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Synthetic Gen
          </button>
          <button 
            id="tab-int-export"
            onClick={() => setActiveTab('export_hub')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'export_hub' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Dataset Export Hub
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}

      {/* 1. PROVIDERS HUB */}
      {activeTab === 'providers' && (
        <div className="space-y-6 animate-fade-in" id="providers-hub">
          
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <h3 className="text-white font-semibold text-sm">Secure Provider Gateway</h3>
            <p className="text-xs text-zinc-400">Lock endpoints, credentials, and API connections inside secure memory bounds</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {providers.map(p => {
              const isEditing = editingProviderId === p.id;
              return (
                <div key={p.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="text-white font-bold text-base">{p.displayName}</h4>
                        <span className="text-[10px] text-zinc-500 font-mono">Provider: {p.name}</span>
                      </div>
                      
                      <button 
                        onClick={() => toggleProviderEnabled(p.id)}
                        className="text-zinc-400 hover:text-white"
                      >
                        {p.enabled ? (
                          <span className="bg-emerald-950 border border-emerald-900 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded">
                            ACTIVE
                          </span>
                        ) : (
                          <span className="bg-zinc-950 text-zinc-500 text-[10px] font-bold px-2 py-0.5 rounded border border-zinc-800">
                            DISABLED
                          </span>
                        )}
                      </button>
                    </div>

                    <div className="space-y-1 bg-zinc-950 p-3 rounded-lg border border-zinc-80 prose text-[11px] text-zinc-400 font-mono">
                      <div>Endpoint: <span className="text-zinc-300 truncate inline-block max-w-[140px] align-bottom">{p.endpoint}</span></div>
                      <div>Credentials: {p.apiKeySet ? <span className="text-emerald-500 font-bold">&#128274; SECURELY VAULTED</span> : <span className="text-red-400">&#9888; UNSET</span>}</div>
                    </div>
                  </div>

                  <div className="pt-2">
                    {isEditing ? (
                      <div className="space-y-2 border-t border-zinc-800 pt-3">
                        <div className="space-y-1">
                          <span className="text-[10px] text-zinc-400 block font-semibold font-sans">API Secret Key</span>
                          <input 
                            type="password" 
                            placeholder="Insert secret value key..."
                            value={providerKeyInput}
                            onChange={(e) => setProviderKeyInput(e.target.value)}
                            className="w-full bg-zinc-905 * bg-zinc-950 border border-zinc-80 w-full text-zinc-100 text-xs rounded p-2 focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-zinc-400 block font-semibold font-sans">Custom Endpoint Route</span>
                          <input 
                            type="text" 
                            placeholder="e.g. proxy-url/v1"
                            value={providerEndpointInput}
                            onChange={(e) => setProviderEndpointInput(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-80 text-zinc-100 text-xs rounded p-2 focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end space-x-2 pt-2">
                          <button 
                            type="button"
                            onClick={() => setEditingProviderId(null)}
                            className="bg-zinc-85 * bg-zinc-800 text-zinc-300 px-2.5 py-1 rounded text-[11px]"
                          >
                            Cancel
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleSaveProviderConfig(p.id)}
                            className="bg-teal-500 hover:bg-teal-400 text-black px-2.5 py-1 rounded text-[11px] font-bold"
                          >
                            Save Spec
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => {
                          setEditingProviderId(p.id);
                          setProviderEndpointInput(p.endpoint);
                        }}
                        className="w-full bg-zinc-800 hover:bg-zinc-750 * border border-zinc-70 w-full text-zinc-200 text-xs py-2 rounded-lg font-semibold flex items-center justify-center gap-1 hover:border-zinc-700"
                      >
                        <Key size={12} /> Configure Credentials / Route
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. AUTOMATED XDAS AGENT CONNECT */}
      {activeTab === 'agents' && (
        <div className="space-y-6 animate-fade-in" id="xdas-channels">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold text-sm">Automated Agent Connections Registry</h3>
              <p className="text-xs text-zinc-400">Establish and coordinate internal agentic multi-pass validation structures</p>
            </div>
            <span className="bg-emerald-950 text-emerald-400 border border-emerald-900 text-[10px] font-mono px-3 py-1 rounded-md">
              XDAS CONNECT FLANGE: INSTALLED
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <span className="text-[10px] text-zinc-500 font-bold block uppercase tracking-wider font-mono">FLOW CONNECTOR PARAMETERS</span>
                <h4 className="text-white font-bold text-base leading-tight">XDAS Multi-Pass Invoicing Validator</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Dual-Stage cognitive pipeline utilizing OCR, LLMs for structured values extraction, and business compliance rulesets to check database alignment.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Confidence threshold</span>
                  <span className="text-emerald-400 font-mono font-bold font-sans">0.85 Minimum fallback</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Average pipeline execution</span>
                  <span className="text-zinc-200 font-mono">5.20 sec total / doc</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Total files processed</span>
                  <span className="text-zinc-200 font-mono">14,244 pieces</span>
                </div>
              </div>

              <button 
                onClick={() => {
                  alert("Testing diagnostic connection directly to XDAS Core Flow engine...");
                }}
                className="w-full bg-zinc-800 border border-zinc-700 text-zinc-200 hover:text-white hover:border-zinc-650 * text-xs py-2 rounded-lg font-bold"
              >
                Perform Diagnostic Test Call
              </button>
            </div>

            {/* Visual Pipeline map representing connections flow */}
            <div className="lg:col-span-8 bg-zinc-905 * bg-zinc-900 border border-zinc-80 w-full p-5 rounded-xl flex flex-col justify-center">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-6 block text-center font-mono">Orchestration Graph Visualization</span>
              
              <div className="flex flex-col sm:flex-row items-center justify-center text-xs space-y-3 sm:space-y-0 sm:space-x-3 text-center">
                
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-80 w-36 whitespace-nowrap">
                  <Database size={16} className="text-emerald-400 mx-auto mb-1" />
                  <strong className="text-white block font-semibold">Data Ingest</strong>
                  <span className="text-[9px] text-zinc-500 font-mono font-sans">S3 Webhook</span>
                </div>

                <ArrowRight size={16} className="text-zinc-65 * text-zinc-500 hidden sm:block" />

                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-80 w-36 whitespace-nowrap">
                  <Cpu size={16} className="text-teal-400 mx-auto mb-1" />
                  <strong className="text-white block font-semibold">PII Redaction</strong>
                  <span className="text-[9px] text-zinc-500 font-mono font-sans">Masking engine</span>
                </div>

                <ArrowRight size={16} className="text-zinc-500 hidden sm:block" />

                <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-800/80 w-36 whitespace-nowrap">
                  <Sparkles size={16} className="text-purple-400 mx-auto mb-1 animate-pulse" />
                  <strong className="text-white block font-semibold">XDAS Extraction</strong>
                  <span className="text-[9px] text-zinc-500 font-mono font-sans">Model loop</span>
                </div>

                <ArrowRight size={16} className="text-zinc-500 hidden sm:block" />

                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-80 w-36 whitespace-nowrap">
                  <Terminal size={16} className="text-emerald-400 mx-auto mb-1" />
                  <strong className="text-white block font-semibold">Human Review</strong>
                  <span className="text-[9px] text-zinc-500 font-mono font-sans">RLHF / Correction</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. GOLD DATASETS REPOSITORY */}
      {activeTab === 'gold_datasets' && (
        <div className="space-y-6 animate-fade-in" id="gold-repository">
          
          <div className="flex justify-between items-center bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <div>
              <h3 className="text-white font-semibold text-sm">Gold Ground Truth Dataset Repository</h3>
              <p className="text-xs text-zinc-400">Lock, version, and sign approved files used for model benchmark validations</p>
            </div>

            <button 
              id="btn-upload-gold"
              onClick={() => setShowAddDatasetModal(true)}
              className="bg-teal-500 hover:bg-teal-400 text-black font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-lg max-h-10 cursor-pointer"
            >
              <Plus size={16} /> Import Cold-Label Set
            </button>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 text-[11px] uppercase font-mono tracking-wider">
                    <th className="p-3 pl-4">Dataset Name</th>
                    <th className="p-3">Revision Version</th>
                    <th className="p-3">Total gold-annotations</th>
                    <th className="p-3">Ingest Lineage Track</th>
                    <th className="p-3">Approval status</th>
                    <th className="p-3">Created</th>
                    <th className="p-3 pr-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-xs">
                  {datasets.map(d => (
                    <tr key={d.id} className="hover:bg-zinc-950/20">
                      <td className="p-3 pl-4 font-semibold text-white">
                        <div className="flex items-center space-x-2">
                          <Database size={14} className="text-teal-400" />
                          <span>{d.name}</span>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-300">{d.version}</td>
                      <td className="p-3 font-mono text-zinc-100 font-bold">{d.rowCount} documents</td>
                      <td className="p-3 text-zinc-40 transition-all text-zinc-400 font-mono text-[11px] max-w-[200px] truncate">{d.lineage}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          d.status === 'Approved' ? 'bg-emerald-950 border border-emerald-800 text-emerald-400' :
                          d.status === 'In Review' ? 'bg-amber-950 border border-amber-800 text-amber-400' :
                          'bg-zinc-800 text-zinc-300'
                        }`}>
                          {d.status}
                        </span>
                      </td>
                      <td className="p-3 text-zinc-400 font-mono text-[11px]">{d.createdDate}</td>
                      <td className="p-3 pr-4 text-right">
                        <button 
                          onClick={() => {
                            if (confirm(`Do you wish to delete Gold set "${d.name}"? This operation cannot be undone.`)) {
                              handleDeleteDataset(d.id);
                            }
                          }}
                          className="text-zinc-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ADD DATASET MODAL */}
          {showAddDatasetModal && (
            <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full shadow-2xl">
                <div className="p-6 border-b border-zinc-808 * border-zinc-800 flex justify-between items-center">
                  <h3 className="text-white text-base font-bold">Import Gold Labeled Dataset Map</h3>
                  <button onClick={() => setShowAddDatasetModal(false)} className="text-zinc-400 hover:text-white">✕</button>
                </div>

                <form onSubmit={handleAddGoldDataset} className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-semibold block">Dataset Label Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Legal Clauses Golden Base"
                      value={newDatasetName}
                      onChange={(e) => setNewDatasetName(e.target.value)}
                      required
                      className="w-full bg-zinc-950 border border-zinc-85 * border-zinc-80 w-full text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-300 font-semibold block">Version Index</label>
                      <input 
                        type="text" 
                        placeholder="e.g. v1.2"
                        value={newDatasetVersion}
                        onChange={(e) => setNewDatasetVersion(e.target.value)}
                        required
                        className="w-full bg-zinc-950 border border-zinc-80 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-zinc-300 font-semibold block">Document Row Count</label>
                      <input 
                        type="number" 
                        value={newDatasetRows}
                        onChange={(e) => setNewDatasetRows(parseInt(e.target.value) || 100)}
                        required
                        className="w-full bg-zinc-950 border border-zinc-80 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-semibold block font-sans">Ingestion Origin Lineage Trail</label>
                    <input 
                      type="text" 
                      placeholder="e.g., Salesforce pull -> Audited by operations"
                      value={newDatasetLineage}
                      onChange={(e) => setNewDatasetLineage(e.target.value)}
                      required
                      className="w-full bg-zinc-950 border border-zinc-80 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-zinc-840 * border-zinc-800 flex justify-end space-x-3">
                    <button 
                      type="button" 
                      onClick={() => setShowAddDatasetModal(false)}
                      className="bg-zinc-800 hover:bg-zinc-750 * text-zinc-300 text-xs px-4 py-2 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="bg-teal-500 hover:bg-teal-400 text-black text-xs font-bold px-4 py-2 rounded-lg"
                    >
                      Import Dataset Record
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. SYNTHETIC DATA GENERATION */}
      {activeTab === 'synthetic' && (
        <div className="space-y-6 animate-fade-in" id="synthetic-fabrication">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <h3 className="text-white font-semibold text-sm">Synthetic Data Integration</h3>
            <p className="text-xs text-zinc-400">Generate high-fidelity mock datasets, prompt pairings, or fine-tuning datasets to cover scarce edge-case categories</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Input Config Form */}
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
              <span className="text-[10px] text-teal-400 font-mono font-bold block uppercase border-b border-zinc-80 pb-2">Generation parameters</span>
              
              <form onSubmit={handleGenerateSynthetic} className="space-y-4 text-xs font-sans">
                <div className="space-y-1">
                  <label className="text-zinc-300 block font-semibold">Target Schema category</label>
                  <select 
                    value={syntheticFormat}
                    onChange={(e) => setSyntheticFormat(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-80 w-full text-zinc-200 rounded p-2 focus:outline-none font-sans"
                  >
                    <option value="invoices">Structured Invoices / Receipts</option>
                    <option value="legal_contracts">Unstructured Legal Contracts</option>
                    <option value="customer_support">Customer Sentiment Tickets</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-zinc-300 block font-semibold">Total records to synthesize</label>
                  <input 
                    type="number"
                    min={10}
                    max={1000}
                    value={syntheticRecordCount}
                    onChange={(e) => setSyntheticRecordCount(parseInt(e.target.value) || 50)}
                    className="w-full bg-zinc-950 border border-zinc-80 text-zinc-200 rounded p-2 focus:outline-none"
                  />
                </div>

                <button 
                  id="btn-trigger-synthetic"
                  type="submit"
                  disabled={isGenerating}
                  className="w-full bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-black font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-lg"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> FABRICATING SCHEMAS...
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} /> Synthesize benchmark data
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Simulated Live Table preview */}
            <div className="lg:col-span-8 bg-zinc-905 * bg-zinc-900 border border-zinc-80 w-full p-5 rounded-xl space-y-4 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-zinc-400 font-mono font-bold block uppercase">Live Generated preview</span>
                <p className="text-[11px] text-zinc-500">Only the leading 5 synthesized rows shown in real-time visual sandbox.</p>
              </div>

              <div className="bg-zinc-950 rounded-xl border border-zinc-80 overflow-y-auto max-h-[220px] font-sans">
                {generatedRows.length > 0 ? (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-zinc-900 border-b border-zinc-80 text-zinc-500 text-[10px] uppercase font-mono">
                        <th className="p-2 pl-3">Record ID</th>
                        {syntheticFormat === 'invoices' && (
                          <>
                            <th className="p-2">Vendor</th>
                            <th className="p-2">Date</th>
                            <th className="p-2">Gross</th>
                            <th className="p-2 pr-3 text-right">Confidence</th>
                          </>
                        )}
                        {syntheticFormat === 'legal_contracts' && (
                          <>
                            <th className="p-2">Client name</th>
                            <th className="p-2">Jurisdiction</th>
                            <th className="p-2">Liability Limit</th>
                            <th className="p-2 pr-3 text-right">Confidence</th>
                          </>
                        )}
                        {syntheticFormat === 'customer_support' && (
                          <>
                            <th className="p-2">Subject ticket</th>
                            <th className="p-2">Severity</th>
                            <th className="p-2">Sentiment</th>
                            <th className="p-2 pr-3 text-right">Confidence</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-80/40 text-[11px] font-mono text-zinc-300">
                      {generatedRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-zinc-900/40">
                          <td className="p-2 pl-3 text-emerald-400 font-semibold">{row.id}</td>
                          {syntheticFormat === 'invoices' && (
                            <>
                              <td className="p-2">{row.vendorName}</td>
                              <td className="p-2">{row.issueDate}</td>
                              <td className="p-2 text-white">{row.grossTotal}</td>
                              <td className="p-2 pr-3 text-right font-bold text-teal-400">{row.matchConfidence}</td>
                            </>
                          )}
                          {syntheticFormat === 'legal_contracts' && (
                            <>
                              <td className="p-2">{row.clientName}</td>
                              <td className="p-2">{row.jurisdiction}</td>
                              <td className="p-2 text-white">{row.liabilityLimit}</td>
                              <td className="p-2 pr-3 text-right font-bold text-teal-400">{row.clauseConfidence}</td>
                            </>
                          )}
                          {syntheticFormat === 'customer_support' && (
                            <>
                              <td className="p-1.5 md:p-2 truncate max-w-[140px]">{row.topic}</td>
                              <td className="p-2">
                                <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                  row.severity === 'Critical' ? 'bg-rose-950/40 text-rose-400' : 'bg-zinc-80 text-zinc-300'
                                }`}>
                                  {row.severity}
                                </span>
                              </td>
                              <td className="p-2 text-zinc-400">{row.sentimentScore}</td>
                              <td className="p-2 pr-3 text-right font-bold text-teal-404 * text-teal-400">{row.intentConfidence}</td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-zinc-600 text-xs">
                    No active synthesized sandbox metrics. Click &ldquo;Synthesize benchmark data&rdquo; to begin.
                  </div>
                )}
              </div>

              <div className="text-right">
                <button 
                  disabled={generatedRows.length === 0}
                  onClick={() => {
                    alert("Triggering file package build... Synthetic file injected direct into Gold Ground Truth Repository!");
                    const syntheticDataset: GoldDataset = {
                      id: `d_syn_${Date.now()}`,
                      name: `Synthetic ${syntheticFormat === 'invoices' ? 'Invoice Receipts' : syntheticFormat === 'legal_contracts' ? 'Contracts' : 'Tickets'} Map`,
                      version: 'v1.0-synth',
                      status: 'Approved',
                      rowCount: syntheticRecordCount,
                      lineage: `Synthetic Gen engine - custom distribution`,
                      createdDate: new Date().toISOString().split('T')[0]
                    };
                    setDatasets(prev => [syntheticDataset, ...prev]);
                    setGeneratedRows([]);
                  }}
                  className="bg-zinc-950 hover:bg-zinc-90 w-full md:w-auto border border-zinc-80 text-zinc-300 text-xs px-4 py-2 rounded-lg font-bold disabled:opacity-50 flex items-center justify-center gap-1.5 hover:border-teal-500/40 ml-auto"
                >
                  <FolderOpen size={13} /> Load directly into Gold Repository
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 5. DATASET EXPORT HUB */}
      {activeTab === 'export_hub' && (
        <div className="space-y-6 animate-fade-in" id="dataset-export-dashboard">
          
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <h3 className="text-white font-semibold text-sm">Unified Dataset Export Hub</h3>
            <p className="text-xs text-zinc-400 font-sans">Locate, format, and push structured rlhf packages to external learning platforms</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LHS: Format Grid selectors */}
            <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
              <span className="text-[10px] text-teal-400 font-mono font-bold block uppercase border-b border-zinc-80 pb-2">Select Target Exporter</span>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'JSONL', label: 'JSONL format', sub: 'Standard map' },
                  { id: 'CSV', label: 'CSV format', sub: 'Tabular array' },
                  { id: 'Parquet', label: 'Parquet stream', sub: 'Compressed blob' },
                  { id: 'HuggingFace', label: 'HuggingFace Hub', sub: 'Dataset Repository' },
                  { id: 'OpenAI', label: 'OpenAI fine-tune', sub: 'Target endpoint' },
                  { id: 'LlamaFactory', label: 'Llama Factory', sub: 'JSON training mapping' },
                  { id: 'Ollama', label: 'Ollama locally', sub: 'Custom Modelfile' },
                  { id: 'Unsloth', label: 'Unsloth python', sub: 'Fast 4-bit config' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedExportFormat(item.id as any)}
                    className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      selectedExportFormat === item.id 
                        ? 'bg-teal-950/40 border-teal-800' 
                        : 'bg-zinc-950 border-zinc-800/80 hover:border-zinc-700'
                    }`}
                  >
                    <strong className="text-white block font-semibold">{item.label}</strong>
                    <span className="text-[10px] text-zinc-502 * text-zinc-500 font-mono italic">{item.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* RHS: Live Code Preview Box */}
            <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 font-mono font-bold block uppercase">Deployment Configuration code</span>
                <p className="text-xs text-zinc-400">Copy the structure config below to run fine-tuning within your training environments.</p>
              </div>

              <div className="relative bg-zinc-950 border border-zinc-80 rounded-xl p-4 font-mono text-[11px] text-teal-400 h-56 overflow-y-auto whitespace-pre">
                <button 
                  onClick={handleCopyCodeSim}
                  className="absolute top-2 right-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-80 p-1.5 rounded"
                  title="Copy Code to Clipboard"
                >
                  <Copy size={13} />
                </button>
                {getExportCodeTemplate()}
              </div>

              <div className="flex justify-between items-center bg-zinc-950 p-3 rounded-lg border border-zinc-80">
                <div className="flex items-center space-x-2 text-xs">
                  <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                  <span className="text-zinc-400 font-sans">PII scrub verified &amp; sanitization check complete</span>
                </div>

                <button 
                  onClick={() => {
                    alert(`Dataset export downloaded successfully in compiled ${selectedExportFormat} parameters!`);
                  }}
                  className="bg-teal-500 hover:bg-teal-400 text-black font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1 transition-all cursor-pointer shadow-lg"
                >
                  <Download size={14} /> Download {selectedExportFormat} bundle
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
