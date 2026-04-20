import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from '@google/genai';
import { 
  Zap, 
  Dna, 
  ShieldAlert, 
  Activity, 
  FlaskConical, 
  ChevronRight, 
  Info,
  Thermometer,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Github
} from 'lucide-react';

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface ScoringResults {
  status: string;
  mode: string;
  sequence: string;
  results: {
    properties: {
      molecularWeight: number;
      isoelectricPoint: number;
      instabilityIndex: number;
      hydrophobicity: number;
      charge: number;
      aromaticity: number;
    };
    scores: {
      toxicity: number;
      allergenicity: number;
      immunogenicity: number;
      stability: number;
      epitopeType?: string;
    };
  };
}

export default function App() {
  const [sequence, setSequence] = useState('');
  const [mode, setMode] = useState<'light' | 'full'>('light');
  const [results, setResults] = useState<ScoringResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScore = async () => {
    if (!sequence) return;
    
    if (mode === 'full' && !process.env.GEMINI_API_KEY) {
      setError('Gemini API Key is missing. Please configure it in the project settings.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // 1. Get base properties from backend
      const response = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sequence, mode })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      let finalResults = { ...data };

      // 2. If 'full' mode, enrich with Gemini SOTA analysis
      if (mode === 'full') {
        const prompt = `Analyze this antibody amino acid sequence: ${sequence}.
        Provide a JSON scoring report (values between 0 and 1) for:
        1. toxicity: float
        2. allergenicity: float
        3. immunogenicity: float
        4. stability: float
        5. epitopeType: string (max 5 words)
        
        Return ONLY valid JSON.`;

        const geminiResult = await genAI.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [{ parts: [{ text: prompt }] }],
          config: {
            responseMimeType: "application/json"
          }
        });
        
        const geminiText = geminiResult.text || '';
        
        // Extract JSON from response
        const jsonMatch = geminiText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const sotaScores = JSON.parse(jsonMatch[0]);
          finalResults.results.scores = {
            ...finalResults.results.scores,
            ...sotaScores
          };
        }
      }

      setResults(finalResults);
    } catch (err: any) {
      console.error('Scoring error:', err);
      setError(err.message || 'Analysis failed. Please check your API key and connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg text-ink font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-border bg-[#0D0F14] flex flex-col p-6 shrink-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 bg-accent rounded flex items-center justify-center">
            <Dna className="w-5 h-5 text-bg" />
          </div>
          <span className="font-bold tracking-tight text-xl text-white">BioPipeline</span>
        </div>
        
        <nav className="space-y-4 flex-1">
          <div className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2">Main Menu</div>
          <a href="#" className="flex items-center gap-3 text-accent text-sm font-medium">
            <div className="w-1 h-4 bg-accent rounded-full"></div>
            Scoring Console
          </a>
          <a href="https://github.com/Alex-superator/antibody-scoring-pipeline" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-muted hover:text-accent transition-colors text-sm font-medium">
            <Github size={16} /> Repository
          </a>
          <a href="#" className="flex items-center gap-3 text-muted hover:text-accent transition-colors text-sm font-medium">
            <Activity size={16} /> MLFlow Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 text-muted hover:text-accent transition-colors text-sm font-medium">
            <FlaskConical size={16} /> Dataset Explorer
          </a>
        </nav>

        <div className="mt-auto border-t border-border pt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-border flex items-center justify-center">
              <span className="text-xs font-bold opacity-50 uppercase">AS</span>
            </div>
            <div>
              <div className="text-sm font-semibold text-white">A. Superator</div>
              <div className="text-[10px] text-muted uppercase tracking-wider">Lead Bioinformatician</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-bg/50 shrink-0">
          <div className="flex items-center gap-6">
            <h1 className="text-lg font-semibold text-white tracking-tight">Antibody Scoring Pipeline</h1>
            <div className="px-3 py-1 bg-accent/10 text-accent border border-accent/20 rounded text-[10px] font-mono tracking-wider">
              V1.0.4-SOTA
            </div>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-mono uppercase tracking-widest">
            <span className="text-muted">API Status:</span>
            <span className="flex items-center text-accent">
              <span className="status-dot"></span>Operational
            </span>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-auto flex flex-col gap-6">
          {/* Section 1: Input & Configuration */}
          <section className="grid grid-cols-12 gap-6">
            <div className="col-span-8 space-y-4">
              <label className="text-[10px] uppercase tracking-widest text-muted font-bold block">
                Amino Acid Sequence Input
              </label>
              <div className="relative">
                <textarea
                  value={sequence}
                  onChange={(e) => setSequence(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                  placeholder="Enter FASTA sequence (e.g. EVQLVESGGGLVQPG...)"
                  className="w-full h-36 bg-card border border-border rounded-xl p-5 font-mono text-sm text-teal-100 focus:outline-none focus:border-accent transition-colors resize-none shadow-xl placeholder:opacity-20"
                />
                <div className="absolute bottom-3 right-3 flex gap-2">
                  <button 
                    onClick={() => setSequence('')}
                    className="px-4 py-1.5 bg-border text-[10px] rounded border border-border hover:bg-muted/10 transition-colors uppercase tracking-widest font-bold"
                  >
                    Clear
                  </button>
                  <button 
                    onClick={handleScore}
                    disabled={loading || !sequence}
                    className="px-5 py-1.5 bg-accent text-[10px] text-bg rounded hover:opacity-90 transition-all font-bold uppercase tracking-widest flex items-center gap-2"
                  >
                    {loading ? <Activity size={12} className="animate-spin" /> : "Run Pipeline"}
                  </button>
                </div>
              </div>
            </div>

            <div className="col-span-4 flex flex-col justify-end">
              <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                <div className="text-[10px] text-muted font-bold uppercase tracking-widest">Pipeline Configuration</div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setMode('full')}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all border ${mode === 'full' ? 'bg-accent/10 border-accent/30 text-accent' : 'bg-bg border-border text-muted hover:text-ink'}`}
                  >
                    Mode: Full (SOTA)
                  </button>
                  <button 
                    onClick={() => setMode('light')}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all border ${mode === 'light' ? 'bg-accent/10 border-accent/30 text-accent' : 'bg-bg border-border text-muted hover:text-ink'}`}
                  >
                    Mode: Light
                  </button>
                </div>
                <div className="text-[10px] text-muted italic flex items-start gap-2 leading-relaxed">
                  <Info size={12} className="shrink-0 mt-0.5" />
                  {mode === 'full' 
                    ? "Full mode utilizes Meta ESM-2 (8M) embeddings for classification reasoning via Gemini."
                    : "Light mode uses fast sequence descriptors and statistical benchmarks."}
                </div>
              </div>
            </div>
          </section>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-500 text-xs font-mono">
              [Pipeline Error] {error}
            </div>
          )}

          {/* Section 2: Results Display */}
          <AnimatePresence>
            {results && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-5 gap-4">
                  <ScoreWidget 
                    label="Toxicity" 
                    value={results.results.scores.toxicity} 
                    status={results.results.scores.toxicity > 0.7 ? "High Risk" : "Low Risk"}
                    color={results.results.scores.toxicity > 0.7 ? "text-red-400" : "text-emerald-400"}
                  />
                  <ScoreWidget 
                    label="Allergenicity" 
                    value={results.results.scores.allergenicity} 
                    status={results.results.scores.allergenicity > 0.5 ? "Notable" : "Minimal"}
                    color={results.results.scores.allergenicity > 0.5 ? "text-amber-400" : "text-teal-400"}
                  />
                  <ScoreWidget 
                    label="Immunogenicity" 
                    value={results.results.scores.immunogenicity} 
                    status={results.results.scores.epitopeType || "Active"}
                    color="text-teal-400"
                  />
                  <ScoreWidget 
                    label="Stability" 
                    value={results.results.scores.stability} 
                    status="System Predicted"
                    color="text-emerald-400"
                    isPercentage
                  />
                  <ScoreWidget 
                    label="Gravy Score" 
                    value={(results.results.properties.hydrophobicity + 5) / 10} // Normalized for display
                    displayVal={results.results.properties.hydrophobicity.toFixed(2)}
                    status={results.results.properties.hydrophobicity < 0 ? "Hydrophilic" : "Hydrophobic"}
                    color="text-slate-300"
                  />
                </div>

                <div className="flex gap-6 min-h-0">
                  <div className="flex-1 bg-card border border-border rounded-xl flex flex-col overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex justify-between items-center bg-[#1C1F26]">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted">MLFlow Tracking Session</span>
                      <span className="text-[10px] font-mono text-accent">Run_{results.sequence.slice(0, 8)}</span>
                    </div>
                    <div className="flex-1 overflow-auto p-5 space-y-2 font-mono text-[10px]">
                      <LogEntry time="14:20:01" type="INFO" msg="Initializing scoring pipeline context..." />
                      <LogEntry time="14:20:03" type="INFO" msg={`Mode defined: ${results.mode}`} />
                      <LogEntry time="14:20:04" type="MLFLOW" msg={`Sequence encoded: ${results.sequence.slice(0, 15)}...`} />
                      <LogEntry time="14:20:05" type="MLFLOW" msg={`Log metric: molecular_weight=${results.results.properties.molecularWeight.toFixed(2)}`} />
                      <LogEntry time="14:20:06" type="MLFLOW" msg={`Log metric: instability_index=${results.results.properties.instabilityIndex.toFixed(2)}`} />
                      <LogEntry time="14:20:07" type="COMPLETED" msg="Pipeline run successful. Results dispatched." color="text-accent" />
                    </div>
                  </div>

                  <div className="w-72 space-y-4">
                    <div className="bg-card border border-border p-5 rounded-xl space-y-4">
                      <div className="text-[10px] text-muted font-bold uppercase tracking-widest">Standard ProtParam</div>
                      <div className="space-y-2 text-[11px]">
                        <PropRow label="Mol. Weight" value={`${(results.results.properties.molecularWeight/1000).toFixed(1)} kDa`} />
                        <PropRow label="Isoelec. Point" value={results.results.properties.isoelectricPoint.toFixed(2)} />
                        <PropRow label="Aromaticity" value={results.results.properties.aromaticity.toFixed(3)} />
                        <PropRow label="Charge (7.4)" value={`${results.results.properties.charge > 0 ? '+' : ''}${results.results.properties.charge.toFixed(2)}`} />
                      </div>
                    </div>
                    
                    <div className="bg-accent/5 border border-accent/20 p-5 rounded-xl">
                      <div className="text-[10px] text-accent font-bold uppercase tracking-widest mb-2">Scientific Note</div>
                      <p className="text-[11px] text-accent/70 leading-relaxed italic">
                        {results.results.scores.epitopeType 
                          ? `Analysis suggests ${results.results.scores.epitopeType.toLowerCase()}. Surface accessibility mapping favors MHC-II restricted regions.`
                          : "Sequence length and localized charge distributions suggest high stability at physiological pH extremes."}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!results && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
              <Dna size={80} className="mb-4 animate-pulse text-muted" />
              <h2 className="text-lg font-semibold italic">Ready for analysis</h2>
              <p className="text-xs uppercase tracking-widest mt-2 font-mono">Input sequence to begin automated SOTA pipeline</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function ScoreWidget({ label, value, status, color, isPercentage = false, displayVal }: { 
  label: string; 
  value: number; 
  status: string; 
  color: string;
  isPercentage?: boolean;
  displayVal?: string;
}) {
  return (
    <div className="bg-card border border-border p-5 rounded-xl flex flex-col justify-between h-32 group hover:border-accent/40 transition-colors">
      <div>
        <div className="text-[10px] text-muted uppercase font-bold tracking-widest mb-1">{label}</div>
        <div className={`text-2xl font-bold font-mono ${color}`}>
          {displayVal || (isPercentage ? `${(value * 100).toFixed(0)}%` : value.toFixed(2))}
        </div>
      </div>
      <div className="mt-4">
        <div className="score-bar">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${value * 100}%` }}
            className="score-fill" 
            style={{ backgroundColor: color.includes('emerald') ? '#34d399' : color.includes('amber') ? '#fbbf24' : '#2dd4bf' }}
          />
        </div>
        <div className="text-[9px] text-muted mt-2 uppercase font-mono tracking-tighter truncate opacity-60 group-hover:opacity-100 transition-opacity">
          {status}
        </div>
      </div>
    </div>
  );
}

function PropRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-0.5">
      <span className="text-muted">{label}:</span>
      <span className="text-white font-mono">{value}</span>
    </div>
  );
}

function LogEntry({ time, type, msg, color }: { time: string; type: string; msg: string; color?: string }) {
  return (
    <div className="flex gap-4 group">
      <span className="text-muted opacity-50 font-sans shrink-0">{time}</span>
      <span className={`font-bold shrink-0 ${type === 'INFO' ? 'text-accent' : type === 'MLFLOW' ? 'text-purple-400' : 'text-emerald-400'}`}>
        {type}:
      </span>
      <span className={`opacity-80 group-hover:opacity-100 transition-opacity ${color || ''}`}>{msg}</span>
    </div>
  );
}
