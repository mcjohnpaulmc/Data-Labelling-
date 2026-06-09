import React, { useState } from 'react';
import { 
  Plus, 
  Check, 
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
  Flame, 
  Info,
  Calendar,
  Layers,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  Sparkles,
  X,
  Play,
  FileSpreadsheet,
  Zap,
  Activity,
  History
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
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  RLHFCorrection, 
  PreferencePair, 
  PromptFailure, 
  AgentFeedback, 
  ModelRegistryEntry 
} from '../types';

interface RLHFViewProps {
  corrections: RLHFCorrection[];
  setCorrections: React.Dispatch<React.SetStateAction<RLHFCorrection[]>>;
  preferences: PreferencePair[];
  setPreferences: React.Dispatch<React.SetStateAction<PreferencePair[]>>;
  failures: PromptFailure[];
  setFailures: React.Dispatch<React.SetStateAction<PromptFailure[]>>;
  feedbacks: AgentFeedback[];
  setFeedbacks: React.Dispatch<React.SetStateAction<AgentFeedback[]>>;
  models: ModelRegistryEntry[];
}

export default function RLHFView({
  corrections,
  setCorrections,
  preferences,
  setPreferences,
  failures,
  setFailures,
  feedbacks,
  setFeedbacks,
  models
}: RLHFViewProps) {
  // Tabs for RLHF analytics view
  const [activeTab, setActiveTab] = useState<'dashboard' | 'corrections' | 'preference' | 'analytics' | 'prompt_failures' | 'agent_feedback' | 'dataset_builder' | 'fine_tuning_candidate'>('dashboard');

  // Corrections state
  const [selectedCorrectionId, setSelectedCorrectionId] = useState<string>(corrections[0]?.id || '');
  const activeCorrection = corrections.find(c => c.id === selectedCorrectionId) || corrections[0];
  const [reviewerInput, setReviewerInput] = useState(activeCorrection?.reviewerCorrection || '');

  // Preferences index
  const [activePreferenceIndex, setActivePreferenceIndex] = useState(0);
  const pendingPreferences = preferences.filter(p => !p.chosen);
  const activePreference = pendingPreferences[activePreferenceIndex] || pendingPreferences[0] || preferences[0];

  // Failure mitigator wrap state
  const [showFailMitigateId, setShowFailMitigateId] = useState<string | null>(null);
  const [newMitigation, setNewMitigation] = useState('');

  // Search/Filters
  const [searchQuery, setSearchQuery] = useState('');
  
  // Save human correction
  const handleSaveCorrection = (id: string, correctedVal: string) => {
    setCorrections(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, reviewerCorrection: correctedVal, confidence: 1.0, slmCandidate: true };
      }
      return c;
    }));
    alert("Human reviewer correction successfully locked and signed. Flagged as High-Confidence Candidate for SLM fine-tuning!");
  };

  // Nominate immediately for fine-tuning
  const toggleSlmCandidate = (id: string) => {
    setCorrections(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, slmCandidate: !c.slmCandidate };
      }
      return c;
    }));
  };

  // Preference Voting Choice
  const handlePreferenceVote = (prefId: string, choice: 'A' | 'B' | 'tie') => {
    setPreferences(prev => prev.map(p => {
      if (p.id === prefId) {
        return { 
          ...p, 
          chosen: choice, 
          votedDate: new Date().toISOString().replace('T', ' ').substring(0, 16) 
        };
      }
      return p;
    }));

    // Alert with transition helper
    const message = choice === 'tie' 
      ? "Preference marked as Tie. Responses assigned equal model-weight points." 
      : `Response ${choice} chosen as superior. Back-propagating human choice weights!`;
    
    alert(message);
    
    // Shift index if possible, else reset or loop
    if (activePreferenceIndex + 1 < pendingPreferences.length) {
      setActivePreferenceIndex(activePreferenceIndex + 1);
    } else {
      setActivePreferenceIndex(0);
    }
  };

  // Human agent feedback override action
  const handleAgentOverride = (id: string, value: string) => {
    setFeedbacks(prev => prev.map(fb => {
      if (fb.id === id) {
        return { ...fb, status: 'human_overriden', overrideValue: value };
      }
      return fb;
    }));
    alert("Human override applied safely in real-time. Agent action state corrected!");
  };

  // Prompt Failures - update mitigation
  const handleSavePromptMitigation = (id: string) => {
    setFailures(prev => prev.map(f => {
      if (f.id === id) {
        return { ...f, mitigationPrompt: newMitigation };
      }
      return f;
    }));
    setShowFailMitigateId(null);
    setNewMitigation('');
    alert("Prompt correction wrap applied directly to model compiler wrapper.");
  };

  // Bulk Candidates exporter state
  const [exportFTState, setExportFTState] = useState<'idle' | 'exporting' | 'completed'>('idle');
  const triggerFTExport = () => {
    setExportFTState('exporting');
    setTimeout(() => {
      setExportFTState('completed');
      setTimeout(() => setExportFTState('idle'), 3000);
    }, 2000);
  };

  // Calculations for Dash
  const totalCorrections = corrections.length;
  const confidenceCandidatesCount = corrections.filter(c => c.slmCandidate).length;
  const preferencesCount = preferences.length;
  const completedPreferences = preferences.filter(p => p.chosen).length;
  const totalFailures = failures.reduce((sum, f) => sum + f.failureCount, 0);

  return (
    <div className="space-y-6" id="rlhf-module">
      
      {/* Top Navigation Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600/15 text-indigo-400 p-2 rounded-sm flex items-center justify-center shrink-0">
            <Zap size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white font-sans tracking-tight">Module 2: RLHF Analytics</h2>
            <p className="text-xs text-slate-400">Convert human annotations into high-value fine-tuning candidates</p>
          </div>
        </div>

        {/* Inner Tabs Navigation */}
        <div className="flex flex-wrap gap-1 bg-slate-900/40 p-1 rounded border border-slate-800 overflow-x-auto">
          <button 
            id="tab-rlhf-dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Dashboard
          </button>
          <button 
            id="tab-rlhf-corrections"
            onClick={() => {
              setActiveTab('corrections');
              if (corrections[0]) {
                setSelectedCorrectionId(corrections[0].id);
                setReviewerInput(corrections[0].reviewerCorrection);
              }
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'corrections' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Corrections Explorer
          </button>
          <button 
            id="tab-rlhf-preference"
            onClick={() => setActiveTab('preference')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'preference' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Preference Ranking
          </button>
          <button 
            id="tab-rlhf-analytics"
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'analytics' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Analytics
          </button>
          <button 
            id="tab-rlhf-prompts"
            onClick={() => setActiveTab('prompt_failures')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'prompt_failures' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Prompt Failures
          </button>
          <button 
            id="tab-rlhf-agent"
            onClick={() => setActiveTab('agent_feedback')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'agent_feedback' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Agent Feedback
          </button>
          <button 
            id="tab-rlhf-datasets"
            onClick={() => setActiveTab('dataset_builder')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'dataset_builder' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Dataset Builder
          </button>
          <button 
            id="tab-rlhf-candidates"
            onClick={() => setActiveTab('fine_tuning_candidate')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-all ${activeTab === 'fine_tuning_candidate' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
          >
            Fine-Tuning Candidates
          </button>
        </div>
      </div>

      {/* RENDER TAB AREA */}

      {/* 1. DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6 animate-fade-in" id="rlhf-dashboard">
          
          {/* KPIs Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-80 w-full hover:border-zinc-70 transition-all font-sans">
              <span className="text-zinc-400 text-xs font-medium block">Total Corrections</span>
              <span className="text-2xl font-mono text-white font-bold block mt-1">{totalCorrections}</span>
              <span className="text-[10px] text-zinc-500">Human validated failures</span>
            </div>

            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-80 w-full hover:border-zinc-70 transition-all">
              <span className="text-zinc-400 text-xs font-medium block">Preference Votes cast</span>
              <span className="text-2xl font-mono text-emerald-400 font-bold block mt-1">{completedPreferences}/{preferencesCount}</span>
              <span className="text-[10px] text-zinc-500">RLHF alignment choices</span>
            </div>

            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-80 w-full hover:border-zinc-70 transition-all">
              <span className="text-zinc-400 text-xs font-medium block">Reviewer hours logged</span>
              <span className="text-2xl font-mono text-white font-bold block mt-1">1,424 hrs</span>
              <span className="text-[10px] text-purple-400 font-mono font-bold">12 Active Experts</span>
            </div>

            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-80 w-full hover:border-zinc-70 transition-all">
              <span className="text-zinc-400 text-xs font-medium block">Fine-Tuning Candidates</span>
              <span className="text-2xl font-mono text-white font-bold block mt-1">{confidenceCandidatesCount}</span>
              <span className="text-[10px] text-zinc-500">Confidence threshold ≥ 0.90</span>
            </div>

            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-80 w-full hover:border-zinc-70 transition-all col-span-2 lg:col-span-1">
              <span className="text-zinc-400 text-xs font-medium block">Agent Override Errors</span>
              <span className="text-2xl font-mono text-rose-400 font-bold block mt-1">{feedbacks.filter(f => f.status === 'human_overriden' || f.status === 'error').length}</span>
              <span className="text-[10px] text-zinc-500">XDAS workflow fails</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Graphical representation of correction categories */}
            <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
              <h4 className="text-white text-sm font-semibold mb-1">Human preference breakdown</h4>
              <p className="text-xs text-zinc-400 mb-6">Which model gets voted as providing superior alignment on unstructured prompts?</p>
              
              <div className="h-60 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Claude 3.5 (Sonnet)', value: 45, color: '#a855f7' },
                        { name: 'Invoice-SLM (Fine-Tuned)', value: 35, color: '#10b981' },
                        { name: 'Gemini 2.5 Flash', value: 15, color: '#3b82f6' },
                        { name: 'GPT-4o Mini', value: 5, color: '#71717a' },
                      ]}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      <Cell fill="#a855f7" />
                      <Cell fill="#10b981" />
                      <Cell fill="#3b82f6" />
                      <Cell fill="#71717a" />
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a' }} />
                    <Legend wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Direct Quick Pipeline Actions */}
            <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex flex-col justify-between space-y-4">
              <div>
                <h4 className="text-white text-sm font-semibold mb-1">Learning-loop triggers</h4>
                <p className="text-xs text-zinc-400">Directly sync human annotations back to SLM fine-tuning cluster pipelines</p>
              </div>

              <div className="bg-zinc-950 p-4 border border-zinc-80 w-full rounded-xl space-y-3">
                <div className="flex items-center space-x-2 text-xs">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                  <span className="text-zinc-300">Target Train-Set:</span>
                  <strong className="text-white font-mono">{confidenceCandidatesCount} high-quality rows</strong>
                </div>

                <div className="flex items-center space-x-2 text-xs">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  <span className="text-zinc-300">Baseline Target:</span>
                  <strong className="text-white">Llama-3-8B Base distilled</strong>
                </div>

                <button 
                  id="btn-sync-slm"
                  disabled={exportFTState === 'exporting'}
                  onClick={triggerFTExport}
                  className="w-full bg-purple-500 hover:bg-purple-400 text-black font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 mt-2 transition-all cursor-pointer shadow-lg"
                >
                  {exportFTState === 'exporting' ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> EXPORTING DATASET...
                    </>
                  ) : exportFTState === 'completed' ? (
                    <>
                      <Check size={14} /> PIPELINE SYNC SUCCESSFUL!
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} /> EXPORT INTO FINE-TUNING PIPELINE
                    </>
                  )}
                </button>
              </div>

              <div className="text-[11px] text-zinc-500 leading-normal flex items-start space-x-2">
                <Info size={14} className="text-purple-400 shrink-0 mt-0.5" />
                <p>Upon triggering, the platform packs the chosen candidates as JSONL into the S3 SLM bucket and starts validation runs using training clusters.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CORRECTIONS EXPLORER TAB */}
      {activeTab === 'corrections' && (
        <div className="space-y-6 animate-fade-in" id="corrections-explorer">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Navigation Side list */}
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3 max-h-[480px] overflow-y-auto">
              <span className="text-[10px] text-zinc-505 * font-bold font-mono tracking-wider text-zinc-400">CORRECTIONS WAITING REVIEW ({corrections.length})</span>
              
              <div className="space-y-2">
                {corrections.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCorrectionId(c.id);
                      setReviewerInput(c.reviewerCorrection);
                    }}
                    className={`w-full text-left p-3 rounded-lg border text-xs flex flex-col justify-between space-y-1.5 transition-all ${
                      selectedCorrectionId === c.id 
                        ? 'bg-purple-950/40 border-purple-800' 
                        : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <strong className="text-white truncate block max-w-[150px]">{c.fieldName}</strong>
                      <span className="text-[10px] font-mono text-zinc-500">{c.source.substring(0, 15)}...</span>
                    </div>

                    <div className="flex justify-between items-center w-full">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[10px] text-zinc-500">Conf:</span>
                        <span className={`text-[10px] font-mono font-bold ${c.confidence >= 0.95 ? 'text-emerald-400' : 'text-amber-400'}`}>{c.confidence.toFixed(2)}</span>
                      </div>
                      
                      {c.slmCandidate && (
                        <span className="bg-purple-950 text-purple-300 border border-purple-800 px-1 py-0.2 rounded text-[8px] font-mono">
                          Candidate
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Editing Pane (LHS GT, RHS Model, Bottom edit) */}
            <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                <div>
                  <h4 className="text-white text-sm font-bold font-sans">Active human-override Assessment</h4>
                  <p className="text-xs text-zinc-400">Field: <strong className="text-zinc-200">{activeCorrection?.fieldName}</strong></p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-500 font-mono block">SOURCE REVISION</span>
                  <span className="text-xs text-zinc-300 font-medium">{activeCorrection?.source}</span>
                </div>
              </div>

              {/* Comparatives LHS / RHS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="bg-zinc-950 p-4 border border-zinc-80 rounded-xl space-y-1">
                  <span className="text-[10px] text-zinc-500 font-bold block uppercase font-mono">Recorded correct gold truth</span>
                  <div className="text-emerald-400 font-mono font-bold text-sm bg-zinc-900/60 p-2.5 rounded border border-zinc-900">
                    {activeCorrection?.groundTruth}
                  </div>
                </div>

                <div className="bg-zinc-950 p-4 border border-zinc-80 rounded-xl space-y-1">
                  <span className="text-[10px] text-zinc-500 font-bold block uppercase font-mono">Vulnerable Model Prediction Output</span>
                  <div className="text-rose-400 font-mono font-bold text-sm bg-zinc-900/60 p-2.5 rounded border border-zinc-900">
                    {activeCorrection?.modelOutput}
                  </div>
                </div>

              </div>

              {/* Real Human feedback override */}
              <div className="bg-zinc-950 p-4 border border-zinc-80 rounded-xl space-y-3">
                <span className="text-[10px] text-zinc-400 font-bold block uppercase font-mono">
                  Reviewer Validation Override
                </span>
                
                <input 
                  type="text" 
                  value={reviewerInput}
                  onChange={(e) => setReviewerInput(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs rounded-lg p-3 font-mono focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  placeholder="Insert exact correction string overrides..."
                />

                <div className="flex justify-between items-center pt-2">
                  <button 
                    onClick={() => toggleSlmCandidate(activeCorrection.id)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border font-mono transition-all ${
                      activeCorrection.slmCandidate
                        ? 'bg-purple-950/40 border-purple-800 text-purple-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {activeCorrection.slmCandidate ? '★ Nominated SLM Training Candidate' : '☆ Pin to SLM Candidates bucket'}
                  </button>

                  <button 
                    onClick={() => handleSaveCorrection(activeCorrection.id, reviewerInput)}
                    className="bg-purple-500 hover:bg-purple-400 text-black font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-lg font-sans"
                  >
                    <CheckCircle2 size={14} /> Lock human Correction override
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. PREFERENCE RANKING TAB */}
      {activeTab === 'preference' && (
        <div className="space-y-6 animate-fade-in" id="preference-ranking">
          
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl flex justify-between items-center">
            <div>
              <h3 className="text-white font-semibold text-sm">Reviewer Preference Vote Module</h3>
              <p className="text-xs text-zinc-400">Cast human votes between responses A and B to adjust cross-entropy gradients</p>
            </div>
            
            <div className="text-xs bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 text-zinc-400">
              Active Queue: <span className="text-purple-400 font-mono font-bold font-sans">{pendingPreferences.length} left</span>
            </div>
          </div>

          {activePreference ? (
            <div className="space-y-6">
              
              {/* Prompt box */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono uppercase">
                  <span>UNSTRUCTURED PROMPT CATEGORY: **{activePreference.category}**</span>
                  <span>ID: {activePreference.id}</span>
                </div>
                <div className="bg-zinc-950 border border-zinc-85 * border-zinc-80 p-4 rounded-lg font-mono text-xs text-zinc-300 whitespace-pre-wrap">
                  {activePreference.prompt}
                </div>
              </div>

              {/* Side-By-Side Responses A & B */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* RESPONSE A */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4 hover:border-purple-500/30 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-zinc-80 pb-2">
                      <span className="bg-purple-950 border border-purple-800 text-purple-300 text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        Response Option A
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">Anonymous Model A</span>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-lg text-xs leading-relaxed font-mono text-zinc-200 h-44 overflow-y-auto whitespace-pre-wrap">
                      {activePreference.responseA}
                    </div>
                  </div>

                  <button 
                    onClick={() => handlePreferenceVote(activePreference.id, 'A')}
                    className="w-full mt-4 bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 text-purple-300 font-semibold text-xs py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md hover:border-purple-500/40"
                  >
                    <ThumbsUp size={14} /> Option A is superior
                  </button>
                </div>

                {/* RESPONSE B */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4 hover:border-teal-500/30 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-zinc-80 pb-2">
                      <span className="bg-teal-950 border border-teal-800 text-teal-300 text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        Response Option B
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">Anonymous Model B</span>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-lg text-xs leading-relaxed font-mono text-zinc-200 h-44 overflow-y-auto whitespace-pre-wrap">
                      {activePreference.responseB}
                    </div>
                  </div>

                  <button 
                    onClick={() => handlePreferenceVote(activePreference.id, 'B')}
                    className="w-full mt-4 bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 text-teal-300 font-semibold text-xs py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md hover:border-teal-505/40"
                  >
                    <ThumbsUp size={14} /> Option B is superior
                  </button>
                </div>

              </div>

              {/* TIE / SKIP BAR */}
              <div className="flex justify-center items-center py-2">
                <button 
                  onClick={() => handlePreferenceVote(activePreference.id, 'tie')}
                  className="bg-zinc-950 hover:bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 text-xs px-6 py-2 rounded-lg font-bold font-sans transition-all flex items-center gap-1 shadow-lg"
                >
                  <ArrowRightLeft size={14} /> Declare equal / Tie response
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-xl text-center space-y-3">
              <div className="text-purple-400 bg-purple-500/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>
              <h4 className="text-white font-bold text-base font-sans">Human Preference Queue Empty!</h4>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-normal">
                All uploaded model comparison iterations have been fully resolved with human selection overlays. Great work!
              </p>
            </div>
          )}
        </div>
      )}

      {/* 4. ANALYTICS TAB */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-fade-in" id="rlhf-analytics-breakdowns">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LHS: Most corrected fields */}
            <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
              <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Correction Count by Schema Field</h4>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { field: 'Vendor Name', corrections: 342, color: '#a855f7' },
                      { field: 'Total Gross Price', corrections: 245, color: '#c084fc' },
                      { field: 'Tax ID', corrections: 184, color: '#e9d5ff' },
                      { field: 'IBAN Code', corrections: 110, color: '#f3e8ff' },
                      { field: 'Issue Date', corrections: 92, color: '#faf5ff' },
                    ]}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="field" stroke="#71717a" style={{ fontSize: '10px' }} />
                    <YAxis stroke="#71717a" style={{ fontSize: '10px' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a' }} />
                    <Bar dataKey="corrections" fill="#a855f7" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* RHS: Models requiring most corrections */}
            <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex flex-col justify-between">
              <div>
                <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Most Corrected Models</h4>
                
                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between font-medium text-zinc-300">
                      <span>Invoice-SLM-v2b</span>
                      <span className="font-mono text-purple-400 font-bold">14.2% correction flag</span>
                    </div>
                    <div className="w-full bg-zinc-85 * bg-zinc-80 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500 rounded-full" style={{ width: '42%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-medium text-zinc-300">
                      <span>GPT-4o Mini</span>
                      <span className="font-mono text-purple-400 font-bold">11.1% correction flag</span>
                    </div>
                    <div className="w-full bg-zinc-80 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-400 rounded-full" style={{ width: '31%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-medium text-zinc-300">
                      <span>Gemini 2.5 Flash</span>
                      <span className="font-mono text-purple-400 font-bold">8.5% correction flag</span>
                    </div>
                    <div className="w-full bg-zinc-80 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-300 rounded-full" style={{ width: '25%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-medium text-zinc-300">
                      <span>Claude 3.5 Sonnet</span>
                      <span className="font-mono text-purple-400 font-bold">2.1% correction flag</span>
                    </div>
                    <div className="w-full bg-zinc-80 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-200 rounded-full" style={{ width: '8%' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-80 mt-6 flex items-start space-x-2 text-[11px] text-zinc-400">
                <Info size={14} className="text-purple-400 mt-0.5 shrink-0" />
                <span>Custom fine-tuned SLM continues to represent a highly valuable pipeline feedback channel for vendor-name matching failures.</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 5. PROMPT FAILURES TAB */}
      {activeTab === 'prompt_failures' && (
        <div className="space-y-6 animate-fade-in" id="prompt-failure-analysis">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl">
            <h3 className="text-white font-semibold text-sm">Real-time Prompt compiler failures</h3>
            <p className="text-xs text-zinc-400">Track and block prompt configurations crossing tolerance margins</p>
          </div>

          <div className="bg-zinc-900 border border-zinc-85 * border-zinc-82 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 text-[11px] uppercase font-mono tracking-wider">
                    <th className="p-3 pl-4">Prompt Body</th>
                    <th className="p-3">Failure Category</th>
                    <th className="p-3 text-center">Failure Count</th>
                    <th className="p-3">Affected Model</th>
                    <th className="p-3 pr-4 text-right">System Wrapping Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-xs font-sans">
                  {failures.map(fail => {
                    const matchedModel = models.find(m => m.id === fail.affectedModel);
                    return (
                      <React.Fragment key={fail.id}>
                        <tr className="hover:bg-zinc-950/20">
                          <td className="p-3 pl-4 font-mono text-[11px] text-zinc-300 max-w-[280px] truncate">
                            {fail.prompt}
                          </td>
                          <td className="p-3">
                            <span className="bg-rose-950 border border-rose-900 text-rose-400 px-2 py-0.5 rounded text-[10px] font-semibold">
                              {fail.failureType}
                            </span>
                          </td>
                          <td className="p-3 font-mono text-[11px] font-bold text-center text-zinc-200">
                            {fail.failureCount}
                          </td>
                          <td className="p-3 text-zinc-300 font-semibold">{matchedModel ? matchedModel.name : fail.affectedModel}</td>
                          <td className="p-3 pr-4 text-right">
                            <button
                              onClick={() => {
                                setShowFailMitigateId(showFailMitigateId === fail.id ? null : fail.id);
                                setNewMitigation(fail.mitigationPrompt || '');
                              }}
                              className="bg-zinc-800 hover:bg-zinc-750 * text-zinc-300 border border-zinc-700 text-[10px] font-mono px-2.5 py-1 rounded"
                            >
                              {showFailMitigateId === fail.id ? '✕ Close wrap' : '⌥ Apply mitigation wrapper'}
                            </button>
                          </td>
                        </tr>

                        {/* Collapsible edit block for mitigation */}
                        {showFailMitigateId === fail.id && (
                          <tr>
                            <td colSpan={5} className="bg-zinc-950 p-4 border-t border-b border-zinc-800">
                              <div className="space-y-3">
                                <div>
                                  <strong className="text-zinc-200 text-xs block">Inject System compiler Prefix wrap (Mitigate failure category)</strong>
                                  <p className="text-[10px] text-zinc-400 leading-normal">This injection prefix forces the parameters to remain compliant before dispatching query streams to the models.</p>
                                </div>
                                <textarea
                                  rows={2}
                                  value={newMitigation}
                                  onChange={(e) => setNewMitigation(e.target.value)}
                                  className="w-full bg-zinc-900 border border-zinc-800 text-emerald-400 text-xs rounded-lg p-2.5 font-mono focus:outline-none"
                                />
                                <div className="text-right">
                                  <button
                                    onClick={() => handleSavePromptMitigation(fail.id)}
                                    className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs px-3 py-1.5 rounded-lg"
                                  >
                                    Apply System Wrap
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. AGENT FEEDBACK TAB */}
      {activeTab === 'agent_feedback' && (
        <div className="space-y-6 animate-fade-in" id="agent-feedback">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl flex justify-between items-center">
            <div>
              <h3 className="text-white font-semibold text-sm">XDAS Agent Decision Analytics</h3>
              <p className="text-xs text-zinc-400">Track and override multi-pass orchestration loop exceptions in real-time</p>
            </div>
            
            <div className="bg-purple-950 text-purple-300 text-[10px] font-mono border border-purple-800 px-2 py-1 rounded">
              Connector Status: ONLINE
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 text-[11px] uppercase font-mono tracking-wider">
                    <th className="p-3 pl-4">Agent Name</th>
                    <th className="p-3">Workflow Loop Block</th>
                    <th className="p-3">Agent Autonomous Decision</th>
                    <th className="p-3 text-center">Confidence</th>
                    <th className="p-3">Exception Category</th>
                    <th className="p-3 text-right pr-4">Override action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-xs">
                  {feedbacks.map(fb => (
                    <tr key={fb.id} className="hover:bg-zinc-950/20">
                      <td className="p-3 pl-4 font-semibold text-white">{fb.agentName}</td>
                      <td className="p-3 font-mono text-[11px] text-zinc-400">{fb.workflowStep}</td>
                      <td className="p-3 text-zinc-300">{fb.decision}</td>
                      <td className="p-3 text-center text-purple-400 font-mono font-bold">{fb.confidence.toFixed(2)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          fb.status === 'human_overriden' ? 'bg-emerald-950 border border-emerald-900 text-emerald-400' :
                          fb.status === 'escalated' ? 'bg-amber-950 border border-amber-900 text-amber-400 animate-pulse' :
                          fb.status === 'error' ? 'bg-rose-950 border border-rose-900 text-rose-400' :
                          'bg-zinc-800 text-zinc-400'
                        }`}>
                          {fb.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 pr-4 text-right">
                        {fb.status === 'escalated' || fb.status === 'error' ? (
                          <button
                            onClick={() => {
                              const input = prompt(`Enter manual override value for: ${fb.workflowStep}`, "Approve - Human Signature verified");
                              if (input) handleAgentOverride(fb.id, input);
                            }}
                            className="bg-purple-500 hover:bg-purple-400 text-black font-semibold text-[10px] px-2.5 py-1 rounded"
                          >
                            Force Override Exception
                          </button>
                        ) : fb.status === 'human_overriden' ? (
                          <span className="text-[10px] text-zinc-400 truncate max-w-[150px] inline-block italic">Overrides: {fb.overrideValue}</span>
                        ) : (
                          <span className="text-zinc-500 font-mono text-[10px]">No overrides necessary</span>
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

      {/* 7. DATASET BUILDER TAB */}
      {activeTab === 'dataset_builder' && (
        <div className="space-y-6 animate-fade-in" id="rlhf-dataset-build">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex flex-col md:flex-row justify-between gap-6">
            
            <div className="space-y-3 max-w-lg">
              <h3 className="text-white font-bold text-lg">RLHF Multi-modal Dataset Builder</h3>
              <p className="text-xs text-zinc-400 leading-normal">
                Assemble preference rankings and human annotations straight into binary formatting maps compatible with Unsloth or HuggingFace pipelines.
              </p>

              <div className="pt-2 grid grid-cols-2 gap-4 text-xs">
                <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-80">
                  <span className="text-zinc-500 block text-[10px]">COMPLETED PREFERENCES</span>
                  <span className="text-emerald-400 font-mono font-bold text-base">{completedPreferences} pairs ready</span>
                </div>
                <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-80">
                  <span className="text-zinc-500 block text-[10px]">TOTAL EXPORTER RECORDS</span>
                  <span className="text-purple-400 font-mono font-bold text-base">{completedPreferences + totalCorrections} records ready</span>
                </div>
              </div>
            </div>

            <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-80 shrink-0 md:w-80 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-[10px] text-zinc-500 font-mono font-bold uppercase">Configure format target</span>
                <select className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-lg p-2.5 focus:outline-none">
                  <option value="jsonl">JSON-L (Standard mapping)</option>
                  <option value="parquet">Parquet (Encrypted stream)</option>
                  <option value="hf">HuggingFace dataset map</option>
                </select>
              </div>

              <button 
                onClick={() => {
                  alert("Dataset compiling successful! File loaded into Dataset Export Hub.");
                }}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 mt-4 cursor-pointer"
              >
                <FileSpreadsheet size={14} /> Download compiled JSON-L dataset
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 8. FINE TUNING CANDIDATE TAB */}
      {activeTab === 'fine_tuning_candidate' && (
        <div className="space-y-6 animate-fade-in" id="fine-tuning-candidate-builder">
          <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-xl flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold text-sm font-sans">Active SLM fine-tuning Candidates</h3>
              <p className="text-xs text-zinc-400">High-confidence corrections curated by domain experts for immediate weights distillation</p>
            </div>
            
            <button 
              onClick={triggerFTExport}
              className="bg-purple-500 hover:bg-purple-400 text-black font-bold text-xs px-4 py-2 rounded-lg"
            >
              Sync Candidates instantly
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {corrections.filter(c => c.slmCandidate).map(cand => (
              <div key={cand.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-purple-400 font-mono font-bold uppercase">{cand.fieldName}</span>
                    <span className="text-[10px] text-zinc-500">{cand.source}</span>
                  </div>

                  <p className="text-xs text-zinc-200 line-clamp-2 italic font-mono bg-zinc-950 p-2 rounded">
                    Corrected to: {cand.reviewerCorrection}
                  </p>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-500">Confidence:</span>
                  <span className="text-emerald-400 font-mono font-bold">{(cand.confidence * 100).toFixed(0)}% Match</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
