import React, { useState } from 'react';
import { 
  Plus, 
  Play, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  BarChart3, 
  Search, 
  Download, 
  ArrowRightLeft, 
  Award, 
  RefreshCw, 
  FileSpreadsheet, 
  FileJson, 
  FileText, 
  ChevronRight, 
  Settings, 
  Flame, 
  Info,
  Calendar,
  Layers,
  Database,
  Trash2,
  FileDown
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { 
  ModelRegistryEntry, 
  GoldDataset, 
  BenchmarkProject, 
  EvaluationRun, 
  GroundTruthComparisonItem,
  ModelProvider
} from '../types';
import { initialComparisonItems } from '../data/mockData';

interface BenchmarkingViewProps {
  models: ModelRegistryEntry[];
  setModels: React.Dispatch<React.SetStateAction<ModelRegistryEntry[]>>;
  datasets: GoldDataset[];
  projects: BenchmarkProject[];
  setProjects: React.Dispatch<React.SetStateAction<BenchmarkProject[]>>;
  runs: EvaluationRun[];
  setRuns: React.Dispatch<React.SetStateAction<EvaluationRun[]>>;
}

export default function BenchmarkingView({
  models,
  setModels,
  datasets,
  projects,
  setProjects,
  runs,
  setRuns
}: BenchmarkingViewProps) {
  // Tabs for Benchmarking View
  const [activeTab, setActiveTab] = useState<'projects' | 'registry' | 'runs' | 'comparison' | 'dashboard' | 'model_compare' | 'errors' | 'reports'>('dashboard');

  // Ground Truth list
  const [comparisonItems, setComparisonItems] = useState<GroundTruthComparisonItem[]>(initialComparisonItems);
  const [selectedField, setSelectedField] = useState<string>(initialComparisonItems[0].fieldName);

  // Benchmarking creation form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDataset, setNewProjDataset] = useState(datasets[0]?.id || '');
  const [newProjModels, setNewProjModels] = useState<string[]>([]);
  const [newProjMetrics, setNewProjMetrics] = useState<string[]>([
    'Accuracy', 'Precision', 'Recall', 'F1', 'Coverage', 'Hallucination Rate'
  ]);

  // Model creation form state
  const [showAddModelModal, setShowAddModelModal] = useState(false);
  const [newModelName, setNewModelName] = useState('');
  const [newModelVersion, setNewModelVersion] = useState('1.0.0');
  const [newModelProvider, setNewModelProvider] = useState<ModelProvider>('LocalSLM');
  const [newModelEndpoint, setNewModelEndpoint] = useState('http://localhost:3000/api/v1/slm');
  const [newModelApiKey, setNewModelApiKey] = useState('SEC-LOCAL-KEY');
  const [newModelTemplate, setNewModelTemplate] = useState('Extract JSON: {{fieldName}}');
  const [newModelCategory, setNewModelCategory] = useState<'LLM' | 'SLM' | 'Agent' | 'OCR'>('SLM');

  // Model comparison states
  const [compareModelA, setCompareModelA] = useState<string>(models[1]?.id || ''); // Claude
  const [compareModelB, setCompareModelB] = useState<string>(models[4]?.id || ''); // Invoice-SLM

  // Selected Run for Dashboard view
  const [selectedRunId, setSelectedRunId] = useState<string>(runs[0]?.id || '');
  const currentRun = runs.find(r => r.id === selectedRunId) || runs[0];

  // Search filter
  const [modelSearch, setModelSearch] = useState('');

  // Handle Model Selection in Create Project
  const toggleModelSelection = (modelId: string) => {
    if (newProjModels.includes(modelId)) {
      setNewProjModels(newProjModels.filter(id => id !== modelId));
    } else {
      setNewProjModels([...newProjModels, modelId]);
    }
  };

  // Handle Metric Selection
  const toggleMetricSelection = (metric: string) => {
    if (newProjMetrics.includes(metric)) {
      setNewProjMetrics(newProjMetrics.filter(m => m !== metric));
    } else {
      setNewProjMetrics([...newProjMetrics, metric]);
    }
  };

  // Create Project
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName || newProjModels.length === 0) return;

    const newProject: BenchmarkProject = {
      id: `p_b_${Date.now()}`,
      name: newProjName,
      datasetId: newProjDataset,
      selectedModels: newProjModels,
      selectedMetrics: newProjMetrics,
      createdDate: new Date().toISOString().split('T')[0]
    };

    setProjects([newProject, ...projects]);
    setShowCreateModal(false);

    // Auto trigger evaluation run
    triggerEvalRun(newProject);
    setNewProjName('');
    setNewProjModels([]);
  };

  // Trigger evaluation run
  const triggerEvalRun = (project: BenchmarkProject) => {
    const dataset = datasets.find(d => d.id === project.datasetId);
    const runId = `run_${Date.now()}`;
    
    // Create pre-populated mock metrics based on model type capability
    const mockMetrics = project.selectedModels.map(modelId => {
      const model = models.find(m => m.id === modelId);
      const isAgent = model?.category === 'Agent';
      const isSLM = model?.category === 'SLM';
      const isLLM = model?.category === 'LLM';

      // base values
      let baseAcc = 85 + Math.random() * 10;
      if (isAgent) baseAcc = 95 + Math.random() * 4;
      if (isSLM) baseAcc = 90 + Math.random() * 5;

      return {
        modelId,
        accuracy: parseFloat(baseAcc.toFixed(1)),
        precision: parseFloat((baseAcc + (Math.random() * 2 - 1)).toFixed(1)),
        recall: parseFloat((baseAcc - (Math.random() * 3)).toFixed(1)),
        f1: parseFloat(baseAcc.toFixed(1)),
        coverage: parseFloat((95 + Math.random() * 4).toFixed(1)),
        hallucinationRate: parseFloat((isAgent ? 0.1 : isSLM ? 0.5 : 1.2).toFixed(2)),
        invoiceAccuracy: parseFloat((baseAcc - 3).toFixed(1)),
        correctionRate: parseFloat((isAgent ? 1.5 : isSLM ? 4.2 : 9.5).toFixed(1))
      };
    });

    const newRun: EvaluationRun = {
      id: runId,
      name: `Eval Run - ${project.name} #${runs.length + 1}`,
      projectName: project.name,
      datasetName: dataset ? dataset.name : 'Fortune 500 Gold Set',
      modelsCount: project.selectedModels.length,
      status: 'Completed',
      startedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      completedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      metrics: mockMetrics
    };

    setRuns([newRun, ...runs]);
    setSelectedRunId(runId);
    setActiveTab('runs');
  };

  // Add new model
  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModelName) return;

    const newModel: ModelRegistryEntry = {
      id: `m_${Date.now()}`,
      name: newModelName,
      version: newModelVersion,
      provider: newModelProvider,
      endpoint: newModelEndpoint,
      apiKeyRef: newModelApiKey,
      promptTemplate: newModelTemplate,
      category: newModelCategory
    };

    setModels([...models, newModel]);
    setShowAddModelModal(false);
    // Reset form
    setNewModelName('');
    setNewModelVersion('1.0.0');
    setNewModelProvider('LocalSLM');
    setNewModelEndpoint('http://localhost:3000/api/v1/slm');
    setNewModelTemplate('Extract JSON: {{fieldName}}');
  };

  // Simulation states
  const [exportingReport, setExportingReport] = useState<string | null>(null);
  const handleExportSim = (format: string) => {
    setExportingReport(format);
    setTimeout(() => {
      setExportingReport(null);
      // Clean download trigger
      alert(`Report successfully generated and downloaded as ${format.toUpperCase()}!`);
    }, 1500);
  };

  const currentComparison = comparisonItems.find(item => item.fieldName === selectedField) || comparisonItems[0];

  return (
    <div className="space-y-6" id="benchmarking-module">
      
      {/* Top Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-lg">
            <TrendingUp size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white font-sans">Module 1: Benchmarking & Evaluations</h2>
            <p className="text-xs text-zinc-400">Compare LLMs, SLMs, OCR and Agents against Gold Ground Truth</p>
          </div>
        </div>

        {/* Navigation Tabs bar inside Module */}
        <div className="flex flex-wrap gap-1 bg-slate-900/50 p-1 rounded border border-slate-800">
          <button 
            id="tab-bench-dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Dashboard
          </button>
          <button 
            id="tab-bench-projects"
            onClick={() => setActiveTab('projects')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'projects' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Projects
          </button>
          <button 
            id="tab-bench-registry"
            onClick={() => setActiveTab('registry')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'registry' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Model Registry
          </button>
          <button 
            id="tab-bench-runs"
            onClick={() => setActiveTab('runs')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'runs' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Eval Runs
          </button>
          <button 
            id="tab-bench-compare"
            onClick={() => setActiveTab('comparison')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'comparison' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            GT Comparison
          </button>
          <button 
            id="tab-bench-model-compare"
            onClick={() => setActiveTab('model_compare')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'model_compare' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Model Vs Model
          </button>
          <button 
            id="tab-bench-errors"
            onClick={() => setActiveTab('errors')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'errors' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Error Analytics
          </button>
          <button 
            id="tab-bench-reports"
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${activeTab === 'reports' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Reports
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE SCREEN */}

      {/* 1. DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Selected Run Selector */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
            <div>
              <span className="text-emerald-400 text-xs font-mono font-bold tracking-wider uppercase mb-1 block">Active Run Metrics</span>
              <h3 className="text-white font-medium text-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
                {currentRun?.name}
              </h3>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-xs text-zinc-400 font-medium">Select Run:</span>
              <select 
                value={selectedRunId} 
                onChange={(e) => setSelectedRunId(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
              >
                {runs.filter(r => r.status === 'Completed').map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.datasetName})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Metrics KPIs Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-xl group-hover:bg-emerald-500/10 transition-all rounded-full" />
              <p className="text-zinc-400 text-xs font-medium">Avg Evaluation Accuracy</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-mono text-white font-bold">
                  {currentRun?.metrics?.length 
                    ? (currentRun.metrics.reduce((acc, m) => acc + m.accuracy, 0) / currentRun.metrics.length).toFixed(1)
                    : '93.1'}%
                </span>
                <span className="text-emerald-400 text-xs font-mono font-medium flex items-center gap-0.5">
                  <TrendingUp size={12} /> +1.4%
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">Weighted against Gold Ground Truth</p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 blur-xl group-hover:bg-teal-500/10 transition-all rounded-full" />
              <p className="text-zinc-400 text-xs font-medium">F1 Score (Harmonic Mean)</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-mono text-white font-bold">
                  {currentRun?.metrics?.length 
                    ? (currentRun.metrics.reduce((acc, m) => acc + m.f1, 0) / currentRun.metrics.length).toFixed(1)
                    : '0.925'}
                </span>
                <span className="text-emerald-400 text-xs font-mono font-medium flex items-center gap-0.5">
                  <TrendingUp size={12} /> +0.02
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">Combines Precision &amp; Recall</p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 blur-xl group-hover:bg-amber-500/10 transition-all rounded-full" />
              <p className="text-zinc-400 text-xs font-medium">Avg Hallucination Rate</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-mono text-amber-400 font-bold">
                  {currentRun?.metrics?.length 
                    ? (currentRun.metrics.reduce((acc, m) => acc + m.hallucinationRate, 0) / currentRun.metrics.length).toFixed(2)
                    : '0.54'}%
                </span>
                <span className="text-emerald-400 text-xs font-mono font-medium">
                  -0.12% drop
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">Unsupported field generation</p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-400/5 blur-xl group-hover:bg-red-400/10 transition-all rounded-full" />
              <p className="text-zinc-400 text-xs font-medium">Invoice Field Accuracy</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-mono text-white font-bold">
                  {currentRun?.metrics?.length 
                    ? (currentRun.metrics.reduce((acc, m) => acc + m.invoiceAccuracy, 0) / currentRun.metrics.length).toFixed(1)
                    : '91.3'}%
                </span>
                <span className="text-emerald-400 text-xs font-mono font-medium flex items-center gap-0.5">
                  <Award size={12} /> +2.0%
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">Structured critical values pass</p>
            </div>
          </div>

          {/* Graphical comparison charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-white text-sm font-semibold">Evaluation Run Performance Metrics</h4>
                  <p className="text-xs text-zinc-400">Comparing F1, Accuracy, and Coverage across evaluated models</p>
                </div>
                <div className="flex items-center space-x-3 text-xs">
                  <span className="flex items-center gap-1 text-emerald-400"><span className="w-2.5 h-2.5 bg-emerald-500 rounded"></span> Accuracy</span>
                  <span className="flex items-center gap-1 text-sky-400"><span className="w-2.5 h-2.5 bg-sky-500 rounded"></span> F1 %</span>
                  <span className="flex items-center gap-1 text-purple-400"><span className="w-2.5 h-2.5 bg-purple-500 rounded"></span> Coverage</span>
                </div>
              </div>
              
              <div className="h-72">
                {currentRun?.metrics?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={currentRun.metrics.map(m => {
                        const mObj = models.find(mod => mod.id === m.modelId);
                        return {
                          name: mObj ? mObj.name : 'Unknown',
                          accuracy: m.accuracy,
                          f1: m.f1 * 100, // percentage representation for chart sync
                          coverage: m.coverage
                        };
                      })}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis dataKey="name" stroke="#71717a" style={{ fontSize: '10px', fontFamily: 'JetBrains Mono' }} />
                      <YAxis stroke="#71717a" domain={[60, 100]} style={{ fontSize: '10px' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                        itemStyle={{ fontSize: '11px', color: '#a1a1aa' }}
                      />
                      <Bar dataKey="accuracy" fill="#10b981" radius={[4, 4, 0, 0]} name="Accuracy" maxBarSize={30} />
                      <Bar dataKey="f1" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="F1 Score" maxBarSize={30} />
                      <Bar dataKey="coverage" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Coverage" maxBarSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-zinc-500 text-xs">No metrics data available for this run status</div>
                )}
              </div>
            </div>

            {/* Radar representation or stats list */}
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex flex-col justify-between">
              <div>
                <h4 className="text-white text-sm font-semibold mb-1">Correction Rate analysis</h4>
                <p className="text-xs text-zinc-400 mb-4">Percentage of outputs requiring human operator revision</p>
                
                <div className="space-y-4">
                  {currentRun?.metrics?.sort((a,b) => a.correctionRate - b.correctionRate).map(m => {
                    const mObj = models.find(mod => mod.id === m.modelId);
                    return (
                      <div key={m.modelId} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-300 font-medium truncate max-w-[160px]">{mObj ? mObj.name : 'Unknown'}</span>
                          <span className="font-mono text-emerald-400 font-semibold">{m.correctionRate}% error rate</span>
                        </div>
                        <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${m.correctionRate < 3 ? 'bg-emerald-500' : m.correctionRate < 8 ? 'bg-teal-500' : 'bg-rose-500'}`}
                            style={{ width: `${Math.min(100, m.correctionRate * 8)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg mt-4 flex items-start space-x-3">
                <Info className="text-emerald-400 mt-0.5 shrink-0" size={16} />
                <p className="text-[11px] text-zinc-400 leading-normal">
                  <strong className="text-zinc-200">Recommendation:</strong> XDAS Invoicing Agent &amp; Invoice-SLM-v2b have crossed the 92% SLA benchmark for deployment to fully-automated production queues.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BENCHMARK PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div className="space-y-6 animate-fade-in" id="projects-view">
          
          <div className="flex justify-between items-center bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <div>
              <h3 className="text-white font-semibold text-sm">Target Benchmark Configurations</h3>
              <p className="text-xs text-zinc-400">Manage rulesets, datasets, and targeted models for regression checks</p>
            </div>
            
            <button 
              id="btn-create-benchmark"
              onClick={() => {
                setNewProjModels([]);
                setShowCreateModal(true);
              }}
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-lg transition-all"
            >
              <Plus size={16} /> Create Benchmark Project
            </button>
          </div>

          {/* Project List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map(proj => {
              const dataset = datasets.find(d => d.id === proj.datasetId);
              return (
                <div key={proj.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <h4 className="text-white font-bold text-base tracking-tight font-sans">{proj.name}</h4>
                      <span className="bg-zinc-800 text-zinc-300 text-[10px] font-mono px-2 py-0.5 rounded border border-zinc-700">
                        Active Evals
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center text-xs text-zinc-400 gap-1.5">
                        <Database size={13} className="text-zinc-500 text-emerald-400" />
                        <span>Dataset:</span>
                        <strong className="text-zinc-300 font-medium truncate">{dataset ? dataset.name : 'Unknown dataset'}</strong>
                      </div>
                      <div className="flex items-center text-xs text-zinc-400 gap-1.5">
                        <Calendar size={13} className="text-zinc-500" />
                        <span>Created:</span>
                        <strong className="text-zinc-300 font-mono text-[11px]">{proj.createdDate}</strong>
                      </div>
                    </div>

                    <div className="space-y-1 pt-2">
                      <span className="text-[11px] text-zinc-400 font-bold block">Assigned Evaluated Models</span>
                      <div className="flex flex-wrap gap-1">
                        {proj.selectedModels.map(mid => {
                          const model = models.find(m => m.id === mid);
                          return (
                            <span key={mid} className="bg-zinc-950 text-zinc-300 text-[10px] font-mono px-2 py-0.5 rounded border border-zinc-800 flex items-center gap-1">
                              <Cpu size={10} className="text-emerald-500" />
                              {model ? model.name : mid}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <span className="text-[11px] text-zinc-400 font-bold block">Evaluation Metrics Checked</span>
                      <div className="flex flex-wrap gap-1">
                        {proj.selectedMetrics.map(met => (
                          <span key={met} className="bg-zinc-950 text-emerald-400/90 text-[9px] font-mono px-1.5 py-0.5 rounded border border-zinc-85 * border-emerald-500/10">
                            {met}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-800 flex justify-between items-center">
                    <button 
                      onClick={() => {
                        // find associated run
                        const matchedRun = runs.find(r => r.projectName === proj.name && r.status === 'Completed');
                        if (matchedRun) {
                          setSelectedRunId(matchedRun.id);
                          setActiveTab('dashboard');
                        }
                      }}
                      className="text-zinc-400 hover:text-white text-xs flex items-center gap-1 transition-all"
                    >
                      <BarChart3 size={14} className="text-teal-400" /> View Analytics
                    </button>
                    
                    <button 
                      onClick={() => triggerEvalRun(proj)}
                      className="bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-semibold font-mono flex items-center gap-1 transition-all"
                    >
                      <Play size={12} fill="currentColor" /> RUN EVALUATION NOW
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CREATE PROJECT MODAL */}
          {showCreateModal && (
            <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                  <h3 className="text-white text-base font-bold font-sans">Create Benchmark Evaluation Project</h3>
                  <button 
                    onClick={() => setShowCreateModal(false)}
                    className="text-zinc-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCreateProject} className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-semibold block">Benchmark Project Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g., SLM Precision Sweep June"
                      value={newProjName}
                      onChange={(e) => setNewProjName(e.target.value)}
                      required
                      className="w-full bg-zinc-950 border border-zinc-85 * border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-semibold block">Select Target Gold Dataset</label>
                    <select 
                      value={newProjDataset}
                      onChange={(e) => setNewProjDataset(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                    >
                      {datasets.filter(d => d.status === 'Approved').map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.version} - {d.rowCount} files)</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-bold block mb-1">Select Models to Evaluate</label>
                    <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-3 rounded-lg border border-zinc-800 max-h-40 overflow-y-auto">
                      {models.map(m => (
                        <label key={m.id} className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer hover:text-white">
                          <input 
                            type="checkbox" 
                            checked={newProjModels.includes(m.id)}
                            onChange={() => toggleModelSelection(m.id)}
                            className="rounded text-emerald-500 focus:ring-opacity-0 bg-zinc-900 border-zinc-700"
                          />
                          <span className="truncate">{m.name}</span>
                        </label>
                      ))}
                    </div>
                    <p className="text-[10px] text-zinc-500">Pick at least one model. Both baseline cloud models and custom fine-tuned SLMs can be picked.</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-bold block mb-1 font-sans">Metrics configuration</label>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {['Accuracy', 'Precision', 'Recall', 'F1', 'Coverage', 'Hallucination Rate', 'Invoice Accuracy', 'Correction Rate'].map(met => (
                        <label key={met} className="flex items-center space-x-2 text-zinc-300 cursor-pointer hover:text-white">
                          <input 
                            type="checkbox" 
                            checked={newProjMetrics.includes(met)}
                            onChange={() => toggleMetricSelection(met)}
                            className="accent-emerald-500"
                          />
                          <span>{met}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-805 * border-zinc-800 flex justify-end space-x-3">
                    <button 
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="bg-zinc-800 hover:bg-zinc-750 * text-zinc-300 text-xs px-4 py-2 rounded-lg font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={!newProjName || newProjModels.length === 0}
                      className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black text-xs font-bold px-4 py-2 rounded-lg"
                    >
                      Save & Run Baseline
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. MODEL REGISTRY TAB */}
      {activeTab === 'registry' && (
        <div className="space-y-6 animate-fade-in" id="model-registry">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <div>
              <h3 className="text-white font-semibold text-sm">Enterprise Model Registry</h3>
              <p className="text-xs text-zinc-400">Centrally store connection details, templates, and baseline configurations</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 text-zinc-500" size={14} />
                <input 
                  type="text" 
                  placeholder="Filter models..."
                  value={modelSearch}
                  onChange={(e) => setModelSearch(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs rounded-lg pl-8 pr-3 py-2 w-48 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button 
                id="btn-register-model"
                onClick={() => setShowAddModelModal(true)}
                className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1 shadow-lg cursor-pointer shrink-0"
              >
                <Plus size={14} /> Register Model
              </button>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 text-[11px] uppercase font-mono tracking-wider">
                    <th className="p-3 pl-4">Model Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Version</th>
                    <th className="p-3">Provider</th>
                    <th className="p-3">Internal Endpoint</th>
                    <th className="p-3">Credentials Ref</th>
                    <th className="p-4 pr-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-xs">
                  {models
                    .filter(m => m.name.toLowerCase().includes(modelSearch.toLowerCase()) || m.provider.toLowerCase().includes(modelSearch.toLowerCase()))
                    .map(m => (
                      <tr key={m.id} className="hover:bg-zinc-950/40">
                        <td className="p-3 pl-4 font-semibold text-white">
                          <div className="flex items-center space-x-2">
                            <Cpu size={14} className="text-emerald-500" />
                            <span>{m.name}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono leading-none ${
                            m.category === 'Agent' ? 'bg-purple-950 border border-purple-800 text-purple-300' :
                            m.category === 'SLM' ? 'bg-teal-950 border border-teal-800 text-teal-300' :
                            m.category === 'OCR' ? 'bg-zinc-950 border border-zinc-800 text-amber-300' :
                            'bg-zinc-950 border border-zinc-800 text-zinc-400'
                          }`}>
                            {m.category}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-[11px] text-zinc-300">{m.version}</td>
                        <td className="p-3 text-zinc-300">{m.provider}</td>
                        <td className="p-3 font-mono text-[10px] text-zinc-400 max-w-[150px] truncate">{m.endpoint}</td>
                        <td className="p-3 text-zinc-400 font-mono text-[10px]">{m.apiKeyRef}</td>
                        <td className="p-3 pr-4 text-right">
                          <button 
                            onClick={() => {
                              alert(`Model ID: ${m.id}\nPrompt Template:\n"${m.promptTemplate}"`);
                            }}
                            className="bg-zinc-800 text-zinc-300 hover:text-white px-2 py-1 rounded text-[10px]"
                          >
                            Show Template
                          </button>
                        </td>
                      </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ADD MODEL REGISTRY MODAL */}
          {showAddModelModal && (
            <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="p-6 border-b border-zinc-840 * border-zinc-800 flex justify-between items-center">
                  <h3 className="text-white text-base font-bold">Register Model / Agent Endpoint</h3>
                  <button onClick={() => setShowAddModelModal(false)} className="text-zinc-400 hover:text-white">✕</button>
                </div>

                <form onSubmit={handleAddModel} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-300 font-semibold block">Model Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g., Llama-3-Invoice-Custom"
                        value={newModelName}
                        onChange={(e) => setNewModelName(e.target.value)}
                        required
                        className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-300 font-semibold block">Version String</label>
                      <input 
                        type="text" 
                        placeholder="e.g., 1.4-beta"
                        value={newModelVersion}
                        onChange={(e) => setNewModelVersion(e.target.value)}
                        required
                        className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-300 font-semibold block font-sans">Provider category</label>
                      <select 
                        value={newModelProvider}
                        onChange={(e) => setNewModelProvider(e.target.value as ModelProvider)}
                        className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="LocalSLM">Fine-Tuned SLMs</option>
                        <option value="XDAS">XDAS Agent Connector</option>
                        <option value="Ollama">Ollama (Local Models)</option>
                        <option value="Google">Google Vertex AI</option>
                        <option value="OpenAI">OpenAI</option>
                        <option value="Anthropic">Anthropic</option>
                        <option value="Mistral">Mistral Corp</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-zinc-300 font-semibold block">Registry Architecture Group</label>
                      <select 
                        value={newModelCategory}
                        onChange={(e) => setNewModelCategory(e.target.value as 'LLM' | 'SLM' | 'Agent' | 'OCR')}
                        className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="SLM">SLM (Small Language Model)</option>
                        <option value="Agent">XDAS Agent (Orchestrated Flow)</option>
                        <option value="LLM">LLM (Large Language Model)</option>
                        <option value="OCR">OCR Engine / Parser</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-semibold block">Endpoint API URI</label>
                    <input 
                      type="text" 
                      placeholder="e.g., http://internals-dns:8000/v1/predictions"
                      value={newModelEndpoint}
                      onChange={(e) => setNewModelEndpoint(e.target.value)}
                      required
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-semibold block">Credential Key Reference (Vault ID)</label>
                    <input 
                      type="text" 
                      placeholder="e.g., SEC-LOCAL-SLM-CLUSTER_KEY"
                      value={newModelApiKey}
                      onChange={(e) => setNewModelApiKey(e.target.value)}
                      required
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300 font-semibold block">Default Prompt Template</label>
                    <textarea 
                      rows={3}
                      placeholder="e.g., System: Translate and extract details... Input document: {{fieldName}}"
                      value={newModelTemplate}
                      onChange={(e) => setNewModelTemplate(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-2.5 focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div className="pt-4 border-t border-zinc-800 flex justify-end space-x-3">
                    <button 
                      type="button"
                      onClick={() => setShowAddModelModal(false)}
                      className="bg-zinc-800 hover:bg-zinc-750 * text-zinc-300 text-xs px-4 py-2 rounded-lg font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold px-4 py-2 rounded-lg"
                    >
                      Save Model to Vault
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. EVALUATION RUNS TAB */}
      {activeTab === 'runs' && (
        <div className="space-y-6 animate-fade-in" id="eval-runs">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold text-sm">Historical Evaluation Runs</h3>
              <p className="text-xs text-zinc-400">View real-time evaluation logs, compliance statuses, and system metrics</p>
            </div>
            
            <button 
              onClick={() => {
                alert("Triggering a batch re-validation swipe on all registered model configurations...");
                if (projects.length > 0) {
                  triggerEvalRun(projects[0]);
                }
              }}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold font-mono"
            >
              <RefreshCw size={12} /> Bulk Recheck
            </button>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 text-[11px] uppercase font-mono tracking-wider">
                    <th className="p-3 pl-4">Run Name ID</th>
                    <th className="p-3">Matched Project</th>
                    <th className="p-3">Gold Dataset Reference</th>
                    <th className="p-3">Models Checked</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-center">Started</th>
                    <th className="p-3 text-center">Completed</th>
                    <th className="p-3 text-right pr-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-xs">
                  {runs.map(run => (
                    <tr key={run.id} className="hover:bg-zinc-950/20">
                      <td className="p-3 pl-4 font-semibold text-white font-mono text-[11px]">{run.name}</td>
                      <td className="p-3 text-zinc-300">{run.projectName}</td>
                      <td className="p-3 text-zinc-45 * text-zinc-400 flex items-center gap-1">
                        <Database size={12} className="text-emerald-400" />
                        <span>{run.datasetName}</span>
                      </td>
                      <td className="p-3 font-mono text-zinc-300 text-center font-bold">
                        {run.modelsCount}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-sans font-bold leading-none ${
                          run.status === 'Completed' ? 'bg-emerald-950 border border-emerald-800 text-emerald-400' :
                          run.status === 'Evaluating' ? 'bg-amber-950 border border-amber-800 text-amber-400 animate-pulse' :
                          'bg-zinc-800 text-zinc-300'
                        }`}>
                          {run.status}
                        </span>
                      </td>
                      <td className="p-3 text-center font-mono text-zinc-400 text-[11px] whitespace-nowrap">{run.startedAt}</td>
                      <td className="p-3 text-center font-mono text-zinc-400 text-[11px] whitespace-nowrap">{run.completedAt}</td>
                      <td className="p-3 pr-4 text-right">
                        {run.status === 'Completed' ? (
                          <button 
                            onClick={() => {
                              setSelectedRunId(run.id);
                              setActiveTab('dashboard');
                            }}
                            className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold flex items-center justify-end gap-1 font-sans transition-all ml-auto"
                          >
                            View Metrics <ChevronRight size={14} />
                          </button>
                        ) : (
                          <span className="text-zinc-500 font-mono text-[11px] block animate-pulse">Running...</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. GROUND TRUTH COMPARISON TAB */}
      {activeTab === 'comparison' && (
        <div className="space-y-6 animate-fade-in" id="ground-truth-compare">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-white font-semibold text-sm">Ground Truth Alignment Comparison</h3>
              <p className="text-xs text-zinc-400">Validate real-time outputs side-by-side against absolute gold-labeled values</p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-zinc-400">Select Schema Field:</span>
              <select 
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
              >
                {comparisonItems.map(item => (
                  <option key={item.id} value={item.fieldName}>{item.fieldName}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LHS: Ground Truth Card */}
            <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
              <div className="space-y-4">
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                  GOLD STANDARD LABEL
                </span>
                
                <div className="space-y-1">
                  <span className="text-[11px] text-zinc-500 font-bold block uppercase tracking-wider font-mono">Field Name</span>
                  <p className="text-white text-lg font-bold font-sans">{currentComparison?.fieldName || 'Tax Registration No.'}</p>
                </div>

                <div className="space-y-1 bg-zinc-950/60 p-4 rounded-lg border border-zinc-800 font-mono">
                  <span className="text-[10px] text-zinc-500 hover:text-zinc-400 font-bold block mb-1">RECORDED TRUTH VALUE</span>
                  <div className="text-emerald-400 font-bold text-xl">{currentComparison?.groundTruth || 'EU34920491'}</div>
                </div>
              </div>

              <div className="mt-8 bg-zinc-950/80 border border-zinc-800/80 rounded-lg p-3 text-[11px] text-zinc-400 space-y-1">
                <strong className="text-zinc-200">Lineage:</strong> Fortune-500-Gold-Set v3.2 &rarr; Labeled by Reviewer #2093 &rarr; Audited by Quality Manager #1004 on 2026-06-05.
              </div>
            </div>

            {/* RHS: Model Outputs comparison */}
            <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
              <span className="bg-zinc-800 border border-zinc-700 text-zinc-300 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                EVALUATED MODEL/AGENT RESPONSE MATCHES
              </span>

              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {currentComparison?.modelOutputs.map(output => {
                  const isMatch = output.status === 'match';
                  const isMismatch = output.status === 'mismatch';
                  const isMissing = output.status === 'missing';
                  const isHallucinated = output.status === 'hallucinated';

                  let badgeColorStyle = 'bg-zinc-800 text-zinc-300';
                  if (isMatch) badgeColorStyle = 'bg-emerald-950 border border-emerald-900 text-emerald-400 font-mono';
                  if (isMismatch) badgeColorStyle = 'bg-rose-950 border border-rose-900 text-rose-400 font-mono';
                  if (isMissing) badgeColorStyle = 'bg-amber-950 border border-amber-900 text-amber-400 font-mono';
                  if (isHallucinated) badgeColorStyle = 'bg-purple-950 border border-purple-900 text-purple-400 font-mono';

                  return (
                    <div key={output.modelId} className="bg-zinc-950 p-4 border border-zinc-85 * border-zinc-80 w-full rounded-xl flex items-start justify-between space-x-4">
                      <div className="space-y-1 shrink-0 max-w-[150px]">
                        <span className="text-zinc-300 text-xs font-semibold block truncate leading-tight">{output.modelName}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded inline-block font-mono tracking-tight ${badgeColorStyle}`}>
                          {output.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex-1 bg-zinc-900 border border-zinc-85/40 * border-zinc-80/40 p-2.5 rounded text-xs font-mono min-h-[40px] flex items-center">
                        {output.output ? (
                          <span className={isMatch ? "text-emerald-400 font-bold" : isMismatch ? "text-rose-400" : isHallucinated ? "text-purple-400" : "text-zinc-300"}>
                            {output.output}
                          </span>
                        ) : (
                          <span className="text-zinc-600 italic">No output generated (Missing)</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODEL VS MODEL TAB */}
      {activeTab === 'model_compare' && (
        <div className="space-y-6 animate-fade-in" id="model-comparison">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h3 className="text-white font-semibold text-sm">Model-vs-Model comparative Evaluation matrix</h3>
              <p className="text-xs text-zinc-400">Head-to-head performance overlay between active model architectures</p>
            </div>

            <div className="flex items-center space-x-3 text-xs">
              <div className="flex items-center space-x-2">
                <span className="text-zinc-400 font-medium">Model A (LHS):</span>
                <select 
                  value={compareModelA}
                  onChange={(e) => setCompareModelA(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs rounded-lg px-2 py-1 focus:outline-none"
                >
                  {models.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <span className="text-zinc-500 font-bold uppercase text-[10px]">VS</span>

              <div className="flex items-center space-x-2">
                <span className="text-zinc-400 font-medium">Model B (RHS):</span>
                <select 
                  value={compareModelB}
                  onChange={(e) => setCompareModelB(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs rounded-lg px-2 py-1 focus:outline-none"
                >
                  {models.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Side by side stats overlay */}
          {(() => {
            const mALogic = models.find(m => m.id === compareModelA);
            const mBLogic = models.find(m => m.id === compareModelB);
            
            // Generate comparison coefficients
            const coeffA = compareModelA === 'm7' ? 1.05 : compareModelA === 'm2' ? 1.02 : compareModelA === 'm5' ? 0.99 : 0.94;
            const coeffB = compareModelB === 'm7' ? 1.05 : compareModelB === 'm2' ? 1.02 : compareModelB === 'm5' ? 0.99 : 0.94;

            const baseMetrics = [
              { name: 'General Accuracy', valA: parseFloat((90.4 * coeffA).toFixed(1)), valB: parseFloat((90.4 * coeffB).toFixed(1)), suffix: '%' },
              { name: 'Extraction Precision', valA: parseFloat((91.2 * coeffA).toFixed(1)), valB: parseFloat((91.2 * coeffB).toFixed(1)), suffix: '%' },
              { name: 'Recall / Detection Depth', valA: parseFloat((89.7 * coeffA).toFixed(1)), valB: parseFloat((89.7 * coeffB).toFixed(1)), suffix: '%' },
              { name: 'Average F1 Margin', valA: parseFloat((0.904 * coeffA).toFixed(3)), valB: parseFloat((0.904 * coeffB).toFixed(3)), suffix: '' },
              { name: 'Document Field Coverage', valA: parseFloat((97.2 * coeffA).toFixed(1)), valB: parseFloat((97.2 * coeffB).toFixed(1)), suffix: '%' },
              { name: 'Hallucination Vulnerability', valA: parseFloat((0.85 / (coeffA * coeffA)).toFixed(2)), valB: parseFloat((0.85 / (coeffB * coeffB)).toFixed(2)), suffix: '%' },
              { name: 'Financial Numeric Accuracy', valA: parseFloat((88.9 * coeffA).toFixed(1)), valB: parseFloat((88.9 * coeffB).toFixed(1)), suffix: '%' },
              { name: 'Required Human Post-Review Rate', valA: parseFloat((7.8 / (coeffA * coeffA)).toFixed(1)), valB: parseFloat((7.8 / (coeffB * coeffB)).toFixed(2)), suffix: '%' }
            ];

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Visual Radar overlay */}
                <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex flex-col justify-center align-middle">
                  <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4 text-center">Score Vector Distribution</h4>
                  <div className="h-64 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart outerRadius="70%" data={[
                        { subject: 'Accuracy', A: baseMetrics[0].valA, B: baseMetrics[0].valB },
                        { subject: 'Precision', A: baseMetrics[1].valA, B: baseMetrics[1].valB },
                        { subject: 'Recall', A: baseMetrics[2].valA, B: baseMetrics[2].valB },
                        { subject: 'Coverage', A: baseMetrics[4].valA, B: baseMetrics[4].valB },
                        { subject: 'Invoice Acc.', A: baseMetrics[6].valA, B: baseMetrics[6].valB },
                      ]}>
                        <PolarGrid stroke="#27272a" />
                        <PolarAngleAxis dataKey="subject" stroke="#a1a1aa" style={{ fontSize: '10px' }} />
                        <PolarRadiusAxis angle={30} domain={[85, 100]} stroke="#52525b" style={{ fontSize: '9px' }} />
                        <Radar name={mALogic?.name || 'A'} dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                        <Radar name={mBLogic?.name || 'B'} dataKey="B" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.2} />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Score list side-by-side comparative overlay */}
                <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
                  <h4 className="text-white text-sm font-semibold">Normalized Metric Indicators</h4>
                  
                  <div className="space-y-4">
                    {baseMetrics.map(item => {
                      const isA_Better = item.name.includes('Vulnerability') || item.name.includes('Review Rate') 
                        ? item.valA < item.valB 
                        : item.valA > item.valB;

                      return (
                        <div key={item.name} className="space-y-1.5 border-b border-zinc-800/40 pb-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-zinc-400 font-medium">{item.name}</span>
                            <div className="flex space-x-6 text-[11px] font-mono">
                              <span className={isA_Better ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                                {mALogic?.name?.substring(0, 10)}...: {item.valA}{item.suffix}
                              </span>
                              <span className={!isA_Better ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                                {mBLogic?.name?.substring(0, 10)}...: {item.valB}{item.suffix}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            {/* LHS Bar */}
                            <div className="w-1/2 bg-zinc-800 h-1.5 rounded-l-full overflow-hidden flex justify-end">
                              <div 
                                className={`h-full ${isA_Better ? 'bg-emerald-500' : 'bg-zinc-600'}`}
                                style={{ width: `${Math.max(10, item.valA > 1 ? item.valA : item.valA * 100)}%` }}
                              />
                            </div>
                            {/* RHS Bar */}
                            <div className="w-1/2 bg-zinc-800 h-1.5 rounded-r-full overflow-hidden">
                              <div 
                                className={`h-full ${!isA_Better ? 'bg-emerald-500' : 'bg-zinc-600'}`}
                                style={{ width: `${Math.max(10, item.valB > 1 ? item.valB : item.valB * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            );
          })()}
        </div>
      )}

      {/* 7. ERROR ANALYTICS TAB */}
      {activeTab === 'errors' && (
        <div className="space-y-6 animate-fade-in" id="error-analytics">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <h3 className="text-white font-semibold text-sm">Systemic Extraction Failures</h3>
            <p className="text-xs text-zinc-400">Analysis and classification of cognitive / parsing mistakes across documents</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Failures Breakdown Bar graph */}
            <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
              <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Error Category Incident Count</h4>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { category: 'Format Errors', incidents: 142, color: '#f59e0b' },
                      { category: 'Missing Fields', incidents: 95, color: '#3b82f6' },
                      { category: 'Hallucinated Strings', incidents: 68, color: '#a855f7' },
                      { category: 'Wrong Values', incidents: 41, color: '#ef4444' },
                      { category: 'OCR Engine Errors', incidents: 14, color: '#71717a' },
                    ]}
                    layout="vertical"
                    margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                    <XAxis type="number" stroke="#71717a" style={{ fontSize: '10px' }} />
                    <YAxis dataKey="category" type="category" stroke="#71717a" style={{ fontSize: '10px', fontWeight: 'bold' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a' }} />
                    <Bar dataKey="incidents" fill="#3b82f6" radius={[0, 4, 4, 0]} maxBarSize={20}>
                      <Cell fill="#f59e0b" />
                      <Cell fill="#3b82f6" />
                      <Cell fill="#a855f7" />
                      <Cell fill="#ef4444" />
                      <Cell fill="#71717a" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Explanatory definitions */}
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
              <h4 className="text-white text-xs font-bold uppercase tracking-wider">Target mitigation rules</h4>
              
              <div className="space-y-3 prose text-[11px] text-zinc-400">
                <div className="bg-zinc-950 p-3 rounded border border-zinc-85 * border-zinc-80 space-y-1">
                  <strong className="text-zinc-200">Format Errors:</strong>
                  <p>Often caused by model parsing float string structures improperly (e.g., $15,220 vs 15220). <span className="text-emerald-400 font-mono">MITIGATION: System instructions post-parsers.</span></p>
                </div>

                <div className="bg-zinc-950 p-3 rounded border border-zinc-80 space-y-1">
                  <strong className="text-zinc-200">Hallucinations:</strong>
                  <p>Model generating text unsupported by document pixels (e.g. adding Citi bank reference). <span className="text-purple-400">MITIGATION: Add Temperature threshold &le; 0.0</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. BENCHMARK REPORTS TAB */}
      {activeTab === 'reports' && (
        <div className="space-y-6 animate-fade-in" id="benchmark-reports">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h3 className="text-white font-bold text-lg mb-1">Export Executive Eval Reports</h3>
            <p className="text-xs text-zinc-400 mb-6">Compress and dispatch verified platform evaluation runs for audit or deployment sign-offs.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* CSV */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all text-center flex flex-col justify-between">
                <div className="space-y-3 flex flex-col items-center">
                  <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-full">
                    <FileSpreadsheet size={24} />
                  </div>
                  <h4 className="text-zinc-200 font-bold text-sm">Spreadsheet CSV Report</h4>
                  <p className="text-[11px] text-zinc-500 leading-normal">
                    Exports raw run data for all metrics, itemizing ground truth vs model responses.
                  </p>
                </div>
                <button 
                  id="btn-export-csv"
                  disabled={exportingReport !== null}
                  onClick={() => handleExportSim('csv')}
                  className="mt-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs py-2 rounded-lg font-semibold flex items-center justify-center gap-1 hover:border-zinc-700"
                >
                  <Download size={14} /> {exportingReport === 'csv' ? 'Compiling CSV...' : 'Download CSV'}
                </button>
              </div>

              {/* JSON */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all text-center flex flex-col justify-between">
                <div className="space-y-3 flex flex-col items-center">
                  <div className="bg-sky-500/10 text-sky-400 p-3 rounded-full">
                    <FileJson size={24} />
                  </div>
                  <h4 className="text-zinc-200 font-bold text-sm">Hierarchical JSON Data</h4>
                  <p className="text-[11px] text-zinc-500 leading-normal">
                    Raw serialization schema of the run structure, ready for model regression pipelines or CI integrations.
                  </p>
                </div>
                <button 
                  id="btn-export-json"
                  disabled={exportingReport !== null}
                  onClick={() => handleExportSim('json')}
                  className="mt-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs py-2 rounded-lg font-semibold flex items-center justify-center gap-1 hover:border-zinc-700"
                >
                  <Download size={14} /> {exportingReport === 'json' ? 'Encoding JSON...' : 'Download JSON'}
                </button>
              </div>

              {/* PDF */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all text-center flex flex-col justify-between">
                <div className="space-y-3 flex flex-col items-center">
                  <div className="bg-purple-500/10 text-purple-400 p-3 rounded-full">
                    <FileText size={24} />
                  </div>
                  <h4 className="text-zinc-200 font-bold text-sm">Executive PDF Report</h4>
                  <p className="text-[11px] text-zinc-500 leading-normal">
                    Formatted layout with benchmark comparison charts, radar representations, and error breakdowns.
                  </p>
                </div>
                <button 
                  id="btn-export-pdf"
                  disabled={exportingReport !== null}
                  onClick={() => handleExportSim('pdf')}
                  className="mt-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs py-2 rounded-lg font-semibold flex items-center justify-center gap-1 hover:border-zinc-700"
                >
                  <Download size={14} /> {exportingReport === 'pdf' ? 'Rendering PDF...' : 'Download PDF'}
                </button>
              </div>

              {/* Excel */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all text-center flex flex-col justify-between">
                <div className="space-y-3 flex flex-col items-center">
                  <div className="bg-teal-500/10 text-teal-400 p-3 rounded-full">
                    <FileSpreadsheet size={24} />
                  </div>
                  <h4 className="text-zinc-200 font-bold text-sm">Analytical Excel / XLSX</h4>
                  <p className="text-[11px] text-zinc-500 leading-normal">
                    Complex multi-sheet export configuration with native Excel charting capabilities.
                  </p>
                </div>
                <button 
                  id="btn-export-xlsx"
                  disabled={exportingReport !== null}
                  onClick={() => handleExportSim('excel')}
                  className="mt-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs py-2 rounded-lg font-semibold flex items-center justify-center gap-1 hover:border-zinc-700"
                >
                  <Download size={14} /> {exportingReport === 'excel' ? 'Structuring XL...' : 'Download Excel'}
                </button>
              </div>
            </div>
            
            {/* Simulated report terminal output */}
            <div className="mt-8 bg-zinc-950 border border-zinc-85 * border-zinc-80 rounded-xl p-5 font-mono text-[11px] text-zinc-400 space-y-2">
              <div className="flex justify-between items-center text-[10px] text-zinc-500 border-b border-zinc-800 pb-2">
                <span>SYSTEM LOGS: REPORT COMPILATION EXPORTS</span>
                <span className="text-emerald-500">READY</span>
              </div>
              <p className="text-zinc-500">[2026-06-09 18:25] Compiling Gold Ground Truth aligned entries (1500 items)...</p>
              <p className="text-zinc-500">[2026-06-09 18:25] Computed normalized accuracies and F1 parameters for `{currentRun?.name}`</p>
              <p className="text-emerald-400">[SUCCESS] Package built! Export pipelines configured to direct stream channels.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
