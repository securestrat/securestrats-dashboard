import { 
  Terminal, 
  BookOpen, 
  Network, 
  Clipboard, 
  Check, 
  Cpu, 
  Activity, 
  Search,
  ShieldCheck,
  Command,
  Home,
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight,
  Zap,
  Clock,
  GitMerge,
  Radio,
  Settings2,
  Layers,
  Database,
  RefreshCw
} from 'lucide-react';

import React, { useState, useEffect, useRef } from 'react';

// --- Shared Components ---

const CodeBlock = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = code;
      
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  if (!code) return null;

  return (
    <div className="relative group bg-black rounded-2xl p-5 font-mono text-sm text-[#30d158] border border-white/10 shadow-2xl">
      <div className="flex gap-2 mb-4 items-center">
        <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e]"></div>
        <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]"></div>
        <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]"></div>
      </div>
      
      <button
        onClick={handleCopy}
        className="absolute top-4 right-4 p-2 bg-[#1c1c1e] rounded-full text-white/50 hover:text-white hover:bg-[#2c2c2e] transition-colors"
        title="Copy to clipboard"
      >
        {copied ? <Check size={16} className="text-[#30d158]" /> : <Clipboard size={16} />}
      </button>
      <pre className="whitespace-pre-wrap overflow-x-auto pr-10">{code}</pre>
    </div>
  );
};

// --- Main Views ---

