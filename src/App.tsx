import React, { useState } from 'react';
import { 
  TrendingUp, 
  Zap, 
  Network, 
  Cpu, 
  Database, 
  Settings, 
  Layers, 
  Activity, 
  Award, 
  Sparkles,
  Bookmark,
  BookOpen,
  ArrowRight,
  Info
} from 'lucide-react';
import { 
  initialProviders, 
  initialModels, 
  initialDatasets, 
  initialProjects, 
  initialRuns, 
  initialCorrections, 
  initialPreferences, 
  initialPromptFailures, 
  initialAgentFeedbacks 
} from './data/mockData';
import { 
  AIProvider, 
  ModelRegistryEntry, 
  GoldDataset, 
  BenchmarkProject, 
  EvaluationRun, 
  RLHFCorrection, 
  PreferencePair, 
  PromptFailure, 
  AgentFeedback 
} from './types';
import BenchmarkingView from './components/BenchmarkingView';
import RLHFView from './components/RLHFView';
import IntegrationsView from './components/IntegrationsView';

export default function App() {
  // Current session navigation section
  const [activeModule, setActiveModule] = useState<'benchmarking' | 'rlhf' | 'integrations' | 'overview'>('overview');

  // Shared platform records state
  const [providers, setProviders] = useState<AIProvider[]>(initialProviders);
  const [models, setModels] = useState<ModelRegistryEntry[]>(initialModels);
  const [datasets, setDatasets] = useState<GoldDataset[]>(initialDatasets);
  const [projects, setProjects] = useState<BenchmarkProject[]>(initialProjects);
  const [runs, setRuns] = useState<EvaluationRun[]>(initialRuns);
  const [corrections, setCorrections] = useState<RLHFCorrection[]>(initialCorrections);
  const [preferences, setPreferences] = useState<PreferencePair[]>(initialPreferences);
  const [failures, setFailures] = useState<PromptFailure[]>(initialPromptFailures);
  const [feedbacks, setFeedbacks] = useState<AgentFeedback[]>(initialAgentFeedbacks);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-slate-100 flex flex-col font-sans select-none antialiased">
      
      {/* Platform Global Top Header */}
      <header className="border-b border-slate-800 bg-[#0F0F12] p-4 sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-sm flex items-center justify-center font-bold text-lg text-white">
              Ω
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-white font-semibold text-lg font-sans tracking-tight">Acuris AI Platform</h1>
                <span className="bg-indigo-600/15 text-indigo-400 border border-indigo-600/30 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm uppercase">
                  Phase 2 Learning Loop
                </span>
              </div>
              <p className="text-xs text-slate-400">Enterprise Data Labeling, Benchmarking, Evaluations &amp; RLHF Platform</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-slate-400">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              <span>Operator: <strong className="text-slate-200">mcjohnpaul@gmail.com</strong></span>
            </div>
            
            <div className="text-slate-500 text-[10px] font-mono hidden md:block">
              PLATFORM TIME (UTC): 2026-06-09
            </div>
          </div>
        </div>
      </header>

      {/* Main Structural Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sidebar Nav (Left column - span 3 on large, column on small) */}
        <nav className="lg:col-span-3 space-y-4">
          
          {/* Main Modules navigation card */}
          <div className="bg-[#0F0F12] p-5 rounded border border-slate-800 space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 mb-3 block px-2">
              Platform Modules
            </span>

            <button 
              id="nav-overview"
              onClick={() => setActiveModule('overview')}
              className={`w-full text-left px-3 py-2 rounded-md text-xs font-semibold flex items-center justify-between transition-all ${
                activeModule === 'overview' 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2">
                <BookOpen size={16} className="opacity-70" />
                Learning Loop Overview
              </span>
              <span className="bg-slate-900 border border-slate-800 text-[10px] font-mono px-1.5 py-0.5 rounded text-slate-500">START</span>
            </button>

            <button 
              id="nav-benchmarking"
              onClick={() => setActiveModule('benchmarking')}
              className={`w-full text-left px-3 py-2 rounded-md text-xs font-semibold flex items-center justify-between transition-all ${
                activeModule === 'benchmarking' 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2">
                <TrendingUp size={16} className="text-indigo-400" />
                Benchmarking &amp; Evals
              </span>
              <span className="bg-indigo-950/40 text-indigo-400 border border-indigo-800/30 text-[10px] font-mono px-1.5 py-0.5 rounded">{runs.length} Runs</span>
            </button>

            <button 
              id="nav-rlhf"
              onClick={() => setActiveModule('rlhf')}
              className={`w-full text-left px-3 py-2 rounded-md text-xs font-semibold flex items-center justify-between transition-all ${
                activeModule === 'rlhf' 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2">
                <Zap size={16} className="text-amber-400" />
                RLHF Analytics
              </span>
              <span className="bg-amber-950/40 text-amber-400 border border-amber-800/30 text-[10px] font-mono px-1.5 py-0.5 rounded">{corrections.length} overrides</span>
            </button>

            <button 
              id="nav-integrations"
              onClick={() => setActiveModule('integrations')}
              className={`w-full text-left px-3 py-2 rounded-md text-xs font-semibold flex items-center justify-between transition-all ${
                activeModule === 'integrations' 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2">
                <Network size={16} className="text-teal-400" />
                AI Providers &amp; Datasets
              </span>
              <span className="bg-teal-950/45 text-teal-300 border border-teal-800/20 text-[10px] font-mono px-1.5 py-0.5 rounded">{providers.length} hubs</span>
            </button>
          </div>

          {/* Quick Active metrics indicator card */}
          <div className="bg-[#0F0F12]/60 p-5 rounded border border-slate-805 space-y-3 prose text-xs text-slate-400">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 block font-mono">
              Active learning pipeline
            </span>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center bg-slate-900 border border-slate-80px p-2.5 rounded border-slate-800">
                <span className="flex items-center gap-1.5 text-xs">
                  <Database size={13} className="text-indigo-400" />
                  Gold Datasets
                </span>
                <span className="font-mono text-indigo-300 font-bold">{datasets.length} sets</span>
              </div>

              <div className="flex justify-between items-center bg-slate-900 border border-slate-80px p-2.5 rounded border-slate-800">
                <span className="flex items-center gap-1.5 text-xs">
                  <Cpu size={13} className="text-indigo-400" />
                  Available SLR Models
                </span>
                <span className="font-mono text-indigo-300 font-bold">{models.length} models</span>
              </div>
            </div>

            <p className="text-[10px] line-clamp-3 text-slate-500 leading-normal font-sans pt-1">
              Platform locks human annotations, converts correction records to JSON-L format, and dispatches direct distilled schemas to fine-tuning pipelines.
            </p>
          </div>
        </nav>

        {/* Content Panel (Right column - span 9 on large, full on small) */}
        <main className="lg:col-span-9 space-y-6">
          
          {/* Active View Router */}

          {/* OVERVIEW MODULE */}
          {activeModule === 'overview' && (
            <div className="space-y-6 animate-fade-in" id="platform-overview">
              <div className="w-full bg-[#0F0F12] border border-slate-800 p-6 rounded relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-3xl rounded-full" />
                <div className="space-y-2 max-w-xl">
                  <span className="text-indigo-400 tracking-wider text-xs font-mono font-bold uppercase bg-indigo-600/10 border border-indigo-600/20 px-2.5 py-0.5 rounded-md">
                    Platform Ecosystem Overview
                  </span>
                  <h2 className="text-white text-2xl font-bold font-sans tracking-tight">Closed-Loop AI Learning Model</h2>
                  <p className="text-slate-300 text-xs leading-normal">
                    You have successfully established the foundational Phase 1 stages (Ingestion, Redaction, Schema, Annotation). 
                    Welcome to <strong className="text-white font-semibold">Phase 2</strong>: the core closed-loop engine where human correction records continuously benchmark, fine-tune, and recheck Large and Small Language Models!
                  </p>
                </div>
              </div>

              {/* End-to-end Diagram flow */}
              <div className="bg-[#0F0F12] border border-slate-800 p-6 rounded space-y-6">
                <h3 className="text-white font-semibold text-sm text-center tracking-tight">Interactive Closed-loop architecture flow</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 text-center text-xs">
                  
                  <div className="bg-slate-900/50 p-3.5 rounded border border-slate-800 flex flex-col justify-between hover:border-indigo-500/55 transition-all cursor-pointer" onClick={() => setActiveModule('integrations')}>
                    <div className="bg-indigo-600/15 text-indigo-400 w-8 h-8 rounded-sm flex items-center justify-center mx-auto mb-2">
                      <Database size={16} />
                    </div>
                    <strong className="text-slate-100 block font-semibold mb-1">Gold Repository</strong>
                    <p className="text-[10px] text-slate-500 leading-normal">Gold verified records and schemas</p>
                  </div>

                  <div className="bg-slate-900/50 p-3.5 rounded border border-slate-800 flex flex-col justify-between hover:border-indigo-500/55 transition-all cursor-pointer" onClick={() => setActiveModule('benchmarking')}>
                    <div className="bg-indigo-600/15 text-indigo-400 w-8 h-8 rounded-sm flex items-center justify-center mx-auto mb-2">
                      <TrendingUp size={16} />
                    </div>
                    <strong className="text-slate-100 block font-semibold mb-1">Benchmarking</strong>
                    <p className="text-[10px] text-slate-500 leading-normal">Evaluates baseline models against Truth</p>
                  </div>

                  <div className="bg-slate-900/50 p-3.5 rounded border border-slate-800 flex flex-col justify-between hover:border-indigo-500/55 transition-all cursor-pointer" onClick={() => setActiveModule('rlhf')}>
                    <div className="bg-indigo-600/15 text-indigo-400 w-8 h-8 rounded-sm flex items-center justify-center mx-auto mb-2">
                      <Zap size={16} />
                    </div>
                    <strong className="text-slate-100 block font-semibold mb-1">RLHF Analytics</strong>
                    <p className="text-[10px] text-slate-500 leading-normal">Extracts human override corrections</p>
                  </div>

                  <div className="bg-slate-900/50 p-3.5 rounded border border-slate-800 flex flex-col justify-between hover:border-indigo-500/55 transition-all">
                    <div className="bg-indigo-600/15 text-indigo-400 w-8 h-8 rounded-sm flex items-center justify-center mx-auto mb-2">
                      <Sparkles size={16} />
                    </div>
                    <strong className="text-slate-100 block font-semibold mb-1">Dataset Export</strong>
                    <p className="text-[10px] text-slate-500 leading-normal">Packs alignments for compilation</p>
                  </div>

                  <div className="bg-slate-900/50 p-3.5 rounded border border-slate-800 flex flex-col justify-between hover:border-indigo-500/55 transition-all">
                    <div className="bg-indigo-600/15 text-indigo-400 w-8 h-8 rounded-sm flex items-center justify-center mx-auto mb-2">
                       <Cpu size={16} />
                    </div>
                    <strong className="text-slate-100 block font-semibold mb-1">SLM distillation</strong>
                    <p className="text-[10px] text-slate-500 leading-normal">Trains distilled niche architectures</p>
                  </div>

                  <div className="bg-slate-900/50 p-3.5 rounded border border-slate-800 flex flex-col justify-between hover:border-indigo-500/55 transition-all cursor-pointer" onClick={() => setActiveModule('benchmarking')}>
                    <div className="bg-indigo-600/15 text-indigo-400 w-8 h-8 rounded-sm flex items-center justify-center mx-auto mb-2">
                      <Activity size={16} />
                    </div>
                    <strong className="text-slate-100 block font-semibold mb-1">Recheck registry</strong>
                    <p className="text-[10px] text-slate-500 leading-normal">Benchmarks fine-tuned model again</p>
                  </div>

                </div>

                <div className="bg-slate-900 p-4 rounded border border-slate-800 text-xs flex items-start space-x-3 text-slate-400 leading-relaxed font-sans">
                  <Info size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-slate-200 block mb-0.5">Continuous training acceleration:</strong> 
                    Whenever human operators perform overrides, those corrections are immediately pinned as potential candidates. Exporting dataset bundles into our 4-bit Unsloth pipelines automatically improves our bespoke SLM accuracy, lowering expensive GPT-4 API reliance.
                  </p>
                </div>
              </div>

              {/* Direct access button */}
              <div className="text-center pt-2">
                <button 
                  onClick={() => setActiveModule('benchmarking')}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-6 py-3 rounded transition-colors shadow-lg shadow-indigo-600/20 mx-auto flex items-center gap-1.5"
                >
                  Enter Benchmarking Module <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* BENCHMARKING & EVALS */}
          {activeModule === 'benchmarking' && (
            <BenchmarkingView 
              models={models}
              setModels={setModels}
              datasets={datasets}
              projects={projects}
              setProjects={setProjects}
              runs={runs}
              setRuns={setRuns}
            />
          )}

          {/* RLHF ANALYTICS */}
          {activeModule === 'rlhf' && (
            <RLHFView 
              corrections={corrections}
              setCorrections={setCorrections}
              preferences={preferences}
              setPreferences={setPreferences}
              failures={failures}
              setFailures={setFailures}
              feedbacks={feedbacks}
              setFeedbacks={setFeedbacks}
              models={models}
            />
          )}

          {/* INTEGRATIONS & DATASETS */}
          {activeModule === 'integrations' && (
            <IntegrationsView 
              providers={providers}
              setProviders={setProviders}
              datasets={datasets}
              setDatasets={setDatasets}
            />
          )}

        </main>

      </div>

      {/* Margins Footer */}
      <footer className="border-t border-slate-800 mt-12 bg-[#0F0F12] p-6 text-center text-slate-500 text-[10px] font-mono">
        <div>Acuris AI Platform (Phase 2 Ecosystem Architecture) &copy; 2026. Custom built for mcjohnpaul@gmail.com</div>
      </footer>

    </div>
  );
}