const DashboardView = ({ setActiveTab }) => {
  const [source, setSource] = useState(null);
  const [dest, setDest] = useState(null);
  const [patchMode, setPatchMode] = useState('uni-fwd');
  
  const inPorts = [1, 2, 3, 4];
  const outPorts = [5, 6, 7, 8];

  const handleReset = () => {
    setSource(null);
    setDest(null);
  };

  const generateConfig = () => {
    let code = `enable\nconfigure terminal\n`;
    if (patchMode === 'uni-fwd' || patchMode === 'bidir') {
      code += `interface Ethernet${dest}\n  description Patched_from_Et${source}\n  l1 source interface Ethernet${source}\nexit\n`;
    }
    if (patchMode === 'uni-rev' || patchMode === 'bidir') {
      code += `interface Ethernet${source}\n  description Patched_from_Et${dest}\n  l1 source interface Ethernet${dest}\nexit\n`;
    }
    return code.trim();
  };

  const ArrowIcon = patchMode === 'uni-rev' ? ArrowLeft : patchMode === 'bidir' ? ArrowLeftRight : ArrowRight;
  const gradientDirection = patchMode === 'uni-rev' ? 'bg-gradient-to-l' : 'bg-gradient-to-r';

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-gradient-to-br from-[#1c1c1e] to-black rounded-[2rem] border border-white/10 p-10 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#0a84ff]/10 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold tracking-wide mb-6">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            SYSTEM ONLINE • 7130LBR
          </div>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-6">
            Control the Crosspoint.
          </h1>
          <p className="text-lg text-white/60 mb-8 leading-relaxed">
            Welcome to the SecureStrats management portal. Provision ultra-low latency Layer 1 paths, configure FPGA applications, and deploy network policies interactively.
          </p>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => setActiveTab('builder')} className="bg-[#0a84ff] hover:bg-[#0a84ff]/90 text-white px-6 py-3 rounded-full font-medium transition-all shadow-[0_4px_14px_0_rgba(0,122,255,0.39)] flex items-center gap-2">
              <Command size={18} /> Open Command Engine
            </button>
            <button onClick={() => setActiveTab('sandbox')} className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-medium transition-all flex items-center gap-2">
              <Activity size={18} /> Diagnostics Sandbox
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#1c1c1e] rounded-[2rem] border border-white/5 p-8 shadow-xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white flex items-center gap-3">
              <Zap className="text-[#0a84ff]" /> Interactive L1 Patcher
            </h2>
            <p className="text-white/50 mt-1">Select a source and destination port to generate a Layer 1 cross-connect.</p>
          </div>
          {(source || dest) && (
            <button onClick={handleReset} className="text-xs font-medium text-white/40 hover:text-white transition-colors bg-white/5 px-3 py-1 rounded-full">
              Reset
            </button>
          )}
        </div>

        <div className="flex justify-center mb-6 relative z-20">
          <div className="bg-black/50 p-1 rounded-full border border-white/10 inline-flex shadow-lg backdrop-blur-md">
            <button 
              onClick={() => setPatchMode('uni-fwd')} 
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${patchMode === 'uni-fwd' ? 'bg-[#0a84ff] text-white shadow-md' : 'text-white/50 hover:text-white'}`}
            >
              Source to Dest
            </button>
            <button 
              onClick={() => setPatchMode('uni-rev')} 
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${patchMode === 'uni-rev' ? 'bg-[#0a84ff] text-white shadow-md' : 'text-white/50 hover:text-white'}`}
            >
              Dest to Source
            </button>
            <button 
              onClick={() => setPatchMode('bidir')} 
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${patchMode === 'bidir' ? 'bg-[#0a84ff] text-white shadow-md' : 'text-white/50 hover:text-white'}`}
            >
              Bidirectional
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8 bg-black/50 p-8 rounded-2xl border border-white/5 relative overflow-hidden">
          
          {source && dest && (
            <div className="absolute left-[20%] right-[20%] top-1/2 -translate-y-1/2 h-[2px] z-0 hidden md:block">
               <div className={`w-full h-full ${gradientDirection} from-transparent via-[#0a84ff] to-purple-500 opacity-50`}></div>
               <div className={`absolute top-0 left-0 w-full h-full ${patchMode === 'bidir' ? 'bg-white' : gradientDirection + ' from-transparent via-white to-transparent'} ${patchMode === 'bidir' ? 'opacity-20 animate-pulse' : 'animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite]'}`}></div>
            </div>
          )}

          <div className="w-full md:w-1/3 relative z-10">
            <h3 className="text-sm font-semibold text-white/40 uppercase tracking-widest mb-4 text-center">RX Source</h3>
            <div className="grid grid-cols-2 gap-3">
              {inPorts.map(port => (
                <button
                  key={`in-${port}`}
                  onClick={() => setSource(port)}
                  className={`py-4 rounded-xl border transition-all duration-300 flex flex-col items-center justify-center gap-1 ${
                    source === port 
                      ? 'bg-[#0a84ff]/20 border-[#0a84ff] shadow-[0_0_15px_rgba(10,132,255,0.3)]' 
                      : 'bg-[#2c2c2e] border-white/5 hover:border-white/20 text-white/70 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-xs opacity-50">Et{port}</span>
                  <span className={`font-medium ${source === port ? 'text-[#0a84ff]' : ''}`}>Port {port}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="hidden md:flex flex-col items-center justify-center w-1/3 relative z-10">
            <button 
              onClick={() => setPatchMode(prev => prev === 'uni-fwd' ? 'uni-rev' : prev === 'uni-rev' ? 'bidir' : 'uni-fwd')}
              className="bg-[#1c1c1e] border border-white/10 p-4 rounded-full shadow-2xl relative group cursor-pointer hover:scale-110 active:scale-95 transition-all duration-200 focus:outline-none"
              title="Click to cycle patch direction"
            >
               <div className={`absolute inset-0 rounded-full transition-colors duration-300 ${source && dest ? 'bg-[#0a84ff]/20 animate-ping' : 'group-hover:bg-white/5'}`}></div>
               <ArrowIcon className={`relative z-10 transition-all duration-500 ${source && dest ? 'text-[#0a84ff]' : 'text-white/40 group-hover:text-white'}`} size={32} />
            </button>
          </div>

          <div className="w-full md:w-1/3 relative z-10">
            <h3 className="text-sm font-semibold text-white/40 uppercase tracking-widest mb-4 text-center">TX Destination</h3>
            <div className="grid grid-cols-2 gap-3">
              {outPorts.map(port => (
                <button
                  key={`out-${port}`}
                  onClick={() => setDest(port)}
                  className={`py-4 rounded-xl border transition-all duration-300 flex flex-col items-center justify-center gap-1 ${
                    dest === port 
                      ? 'bg-purple-500/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]' 
                      : 'bg-[#2c2c2e] border-white/5 hover:border-white/20 text-white/70 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-xs opacity-50">Et{port}</span>
                  <span className={`font-medium ${dest === port ? 'text-purple-400' : ''}`}>Port {port}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-44 transition-all duration-500">
          {source && dest ? (
            <div className="animate-in slide-in-from-bottom-4 fade-in">
               <CodeBlock code={generateConfig()} />
            </div>
          ) : (
            <div className="h-full flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-black/20 text-white/30 text-sm font-medium">
               Select a source and destination to generate config.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TutorialsView = () => {
  const [activeProfileId, setActiveProfileId] = useState('metamux');
  
  const [muxProfile, setMuxProfile] = useState('4x12_w');
  const [watchCore, setWatchCore] = useState('1');
  const [watchDedupe, setWatchDedupe] = useState(true);
  const [watchTruncate, setWatchTruncate] = useState(false);
  const [lldpMode, setLldpMode] = useState('both');
  const [l1Bidir, setL1Bidir] = useState(false);
  
  // States for L3 Patching Profile
  const [asicFrontPort, setAsicFrontPort] = useState(1);
  const [asicSwitchPort, setAsicSwitchPort] = useState(1);
  const [l2Vlan, setL2Vlan] = useState(10);

  const profiles = [
    {
      id: 'metamux',
      title: "MetaMux Multiplexing",
      icon: <GitMerge size={20} />,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      desc: "Configure the FPGA application for ultra-low latency packet multiplexing with round-robin or strict priority in the Secure Environment.",
      generateCode: () => `enable\nconfigure terminal\napplication metamux\n  profile ${muxProfile}\n  no shutdown\nexit`,
      renderVisualizer: () => (
        <div className="flex items-center justify-center gap-6 py-6 opacity-80">
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-12 h-6 bg-[#2c2c2e] border border-white/10 rounded text-[10px] flex items-center justify-center font-mono text-white/50">RX {i}</div>
                <div className="w-8 h-[2px] bg-purple-500/50 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full bg-purple-400 animate-[translateX_1s_linear_infinite]" style={{animationDelay: `${i * 0.2}s`}}></div>
                </div>
              </div>
            ))}
          </div>
          <div className="w-16 h-16 bg-purple-500/20 border border-purple-500/50 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.3)] backdrop-blur">
            <Cpu size={28} className="text-purple-400 animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-12 h-[2px] bg-blue-500/50 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-blue-400 animate-[translateX_0.5s_linear_infinite]"></div>
            </div>
            <div className="w-12 h-8 bg-[#0a84ff]/20 border border-[#0a84ff]/50 rounded flex items-center justify-center text-[10px] font-mono text-[#0a84ff] shadow-[0_0_10px_rgba(10,132,255,0.2)]">TX Out</div>
          </div>
        </div>
      ),
      renderControls: () => (
        <div className="flex flex-col gap-3">
          <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Select Mux Profile</label>
          <div className="flex gap-2">
            {['4x12_w', '8x5_w', '1x48_w'].map(p => (
              <button 
                key={p} onClick={() => setMuxProfile(p)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${muxProfile === p ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'metawatch',
      title: "MetaWatch Timestamping",
      icon: <Clock size={20} />,
      color: "text-[#30d158]",
      bg: "bg-[#30d158]/10",
      desc: "Set up deep buffering and precise packet timestamping appending metadata to the end of secure packets.",
      generateCode: () => {
        let code = `enable\nconfigure terminal\napplication metawatch\n`;
        if (watchDedupe) code += `  output dedupe hash\n  output dedupe table time-window 4.2\n`;
        code += `  no shutdown\nexit\n!\n! Core ${watchCore} Egress Configuration\ninterface WatchOut1/${watchCore}\n`;
        if (watchTruncate) code += `  truncation 123 bytes\n`;
        if (watchDedupe) code += `  trailer extension sequence-number\n`;
        code += `exit`;
        return code;
      },
      renderVisualizer: () => (
        <div className="flex items-center justify-center gap-4 py-6 opacity-80">
          <div className="w-16 h-10 border border-white/20 bg-[#2c2c2e] rounded flex items-center justify-center text-xs text-white/50 animate-[pulse_2s_infinite]">RX Port</div>
          <ArrowRight className="text-white/20" />
          <div className="relative">
            <div className="absolute -top-3 -right-3 w-6 h-6 bg-[#30d158] text-black font-bold text-[10px] rounded-full flex items-center justify-center z-10 shadow-lg">C{watchCore}</div>
            <div className="w-16 h-16 bg-[#30d158]/20 border border-[#30d158]/50 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(48,209,88,0.2)]">
              <Clock size={28} className="text-[#30d158]" />
            </div>
          </div>
          <ArrowRight className="text-[#30d158]/50" />
          <div className="flex items-center">
            <div className="w-16 h-10 border border-[#30d158]/30 bg-[#2c2c2e] rounded-l flex items-center justify-center text-[10px] text-white/70 font-mono">WaO1/{watchCore}</div>
            <div className="w-10 h-10 bg-[#30d158]/80 text-black font-bold text-[10px] rounded-r flex flex-col items-center justify-center leading-tight">
               <span>+ TS</span>
               {watchTruncate && <span className="text-[8px] opacity-70 mt-0.5 font-bold">TRUNC</span>}
            </div>
          </div>
        </div>
      ),
      renderControls: () => (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Select MetaWatch Core</label>
            <div className="flex gap-2">
              {['1', '2', '3', '4'].map(c => (
                <button 
                  key={c} onClick={() => setWatchCore(c)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${watchCore === c ? 'bg-[#30d158] text-black shadow-lg shadow-[#30d158]/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
                >
                  Core {c}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-10 h-6 rounded-full transition-colors relative ${watchDedupe ? 'bg-[#30d158]' : 'bg-white/10'}`}>
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${watchDedupe ? 'translate-x-5' : 'translate-x-1'}`}></div>
              </div>
              <input type="checkbox" className="hidden" checked={watchDedupe} onChange={() => setWatchDedupe(!watchDedupe)} />
              <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">Enable Deduplication</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-10 h-6 rounded-full transition-colors relative ${watchTruncate ? 'bg-[#30d158]' : 'bg-white/10'}`}>
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${watchTruncate ? 'translate-x-5' : 'translate-x-1'}`}></div>
              </div>
              <input type="checkbox" className="hidden" checked={watchTruncate} onChange={() => setWatchTruncate(!watchTruncate)} />
              <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">Truncate Payload</span>
            </label>
          </div>
        </div>
      )
    },
    {
      id: 'lldp',
      title: "LLDP Secure Sourcing",
      icon: <Radio size={20} />,
      color: "text-[#0a84ff]",
      bg: "bg-[#0a84ff]/10",
      desc: "Allow internal SecureStrats interfaces to participate in LLDP through L1-only Ethernet ports.",
      generateCode: () => {
        let code = `enable\nconfigure terminal\nlldp run\ninterface Ethernet1\n`;
        if (lldpMode === 'tx' || lldpMode === 'both') code += `  lldp transmit\n`;
        if (lldpMode === 'rx' || lldpMode === 'both') code += `  lldp receive\n`;
        code += `exit`;
        return code;
      },
      renderVisualizer: () => (
        <div className="flex flex-col items-center justify-center gap-4 py-4 opacity-80 relative">
          <div className="w-24 h-16 bg-[#2c2c2e] border border-[#0a84ff]/30 rounded-lg flex flex-col items-center justify-center shadow-lg relative z-10">
            <span className="text-xs text-[#0a84ff] font-mono mb-1">Ethernet1</span>
            <Radio size={16} className="text-white/50" />
          </div>
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-center justify-center pointer-events-none">
             {(lldpMode === 'tx' || lldpMode === 'both') && (
               <div className="absolute w-32 h-32 border border-[#0a84ff]/40 rounded-full animate-ping" style={{animationDuration: '2s'}}></div>
             )}
             {(lldpMode === 'rx' || lldpMode === 'both') && (
               <div className="absolute w-48 h-48 border border-green-500/30 rounded-full animate-ping" style={{animationDuration: '2.5s', animationDelay: '0.5s'}}></div>
             )}
          </div>
          
          <div className="flex gap-16 mt-4 relative z-10">
            <div className={`text-[10px] uppercase font-bold tracking-widest ${lldpMode === 'tx' || lldpMode === 'both' ? 'text-[#0a84ff]' : 'text-white/20'}`}>TX Active</div>
            <div className={`text-[10px] uppercase font-bold tracking-widest ${lldpMode === 'rx' || lldpMode === 'both' ? 'text-green-500' : 'text-white/20'}`}>RX Active</div>
          </div>
        </div>
      ),
      renderControls: () => (
        <div className="flex flex-col gap-3">
          <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">LLDP Mode</label>
          <div className="flex gap-2 bg-black/50 p-1 rounded-full border border-white/5 w-fit">
            {[
              { id: 'tx', label: 'Transmit Only' }, 
              { id: 'rx', label: 'Receive Only' }, 
              { id: 'both', label: 'Tx & Rx' }
            ].map(m => (
              <button 
                key={m.id} onClick={() => setLldpMode(m.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${lldpMode === m.id ? 'bg-[#0a84ff] text-white' : 'text-white/50 hover:text-white'}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'l1source',
      title: "L1 Port Patching",
      icon: <Zap size={20} />,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
      desc: "Route ultra-low latency Layer 1 traffic directly between SecureStrats front panel interfaces via Crosspoint.",
      generateCode: () => {
        let code = `enable\nconfigure terminal\ninterface Ethernet2\n  description SecureStrats_Dest\n  l1 source interface Ethernet1\nexit\n`;
        if (l1Bidir) {
          code += `interface Ethernet1\n  description SecureStrats_Dest_Rev\n  l1 source interface Ethernet2\nexit`;
        }
        return code.trim();
      },
      renderVisualizer: () => (
        <div className="flex items-center justify-center gap-8 py-8 opacity-80">
          <div className="w-16 h-16 bg-[#2c2c2e] border border-white/10 rounded-xl flex items-center justify-center shadow-lg relative">
             <span className="absolute -top-6 text-xs text-white/40 font-mono">Et1</span>
             <div className={`w-3 h-3 rounded-full ${l1Bidir ? 'bg-yellow-400 animate-pulse' : 'bg-blue-500'}`}></div>
          </div>
          
          <div className="flex flex-col gap-2">
            <div className="w-24 h-[2px] bg-gradient-to-r from-blue-500 to-yellow-400 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-full bg-white/50 animate-[translateX_1s_linear_infinite]"></div>
            </div>
            {l1Bidir && (
              <div className="w-24 h-[2px] bg-gradient-to-l from-blue-500 to-yellow-400 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-full h-full bg-white/50 animate-[translateX_1s_linear_infinite_reverse]"></div>
              </div>
            )}
          </div>

          <div className="w-16 h-16 bg-[#2c2c2e] border border-white/10 rounded-xl flex items-center justify-center shadow-lg relative">
             <span className="absolute -top-6 text-xs text-white/40 font-mono">Et2</span>
             <div className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse shadow-[0_0_10px_rgba(250,204,21,0.5)]"></div>
          </div>
        </div>
      ),
      renderControls: () => (
        <div className="flex items-center gap-4">
           <button 
             onClick={() => setL1Bidir(!l1Bidir)}
             className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${l1Bidir ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'}`}
           >
             <ArrowLeftRight size={16} />
             {l1Bidir ? 'Bidirectional Active' : 'Unidirectional'}
           </button>
           <span className="text-xs text-white/40">Toggle to mirror pathing on both ports.</span>
        </div>
      )
    },
    {
      id: 'asicpatch',
      title: "L3 Switch Integration",
      icon: <Layers size={20} />,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      desc: "Patch front-panel physical interfaces into the internal Switch ASIC for Layer 2/3 processing and routing.",
      generateCode: () => {
        return `enable\nconfigure terminal\n!\n! Patch front panel port to internal Switch ASIC\ninterface Ethernet${asicFrontPort}\n  description To_Switch1/${asicSwitchPort}\n  l1 source interface Switch1/${asicSwitchPort}\nexit\n!\n! Configure Switch ASIC internal interface\ninterface Switch1/${asicSwitchPort}\n  description From_FrontPanel_Et${asicFrontPort}\n  l1 source interface Ethernet${asicFrontPort}\n  switchport mode access\n  switchport access vlan ${l2Vlan}\n  no shutdown\nexit`;
      },
      renderVisualizer: () => (
        <div className="flex items-center justify-center gap-6 py-6 opacity-80">
          <div className="w-16 h-16 bg-[#2c2c2e] border border-white/10 rounded-xl flex items-center justify-center shadow-lg relative">
             <span className="absolute -top-6 text-xs text-white/40 font-mono">Et{asicFrontPort}</span>
             <div className="w-3 h-3 rounded-full bg-orange-400 animate-pulse shadow-[0_0_10px_rgba(251,146,60,0.5)]"></div>
          </div>
          
          <div className="flex flex-col gap-2">
            <div className="w-24 h-[2px] bg-gradient-to-r from-orange-400 to-green-500 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-full bg-white/50 animate-[translateX_1s_linear_infinite]"></div>
            </div>
            <div className="w-24 h-[2px] bg-gradient-to-l from-orange-400 to-green-500 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-full h-full bg-white/50 animate-[translateX_1s_linear_infinite_reverse]"></div>
            </div>
          </div>

          <div className="w-24 h-24 bg-green-500/10 border border-green-500/30 rounded-2xl flex flex-col items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.2)] relative">
             <span className="absolute -top-6 text-xs text-white/40 font-mono">Sw1/{asicSwitchPort}</span>
             <Database size={24} className="text-green-500 mb-1" />
             <span className="text-[10px] text-green-400 font-bold bg-green-500/20 px-2 py-0.5 rounded border border-green-500/30 mt-1">VLAN {l2Vlan}</span>
          </div>
        </div>
      ),
      renderControls: () => (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Front Panel Port</label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map(p => (
                  <button 
                    key={`fp-${p}`} onClick={() => setAsicFrontPort(p)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${asicFrontPort === p ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
                  >
                    Et{p}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">ASIC Interface</label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map(p => (
                  <button 
                    key={`sw-${p}`} onClick={() => setAsicSwitchPort(p)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${asicSwitchPort === p ? 'bg-green-500 text-black shadow-lg shadow-green-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
                  >
                    Sw1/{p}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-white/5 pt-4">
            <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Access VLAN</label>
            <div className="flex flex-wrap gap-2">
              {[10, 20, 99].map(v => (
                <button 
                  key={`vlan-${v}`} onClick={() => setL2Vlan(v)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all border border-white/5 ${l2Vlan === v ? 'bg-white text-black' : 'bg-[#1c1c1e] text-white/50 hover:bg-[#2c2c2e] hover:text-white'}`}
                >
                  VLAN {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      )
    }
  ];

  const activeProfile = profiles.find(p => p.id === activeProfileId);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="mb-6">
        <h2 className="text-3xl font-semibold tracking-tight text-white mb-2">Interactive Profiles</h2>
        <p className="text-white/60 text-lg">Select and configure a deployment profile to generate architecture-specific implementations.</p>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-1/3 flex flex-col gap-3">
          {profiles.map(profile => (
            <button
              key={profile.id}
              onClick={() => setActiveProfileId(profile.id)}
              className={`flex items-start gap-4 p-5 rounded-2xl border transition-all duration-300 text-left ${
                activeProfileId === profile.id 
                  ? `bg-[#1c1c1e] border-white/20 shadow-xl scale-[1.02]` 
                  : `bg-black border-white/5 hover:bg-[#1c1c1e]/50 hover:border-white/10 opacity-60 hover:opacity-100`
              }`}
            >
              <div className={`p-3 rounded-xl ${profile.bg} ${profile.color} shrink-0`}>
                {profile.icon}
              </div>
              <div>
                <h3 className={`font-medium tracking-tight mb-1 ${activeProfileId === profile.id ? 'text-white' : 'text-white/80'}`}>
                  {profile.title}
                </h3>
                <p className="text-xs text-white/40 line-clamp-2 leading-relaxed">
                  {profile.desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="w-full lg:w-2/3">
          <div key={activeProfile.id} className="bg-[#1c1c1e] rounded-[2rem] border border-white/5 p-8 shadow-2xl flex flex-col h-full animate-in slide-in-from-right-4 fade-in duration-500">
            
            <div className="flex items-center gap-4 mb-6">
               <div className={`p-4 rounded-2xl ${activeProfile.bg} ${activeProfile.color}`}>
                  {activeProfile.icon}
               </div>
               <div>
                 <h2 className="text-2xl font-semibold text-white tracking-tight">{activeProfile.title}</h2>
                 <p className="text-sm text-white/50 mt-1">Configure parameters to update generation.</p>
               </div>
            </div>

            <div className="bg-black/40 rounded-2xl border border-white/5 p-6 mb-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                 <Settings2 size={120} />
               </div>
               
               <div className="relative z-10">
                 {activeProfile.renderControls()}
               </div>
               
               <div className="mt-8 border-t border-white/5 pt-6 relative z-10">
                 <h3 className="text-[10px] uppercase tracking-widest text-white/30 font-bold mb-2 text-center">Architecture Visualization</h3>
                 {activeProfile.renderVisualizer()}
               </div>
            </div>

            <div className="flex-grow flex flex-col">
              <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
                <Terminal size={16} className="text-white/40" />
                Generated Configuration
              </h3>
              <div className="flex-grow">
                <CodeBlock code={activeProfile.generateCode()} />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

const DesignsView = () => {
  const [activeLayerId, setActiveLayerId] = useState('l1');
  
  const [l1Mode, setL1Mode] = useState('unicast');
  const [l1Animating, setL1Animating] = useState(true);
  const [l2Traffic, setL2Traffic] = useState('unknown');
  const [l3Path, setL3Path] = useState('hardware');

  // States for tcpdump Profile
  const [tcpdumpActive, setTcpdumpActive] = useState(true);
  const [captureSource, setCaptureSource] = useState(1);
  const [captureEgress, setCaptureEgress] = useState(4);

  const topologies = [
    {
      id: 'l1',
      title: "Layer 1: Crosspoint",
      icon: <Activity size={20} />,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      desc: "Ultra-low latency physical layer patching. ~4ns latency. No MAC learning or routing occurs.",
      details: "Traffic is replicated and patched purely at the physical layer via the internal crosspoint. Ideal for secure market data replication.",
      generateCode: () => {
        if (l1Mode === 'unicast') {
          return `! 1:1 Unicast Patching\nenable\nconfigure terminal\ninterface Ethernet2\n  description TX_Dest_1\n  l1 source interface Ethernet1\nexit`;
        } else {
          return `! 1:N Multicast Mirroring\nenable\nconfigure terminal\ninterface Ethernet2\n  description TX_Dest_1\n  l1 source interface Ethernet1\nexit\ninterface Ethernet3\n  description TX_Dest_2\n  l1 source interface Ethernet1\nexit\ninterface Ethernet4\n  description TX_Dest_3\n  l1 source interface Ethernet1\nexit`;
        }
      },
      renderControls: () => (
        <div className="flex flex-col gap-4">
          <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Replication Mode</label>
          <div className="flex gap-2">
            <button onClick={() => setL1Mode('unicast')} className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${l1Mode === 'unicast' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}>1:1 Patch (Unicast)</button>
            <button onClick={() => setL1Mode('multicast')} className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${l1Mode === 'multicast' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}>1:N Mirror (Multicast)</button>
          </div>
          <div className="mt-2 border-t border-white/5 pt-4">
            <label className="flex items-center gap-3 cursor-pointer group w-fit">
              <div className={`w-10 h-6 rounded-full transition-colors relative ${l1Animating ? 'bg-purple-500' : 'bg-white/10'}`}>
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${l1Animating ? 'translate-x-5' : 'translate-x-1'}`}></div>
              </div>
              <input type="checkbox" className="hidden" checked={l1Animating} onChange={() => setL1Animating(!l1Animating)} />
              <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">Simulate Traffic Flow</span>
            </label>
          </div>
        </div>
      ),
      renderVisualizer: () => (
        <div className="flex items-center justify-center w-full max-w-2xl mx-auto py-8">
           <div className="flex flex-col items-center">
             <div className="w-16 h-16 bg-[#2c2c2e] border border-white/10 rounded-xl flex items-center justify-center shadow-lg relative z-10">
                <span className="text-xs text-white/40 font-mono">RX</span>
             </div>
           </div>

           <div className="h-[2px] w-16 bg-purple-500/20 relative mx-2">
             {l1Animating && <div className="absolute top-0 left-0 w-full h-full bg-purple-500 animate-[translateX_1s_linear_infinite]"></div>}
           </div>

           <div className="w-32 h-32 bg-purple-900/20 border border-purple-500/40 rounded-2xl flex flex-col items-center justify-center backdrop-blur-md relative z-10 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
             <Layers size={28} className="text-purple-400 mb-2" />
             <span className="text-sm font-medium text-purple-200">Crosspoint</span>
             <span className="text-[10px] text-purple-400">~4ns Latency</span>
           </div>

           <div className="h-24 w-16 relative flex flex-col justify-between mx-2">
             <div className="h-[2px] w-full bg-purple-500/20 relative mt-2">
               {l1Animating && <div className="absolute top-0 left-0 w-full h-full bg-purple-500 animate-[translateX_1s_linear_infinite]"></div>}
             </div>
             {l1Mode === 'multicast' && (
               <>
                 <div className="h-[2px] w-full bg-purple-500/20 relative">
                   {l1Animating && <div className="absolute top-0 left-0 w-full h-full bg-purple-500 animate-[translateX_1s_linear_infinite]" style={{animationDelay: '0.2s'}}></div>}
                 </div>
                 <div className="h-[2px] w-full bg-purple-500/20 relative mb-2">
                   {l1Animating && <div className="absolute top-0 left-0 w-full h-full bg-purple-500 animate-[translateX_1s_linear_infinite]" style={{animationDelay: '0.4s'}}></div>}
                 </div>
               </>
             )}
           </div>

           <div className="flex flex-col justify-between h-24">
              <div className="w-16 h-6 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10 mt-1">
                <span className="text-[10px] text-white/40 font-mono">TX 1</span>
              </div>
              {l1Mode === 'multicast' && (
                <>
                  <div className="w-16 h-6 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10">
                    <span className="text-[10px] text-white/40 font-mono">TX 2</span>
                  </div>
                  <div className="w-16 h-6 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10 mb-1">
                    <span className="text-[10px] text-white/40 font-mono">TX 3</span>
                  </div>
                </>
              )}
           </div>
        </div>
      )
    },
    {
      id: 'l2',
      title: "Layer 2: ASIC Forwarding",
      icon: <Network size={20} />,
      color: "text-[#0a84ff]",
      bg: "bg-[#0a84ff]/10",
      desc: "Standard MAC learning, VLAN tagging, and L2 forwarding via the Switch ASIC.",
      details: "Traffic passes from the front panel through the crosspoint into the internal Switch ASIC. The ASIC performs MAC learning and limits broadcast domains.",
      generateCode: () => {
        if (l2Traffic === 'known') {
          return `! Verify learned MAC addresses in the hardware table\nshow mac address-table\n\n! Optional: Add a static MAC entry\nenable\nconfigure terminal\nmac address-table static 0011.2233.4455 vlan 10 interface Ethernet2\nexit`;
        } else {
          return `! Unknown unicast traffic will be flooded to all ports in the VLAN.\n! Adjust MAC aging to force earlier flooding, or clear the table:\nenable\nconfigure terminal\nmac address-table aging-time 300\nexit\nclear mac address-table dynamic`;
        }
      },
      renderControls: () => (
        <div className="flex flex-col gap-4">
          <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Simulate MAC State</label>
          <div className="flex gap-2">
            <button onClick={() => setL2Traffic('unknown')} className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 ${l2Traffic === 'unknown' ? 'bg-[#0a84ff] text-white shadow-lg shadow-[#0a84ff]/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}>
              <RefreshCw size={14} /> Unknown Dest (Flood)
            </button>
            <button onClick={() => setL2Traffic('known')} className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 ${l2Traffic === 'known' ? 'bg-[#0a84ff] text-white shadow-lg shadow-[#0a84ff]/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}>
              <Check size={14} /> Known Dest (Forward)
            </button>
          </div>
        </div>
      ),
      renderVisualizer: () => (
        <div className="flex items-center justify-center w-full max-w-2xl mx-auto py-8">
           <div className="w-16 h-16 bg-[#2c2c2e] border border-white/10 rounded-xl flex items-center justify-center shadow-lg relative z-10">
              <span className="text-xs text-white/40 font-mono">Host A</span>
           </div>

           <div className="h-[2px] w-12 bg-[#0a84ff]/30 relative mx-2">
             <div className="absolute top-0 left-0 w-full h-full bg-[#0a84ff] animate-[translateX_1.5s_linear_infinite]"></div>
           </div>

           <div className="w-40 h-32 bg-[#0a84ff]/10 border border-[#0a84ff]/30 rounded-2xl flex flex-col items-center justify-center backdrop-blur-md relative z-10 shadow-[0_0_30px_rgba(10,132,255,0.1)]">
             <Database size={24} className="text-[#0a84ff] mb-2" />
             <span className="text-sm font-medium text-[#0a84ff] mb-1">MAC Table</span>
             {l2Traffic === 'unknown' ? (
               <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded border border-red-500/20">Miss → Flood</span>
             ) : (
               <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded border border-green-500/20">Hit → Forward</span>
             )}
           </div>

           <div className="h-24 w-12 relative flex flex-col justify-between mx-2">
             <div className="h-[2px] w-full bg-[#0a84ff]/10 relative mt-2">
               {(l2Traffic === 'unknown' || l2Traffic === 'known') && <div className={`absolute top-0 left-0 w-full h-full ${l2Traffic === 'known' ? 'bg-[#0a84ff]' : 'bg-red-400'} animate-[translateX_1.5s_linear_infinite]`} style={{animationDelay: '0.75s'}}></div>}
             </div>
             <div className="h-[2px] w-full bg-[#0a84ff]/10 relative">
               {l2Traffic === 'unknown' && <div className="absolute top-0 left-0 w-full h-full bg-red-400 animate-[translateX_1.5s_linear_infinite]" style={{animationDelay: '0.85s'}}></div>}
             </div>
             <div className="h-[2px] w-full bg-[#0a84ff]/10 relative mb-2">
               {l2Traffic === 'unknown' && <div className="absolute top-0 left-0 w-full h-full bg-red-400 animate-[translateX_1.5s_linear_infinite]" style={{animationDelay: '0.95s'}}></div>}
             </div>
           </div>

           <div className="flex flex-col justify-between h-24">
              <div className="w-16 h-6 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10 mt-1">
                <span className={`text-[10px] font-mono ${l2Traffic === 'known' ? 'text-[#0a84ff]' : 'text-white/40'}`}>Host B</span>
              </div>
              <div className="w-16 h-6 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10">
                <span className="text-[10px] text-white/40 font-mono">Host C</span>
              </div>
              <div className="w-16 h-6 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10 mb-1">
                <span className="text-[10px] text-white/40 font-mono">Host D</span>
              </div>
           </div>
        </div>
      )
    },
    {
      id: 'l3',
      title: "Layer 3: Routing & CPU",
      icon: <Cpu size={20} />,
      color: "text-green-500",
      bg: "bg-green-500/10",
      desc: "L3 routing via ASIC FIB or punted to the CPU for Control Plane policing (CoPP).",
      details: "Traffic requiring routing (OSPF, BGP) or control plane interaction (Management) is escalated to the ASIC's routing engine or CPU.",
      generateCode: () => {
        if (l3Path === 'hardware') {
          return `! Standard Data Plane Routing (Hardware FIB)\nenable\nconfigure terminal\nip routing\nrouter ospf 1\n  network 10.0.0.0/8 area 0.0.0.0\nexit`;
        } else {
          return `! Control Plane Policing (Software / CPU Protection)\nenable\nconfigure terminal\npolicy-map type copp system-policy\n  class copp-system-all\n    police rate 1000 pps burst 10000 packets\nexit`;
        }
      },
      renderControls: () => (
        <div className="flex flex-col gap-4">
          <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Routing Plane</label>
          <div className="flex gap-2">
            <button onClick={() => setL3Path('hardware')} className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${l3Path === 'hardware' ? 'bg-green-500 text-black shadow-lg shadow-green-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}>Hardware (FIB/Data Plane)</button>
            <button onClick={() => setL3Path('software')} className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${l3Path === 'software' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}>Software (CPU/Control Plane)</button>
          </div>
        </div>
      ),
      renderVisualizer: () => (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto py-4 relative">
           
           <div className={`w-32 h-16 border rounded-xl flex flex-col items-center justify-center shadow-lg transition-all duration-300 relative z-10 mb-8 ${l3Path === 'software' ? 'bg-orange-500/20 border-orange-500 text-orange-400' : 'bg-[#1c1c1e] border-white/5 text-white/30'}`}>
             <Cpu size={20} className="mb-1" />
             <span className="text-xs font-bold">System CPU</span>
           </div>

           <div className="absolute top-[4.5rem] bottom-1/2 w-[2px] bg-white/5 z-0">
             {l3Path === 'software' && <div className="absolute bottom-0 left-0 w-full h-full bg-orange-500 animate-[translateYRev_1.5s_linear_infinite]"></div>}
           </div>

           <div className="flex items-center justify-center w-full">
             <div className="w-16 h-12 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10">
                <span className="text-xs text-white/40 font-mono">Ingress</span>
             </div>

             <div className="h-[2px] w-12 bg-green-500/20 relative mx-2">
               <div className="absolute top-0 left-0 w-full h-full bg-green-500 animate-[translateX_1.5s_linear_infinite]"></div>
             </div>

             <div className="w-40 h-28 bg-green-500/10 border border-green-500/30 rounded-2xl flex flex-col items-center justify-center backdrop-blur-md relative z-10 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
               <Settings2 size={24} className="text-green-500 mb-2" />
               <span className="text-sm font-medium text-green-400 mb-1">ASIC Route Engine</span>
               {l3Path === 'hardware' ? (
                 <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded border border-green-500/20">FIB Lookup (Fast)</span>
               ) : (
                 <span className="text-[10px] bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded border border-orange-500/20">Punt to CPU (Slow)</span>
               )}
             </div>

             <div className="h-[2px] w-12 bg-green-500/20 relative mx-2">
               {l3Path === 'hardware' && <div className="absolute top-0 left-0 w-full h-full bg-green-500 animate-[translateX_1.5s_linear_infinite]" style={{animationDelay: '0.75s'}}></div>}
             </div>

             <div className="w-16 h-12 bg-[#2c2c2e] border border-white/10 rounded flex items-center justify-center shadow-lg relative z-10">
                <span className="text-xs text-white/40 font-mono">Egress</span>
             </div>
           </div>
        </div>
      )
    },
    {
      id: 'tcpdump',
      title: "Packet Capture (tcpdump)",
      icon: <Search size={20} />,
      color: "text-pink-400",
      bg: "bg-pink-500/10",
      desc: "Span any port to the CPU for native tcpdump, and map the Management port (ma1) back to a physical front panel port.",
      details: "Traffic is mirrored to the CPU for packet inspection using native tcpdump. The management interface (ma1) is then mapped back to a front panel port at Layer 1 to easily export the capture stream to an external appliance.",
      generateCode: () => {
        return `! 1. Mirror traffic to CPU for tcpdump\nenable\nconfigure terminal\nmonitor session 1 source Ethernet${captureSource}\nmonitor session 1 destination Cpu\nexit\n!\n! 2. Map Management1 (ma1) to Front Panel Output\nconfigure terminal\ninterface Ethernet${captureEgress}\n  description Packet_Capture_Output\n  l1 source interface Management1\nexit\n!\n! 3. Execute tcpdump via Bash\nbash tcpdump -i mirror0 -n -v`;
      },
      renderControls: () => (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Span Source Port</label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map(p => (
                  <button
                    key={`cap-src-${p}`} onClick={() => setCaptureSource(p)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${captureSource === p ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
                  >
                    Et{p}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-widest">Output Front Port</label>
              <div className="flex flex-wrap gap-2">
                {[4, 5, 6].map(p => (
                  <button
                    key={`cap-egr-${p}`} onClick={() => setCaptureEgress(p)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${captureEgress === p ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
                  >
                    Et{p}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 border-t border-white/5 pt-4">
             <button
               onClick={() => setTcpdumpActive(!tcpdumpActive)}
               className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${tcpdumpActive ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20' : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'}`}
             >
               {tcpdumpActive ? <Check size={16} /> : <Terminal size={16} />}
               {tcpdumpActive ? 'tcpdump Running' : 'Start tcpdump'}
             </button>
             <span className="text-xs text-white/40">Toggle to simulate the packet capture process.</span>
          </div>
        </div>
      ),
      renderVisualizer: () => (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto py-4 relative">

           <div className={`w-40 h-20 border rounded-xl flex flex-col items-center justify-center shadow-[0_0_30px_rgba(236,72,153,0.15)] transition-all duration-300 relative z-10 mb-12 ${tcpdumpActive ? 'bg-pink-500/10 border-pink-500/50 text-pink-400' : 'bg-[#1c1c1e] border-white/5 text-white/30'}`}>
             <Search size={24} className={`mb-2 ${tcpdumpActive ? 'animate-pulse text-pink-400' : 'text-white/30'}`} />
             <span className="text-xs font-bold tracking-wide">CPU (tcpdump)</span>
             {tcpdumpActive && <span className="absolute -top-2 -right-2 flex h-4 w-4"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span><span className="relative inline-flex rounded-full h-4 w-4 bg-pink-500"></span></span>}
           </div>

           <div className="flex items-center justify-center w-full relative">

             {/* SPAN line up to CPU */}
             <div className="absolute left-[32%] bottom-full h-16 w-[2px] bg-pink-500/10 z-0">
               {tcpdumpActive && <div className="absolute bottom-0 left-0 w-full h-full bg-pink-500 animate-[translateYRev_1s_linear_infinite]"></div>}
             </div>

             {/* CPU down to Ma1 line */}
             <div className="absolute left-[60%] bottom-full h-16 w-[2px] bg-blue-500/10 z-0">
               {tcpdumpActive && <div className="absolute top-0 left-0 w-full h-full bg-blue-500 animate-[translateYRev_1s_linear_infinite] rotate-180"></div>}
             </div>

             <div className="w-20 h-16 bg-[#2c2c2e] border border-white/10 rounded-xl flex flex-col items-center justify-center shadow-lg relative z-10 mr-12">
                <span className="text-[10px] text-white/40 uppercase mb-1">Ingress</span>
                <span className="text-sm text-white font-mono">Et{captureSource}</span>
             </div>

             <div className="w-24 h-16 bg-blue-500/10 border border-blue-500/30 rounded-xl flex flex-col items-center justify-center shadow-lg relative z-10 mx-6">
                <span className="text-xs font-bold text-blue-400 mb-1">Ma1</span>
                <span className="text-[10px] text-blue-400/50 uppercase">Management</span>
             </div>

             {/* Line from Ma1 to Egress */}
             <div className="h-[2px] w-12 bg-blue-500/30 relative mx-2">
               {tcpdumpActive && <div className="absolute top-0 left-0 w-full h-full bg-blue-500 animate-[translateX_1s_linear_infinite]"></div>}
             </div>

             <div className="w-20 h-16 bg-[#2c2c2e] border border-blue-500/50 rounded-xl flex flex-col items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.2)] relative z-10 ml-2">
                <span className="text-[10px] text-white/40 uppercase mb-1">Egress Out</span>
                <span className="text-sm text-blue-400 font-mono">Et{captureEgress}</span>
             </div>
           </div>

           <div className="mt-8 text-[10px] text-white/30 text-center max-w-sm">
              <span className="text-pink-400 font-bold">SPAN Flow:</span> Traffic is mirrored from Et{captureSource} to the CPU, dumped via tcpdump to Ma1, and patched directly out of Et{captureEgress}.
           </div>
        </div>
      )
    }
  ];

  const activeLayer = topologies.find(t => t.id === activeLayerId);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="mb-6">
        <h2 className="text-3xl font-semibold tracking-tight text-white mb-2">Architecture Topologies</h2>
        <p className="text-white/60 text-lg">Interactive visualizations of SecureStrats Layer 1, 2, and 3 data paths.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-1/3 flex flex-col gap-3">
          {topologies.map(topology => (
            <button
              key={topology.id}
              onClick={() => setActiveLayerId(topology.id)}
              className={`flex items-start gap-4 p-5 rounded-2xl border transition-all duration-300 text-left ${
                activeLayerId === topology.id 
                  ? `bg-[#1c1c1e] border-white/20 shadow-xl scale-[1.02]` 
                  : `bg-black border-white/5 hover:bg-[#1c1c1e]/50 hover:border-white/10 opacity-60 hover:opacity-100`
              }`}
            >
              <div className={`p-3 rounded-xl ${topology.bg} ${topology.color} shrink-0`}>
                {topology.icon}
              </div>
              <div>
                <h3 className={`font-medium tracking-tight mb-1 ${activeLayerId === topology.id ? 'text-white' : 'text-white/80'}`}>
                  {topology.title}
                </h3>
                <p className="text-xs text-white/40 line-clamp-2 leading-relaxed">
                  {topology.desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="w-full lg:w-2/3">
          <div key={activeLayer.id} className="bg-[#1c1c1e] rounded-[2rem] border border-white/5 p-8 shadow-2xl flex flex-col h-full animate-in slide-in-from-right-4 fade-in duration-500">
            
            <div className="flex items-center gap-4 mb-6">
               <div className={`p-4 rounded-2xl ${activeLayer.bg} ${activeLayer.color}`}>
                  {activeLayer.icon}
               </div>
               <div>
                 <h2 className="text-2xl font-semibold text-white tracking-tight">{activeLayer.title}</h2>
                 <p className="text-sm text-white/50 mt-1 max-w-xl">{activeLayer.details}</p>
               </div>
            </div>

            <div className="bg-black/40 rounded-2xl border border-white/5 p-6 relative overflow-hidden flex-grow flex flex-col">
               <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                 <Network size={150} />
               </div>
               
               <div className="relative z-10 mb-8">
                 {activeLayer.renderControls()}
               </div>
               
               <div className="mt-auto border-t border-white/5 pt-6 relative z-10 flex-grow flex flex-col justify-center">
                 <h3 className="text-[10px] uppercase tracking-widest text-white/30 font-bold mb-4 text-center">Live Flow Simulation</h3>
                 {activeLayer.renderVisualizer()}
               </div>
            </div>

            <div className="flex-grow flex flex-col mt-2">
              <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
                <Terminal size={16} className="text-white/40" />
                Related Commands
              </h3>
              <div className="flex-grow">
                <CodeBlock code={activeLayer.generateCode()} />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

const CommandBuilderView = () => {
  const [query, setQuery] = useState('');
  const [output, setOutput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleQuery = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsProcessing(true);
    
    timerRef.current = setTimeout(() => {
      const lowerQuery = query.toLowerCase();
      let generatedCode = '';

      if (lowerQuery.includes('metamux') && lowerQuery.includes('profile')) {
        generatedCode = `! Configuring SecureStrats MetaMux with designated profile\nenable\nconfigure terminal\napplication metamux\n  profile 4x12_w\n  no shutdown\nexit\nwrite memory`;
      } 
      else if (lowerQuery.includes('metawatch') || lowerQuery.includes('timestamp')) {
        generatedCode = `! Initializing SecureStrats Timestamping Engine\nenable\nconfigure terminal\napplication metawatch\n  output dedupe table time-window 4.2\n  output dedupe action truncate 123\n  no shutdown\nexit`;
      }
      else if (lowerQuery.includes('layer 1') || lowerQuery.includes('l1') || lowerQuery.includes('patch')) {
        generatedCode = `! Establishing Secure L1 Physical Patch\nenable\nconfigure terminal\ninterface Ethernet1\n  description SecureStrats-L1-Patch\n  l1 source interface Ethernet2\nexit`;
      }
      else if (lowerQuery.includes('lldp') && lowerQuery.includes('layer 1')) {
        generatedCode = `! Authorizing LLDP over Secure L1 Ports\nenable\nconfigure terminal\nlldp run\ninterface Ethernet1\n  lldp transmit\n  lldp receive\nexit`;
      }
      else if (lowerQuery.includes('copp') || lowerQuery.includes('policy')) {
        generatedCode = `! Enforcing Control Plane Policy (CoPP)\nenable\nconfigure terminal\nclass-map type pbr CMAP1\n  match ip any any\nexit\npolicy-map type copp copp-system-policy\n  class copp-system-lldp\n    police rate 1000 pps burst 10000 packets\nexit`;
      }
      else {
        generatedCode = `! Command intent could not be verified in the SecureStrats index.\n! Suggested keywords: 'L1 patch', 'MetaMux', 'Timestamp', or 'CoPP'.\n\n! Standard Interface Initialization:\nenable\nconfigure terminal\ninterface Ethernet1\n  no shutdown\nexit`;
      }

      setOutput(generatedCode);
      setIsProcessing(false);
    }, 750);
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in duration-700 mt-12">
      <div className="mb-10 text-center">
        <div className="w-16 h-16 bg-[#1c1c1e] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl border border-white/10">
           <Command className="text-white" size={32} />
        </div>
        <h2 className="text-4xl font-semibold tracking-tight text-white mb-4">Command Engine</h2>
        <p className="text-white/60 text-lg">Describe your operational intent. SecureStrats will structure the deployment commands.</p>
      </div>

      <div className="bg-[#1c1c1e] rounded-[2rem] border border-white/10 p-2 shadow-2xl backdrop-blur-xl">
        <form onSubmit={handleQuery} className="flex items-center bg-black rounded-[1.75rem] p-2 relative">
            <Search className="absolute left-6 text-white/40" size={22} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'Patch Ethernet1 to Ethernet2 at layer 1'"
              className="w-full bg-transparent py-4 pl-16 pr-4 text-white text-lg focus:outline-none placeholder:text-white/30"
              spellCheck="false"
            />
            <button
              type="submit"
              disabled={isProcessing || !query}
              className={`flex items-center gap-2 px-8 py-4 rounded-full font-medium transition-all duration-300 ${
                isProcessing || !query 
                  ? 'bg-[#2c2c2e] text-white/30 cursor-not-allowed' 
                  : 'bg-[#007aff] text-white hover:bg-[#007aff]/90 shadow-[0_4px_14px_0_rgba(0,122,255,0.39)]'
              }`}
            >
              {isProcessing ? 'Processing' : 'Generate'}
            </button>
        </form>
      </div>

      {output && (
        <div className="animate-in slide-in-from-bottom-8 fade-in duration-700 pt-8">
          <CodeBlock code={output} />
        </div>
      )}
    </div>
  );
};

const SandboxView = () => {
  const [pasteData, setPasteData] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleAnalyze = () => {
    if (!pasteData.trim()) return;
    setIsAnalyzing(true);
    
    timerRef.current = setTimeout(() => {
      const lowerData = pasteData.toLowerCase();
      let result = { title: '', summary: '', items: [] };

      if (lowerData.includes('show l1 source') || lowerData.includes('source interface type')) {
        result.title = "SecureStrats L1 Source Analysis";
        result.summary = "Detected physical layer mappings within the Crosspoint infrastructure.";
        result.items = [
          "Static mappings are fixed; they do not update dynamically with speed alterations.",
          "Validate speed parity on both ends of Ethernet connections to prevent inadvertent linking.",
          "Absence of port mapping typically indicates default source activation."
        ];
      } 
      else if (lowerData.includes('lldp neighbors') || lowerData.includes('ttl')) {
         result.title = "Secure Neighbor Discovery";
         result.summary = "LLDP Neighbor Table detected. Secure internal interfaces may be exposed.";
         result.items = [
           "Execute 'show l1 path' to map internal switch interfaces back to physical Ethernet boundaries.",
           "If PDU transmission fails, verify 'lldp transmit' authorization."
         ];
      }
      else if (lowerData.includes('application metamux') || lowerData.includes('muxin')) {
         result.title = "MetaMux Core Diagnostics";
         result.summary = "Multiplexing FPGA application status identified.";
         result.items = [
           "Verify latency profile assignment (e.g., 4x12_w allocates 4 cores of 12 inputs).",
           "Account for buffering logic during high-collision traffic scenarios.",
           "Run 'show metamux interfaces status' for granular core telemetry."
         ];
      }
      else {
        result.title = "Telemetry Analysis";
        result.summary = "Standard output received. Specific SecureStrats subsystem not immediately recognized.";
        result.items = [
          "Ensure complete log output was provided.",
          "Scan for unsupported protocol flags in the raw stream.",
          "Consult the SecureStrats Operations Manual for baseline troubleshooting."
        ];
      }

      setAnalysisResult(result);
      setIsAnalyzing(false);
    }, 1200);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
       <div className="mb-8">
        <h2 className="text-3xl font-semibold tracking-tight text-white mb-2">Diagnostic Sandbox</h2>
        <p className="text-white/60 text-lg">Paste raw switch telemetry for automated SecureStrats intelligence and analysis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#1c1c1e] rounded-[2rem] border border-white/5 p-6 flex flex-col h-[550px] shadow-xl">
           <div className="flex justify-between items-center mb-4 px-2">
             <label className="text-sm font-medium text-white/80 flex items-center gap-2">
               <Terminal size={16}/> Terminal Output
             </label>
             <button
                onClick={() => setPasteData('')}
                className="text-xs font-medium text-white/40 hover:text-white transition-colors bg-white/5 px-3 py-1 rounded-full"
              >
                Clear
              </button>
           </div>
           <textarea 
             className="w-full flex-grow bg-black border border-white/10 rounded-2xl p-5 text-[#30d158] font-mono text-sm focus:outline-none focus:border-[#0a84ff]/50 focus:ring-1 focus:ring-[#0a84ff]/50 resize-none shadow-inner transition-all leading-relaxed"
             placeholder="Switch# show l1 source interface sw1/25/1-8&#10;Interface     Source       Interface Type&#10;Switch1/25/1  Application1/25 static&#10;..."
             value={pasteData}
             onChange={(e) => setPasteData(e.target.value)}
             spellCheck="false"
           />
           <button
              onClick={handleAnalyze}
              disabled={!pasteData || isAnalyzing}
              className={`mt-6 w-full py-4 rounded-full font-semibold transition-all duration-300 flex justify-center items-center gap-2 text-base ${
                !pasteData || isAnalyzing 
                  ? 'bg-[#2c2c2e] text-white/30 cursor-not-allowed' 
                  : 'bg-white text-black hover:bg-gray-200 shadow-[0_0_20px_rgba(255,255,255,0.1)]'
              }`}
           >
             {isAnalyzing ? 'Processing Telemetry...' : 'Analyze Telemetry'}
           </button>
        </div>

        <div className="bg-black rounded-[2rem] border border-white/10 p-8 flex flex-col h-[550px] overflow-y-auto shadow-2xl relative">
          {analysisResult ? (
            <div className="animate-in slide-in-from-right-8 fade-in duration-500">
               <div className="flex flex-col gap-4 mb-8">
                 <div className="w-12 h-12 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center border border-white/10 shadow-lg">
                    <ShieldCheck className="text-white" size={24}/>
                 </div>
                 <div>
                   <h3 className="text-2xl font-semibold tracking-tight text-white">{analysisResult.title}</h3>
                   <p className="text-white/60 text-sm mt-2 leading-relaxed">{analysisResult.summary}</p>
                 </div>
               </div>
               
               <div className="space-y-4 bg-[#1c1c1e] p-6 rounded-2xl border border-white/5">
                 <h4 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-4">Intelligence Report</h4>
                 <ul className="space-y-4">
                   {analysisResult.items.map((item, idx) => (
                     <li key={idx} className="flex items-start gap-4">
                       <div className="mt-1 bg-white/10 p-1 rounded-full shrink-0">
                         <Check className="text-white" size={12}/>
                       </div>
                       <span className="text-white/80 text-sm leading-relaxed">{item}</span>
                     </li>
                   ))}
                 </ul>
               </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-white/30 text-center">
               <div className="w-20 h-20 border border-white/10 rounded-full flex items-center justify-center mb-6 bg-[#1c1c1e]">
                  <Activity size={32} className="opacity-50" />
               </div>
               <p className="text-lg font-medium tracking-tight text-white/50">Awaiting Telemetry</p>
               <p className="text-sm mt-2 max-w-xs leading-relaxed">Paste operational output into the terminal to generate a SecureStrats intelligence report.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main Application Wrapper ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: <Home size={16} /> },
    { id: 'tutorials', label: 'Profiles', icon: <BookOpen size={16} /> },
    { id: 'designs', label: 'Topologies', icon: <Network size={16} /> },
    { id: 'builder', label: 'Engine', icon: <Terminal size={16} /> },
    { id: 'sandbox', label: 'Diagnostics', icon: <Activity size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-black font-sans antialiased text-[#f5f5f7] flex flex-col selection:bg-[#0a84ff]/30 selection:text-white">
      
      {/* Global Missing Animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes translateX {
          0% { transform: translateX(-100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateX(100%); opacity: 0; }
        }
        @keyframes translateX_reverse {
          0% { transform: translateX(100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateX(-100%); opacity: 0; }
        }
        @keyframes translateYRev {
          0% { transform: translateY(100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
      `}} />

      <header className="bg-black/70 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none text-left"
            title="Return to Home"
          >
            <ShieldCheck className="text-[#0a84ff]" size={28} strokeWidth={1.5} />
            <h1 className="text-lg font-semibold tracking-tight text-white hidden sm:block">
              Secure<span className="font-normal text-white/80">Strats</span>
            </h1>
          </button>
          
          <nav className="hidden md:flex space-x-1 bg-[#1c1c1e] p-1.5 rounded-full border border-white/10">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-5 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeTab === item.id 
                    ? 'bg-[#2c2c2e] text-white shadow-sm' 
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div className="md:hidden bg-[#1c1c1e] border-b border-white/10 overflow-x-auto no-scrollbar">
         <nav className="flex space-x-2 p-3 min-w-max">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeTab === item.id 
                    ? 'bg-white text-black' 
                    : 'text-white/60 bg-white/5'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
      </div>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {activeTab === 'dashboard' && <DashboardView setActiveTab={setActiveTab} />}
        {activeTab === 'tutorials' && <TutorialsView />}
        {activeTab === 'designs' && <DesignsView />}
        {activeTab === 'builder' && <CommandBuilderView />}
        {activeTab === 'sandbox' && <SandboxView />}
      </main>

      <footer className="border-t border-white/10 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-white/40 tracking-wide font-medium">
            SecureStrats Environment • Network Engineering & Configuration
          </p>
        </div>
      </footer>
    </div>
  );
}
