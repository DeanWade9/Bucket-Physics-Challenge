import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Play, Pause, RotateCcw, Info, Languages } from 'lucide-react';
import BucketViz from './components/BucketViz';
import Charts from './components/Charts';
import { runSimulation } from './utils/physics';
import { BucketConfig, SimulationStatus } from './types';

// Dimensions in Decimeters (dm) to naturally work with Liters
// 1 dm = 10 cm. 
// Height 2.5 dm = 25 cm.
// Radius 0.8 dm = 8 cm.
const BUCKET_A: BucketConfig = {
  id: 'A',
  label: 'Bucket A',
  rTop: 0.85,    // 8.5 cm
  rBottom: 0.25, // 2.5 cm
  maxHeight: 2.5, // 25 cm
  color: 'red'
};

const BUCKET_B: BucketConfig = {
  id: 'B',
  label: 'Bucket B',
  rTop: 0.25,    // 2.5 cm
  rBottom: 0.85, // 8.5 cm
  maxHeight: 2.5, // 25 cm
  color: 'orange'
};

const INITIAL_VOLUME = 1.0; // 1 Liter

const translations = {
  en: {
    title: "Bucket Physics Challenge",
    subtitle: "Which shape drains 1 Liter of water faster?",
    principle: "Principle: Torricelli's Law & Hydrostatic Pressure",
    bucketAEmpty: "Bucket A Empty!",
    whyWinsTitle: "Why Bucket A Wins",
    exp1Title: "1. Initial Height (Pressure)",
    exp1Text: "With 1L of water, Bucket A (narrow bottom) fills up much higher than Bucket B. Since pressure depends on depth (P = ρgh), Bucket A has significantly higher initial pressure at the tap.",
    exp2Title: "2. Sustained Pressure",
    exp2Text: "As water drains from A, the wide top ensures the water level drops relatively slowly, maintaining high pressure for longer. Bucket B starts with low pressure and loses it immediately as the narrow neck drains instantly.",
    settings: "Simulation Settings",
    volume: "Water Volume",
    speed: "Playback Speed",
    speedNormal: "1.0x (Normal)",
    bucketA: "Bucket A",
    bucketB: "Bucket B",
    liter: "Liter"
  },
  zh: {
    title: "水桶物理挑战",
    subtitle: "哪种形状的桶能更快排空1升水？",
    principle: "原理：托里拆利定律与流体静压",
    bucketAEmpty: "A 桶已排空！",
    whyWinsTitle: "为什么 A 桶更快？",
    exp1Title: "1. 初始高度（压力）",
    exp1Text: "同样是1升水，A桶（底窄）的水位比B桶高得多。根据液体压强公式 (P = ρgh)，水位越高，底部的压强越大，流速越快。",
    exp2Title: "2. 压力维持",
    exp2Text: "随着水流出，A桶上宽下窄，上方水量大，液面下降较慢，能长时间维持高压。而B桶上窄下宽，液面下降极快，压力迅速衰减。",
    settings: "模拟设置",
    volume: "初始水量",
    speed: "播放速度",
    speedNormal: "1.0x (正常)",
    bucketA: "A 桶",
    bucketB: "B 桶",
    liter: "升"
  }
};

export default function App() {
  const [lang, setLang] = useState<'en' | 'zh'>('en');
  const t = translations[lang];

  // Pre-calculate simulation frames
  const simulationFrames = useMemo(() => {
    return runSimulation(BUCKET_A, BUCKET_B, INITIAL_VOLUME);
  }, []);

  const totalDuration = simulationFrames[simulationFrames.length - 1].time;

  const [status, setStatus] = useState<SimulationStatus>(SimulationStatus.IDLE);
  const [frameIndex, setFrameIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const animationRef = useRef<number | null>(null);

  const currentFrame = simulationFrames[frameIndex];

  // Playback Loop
  useEffect(() => {
    if (status === SimulationStatus.PLAYING) {
      let lastTimestamp = performance.now();
      
      const loop = (timestamp: number) => {
        const delta = (timestamp - lastTimestamp) / 1000; // seconds
        
        if (delta >= 0.04 / playbackSpeed) { // Update based on speed and frame rate
           setFrameIndex(prev => {
             const next = prev + 1;
             if (next >= simulationFrames.length - 1) {
               setStatus(SimulationStatus.FINISHED);
               return simulationFrames.length - 1;
             }
             return next;
           });
           lastTimestamp = timestamp;
        }
        animationRef.current = requestAnimationFrame(loop);
      };
      
      animationRef.current = requestAnimationFrame(loop);
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [status, playbackSpeed, simulationFrames.length]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    // Find closest frame
    const index = simulationFrames.findIndex(f => f.time >= time);
    setFrameIndex(index !== -1 ? index : simulationFrames.length - 1);
    if (status === SimulationStatus.FINISHED) setStatus(SimulationStatus.PAUSED);
  };

  const handleReset = () => {
    setStatus(SimulationStatus.IDLE);
    setFrameIndex(0);
  };

  const togglePlay = () => {
    if (status === SimulationStatus.PLAYING) {
      setStatus(SimulationStatus.PAUSED);
    } else {
      if (frameIndex >= simulationFrames.length - 1) setFrameIndex(0);
      setStatus(SimulationStatus.PLAYING);
    }
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="min-h-screen flex flex-col items-center pb-12 bg-slate-50">
      {/* Header */}
      <header className="w-full bg-white border-b border-slate-200 py-6 px-4 mb-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t.title}</h1>
            <p className="text-slate-500 mt-1">{t.subtitle}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
             <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all"
            >
              <Languages size={18} />
              {lang === 'en' ? '中文' : 'English'}
            </button>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
              <Info size={18} className="text-blue-500" />
              <span>{t.principle}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl px-4 flex flex-col gap-8">
        
        {/* Viz Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Animation Stage */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-20"></div>
             
             {/* Dynamic Label showing the Winner */}
             {status === SimulationStatus.FINISHED && (
               <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-green-100 text-green-800 px-4 py-2 rounded-lg border border-green-200 font-bold animate-bounce z-10 shadow-sm whitespace-nowrap">
                 {t.bucketAEmpty}
               </div>
             )}

             <div className="flex justify-around items-end h-[320px] pb-4">
                <BucketViz 
                  config={BUCKET_A} 
                  state={currentFrame.bucketA} 
                  maxHeight={3} 
                  lang={lang}
                  customLabel={t.bucketA}
                />
                <BucketViz 
                  config={BUCKET_B} 
                  state={currentFrame.bucketB} 
                  maxHeight={3} 
                  lang={lang}
                  customLabel={t.bucketB}
                />
             </div>

             {/* Timeline Controls */}
             <div className="mt-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex gap-2">
                    <button 
                      onClick={togglePlay}
                      className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition shadow-md active:transform active:scale-95"
                    >
                      {status === SimulationStatus.PLAYING ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                    </button>
                    <button 
                      onClick={handleReset}
                      className="flex items-center justify-center w-10 h-10 rounded-full bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition shadow-sm"
                    >
                      <RotateCcw size={18} />
                    </button>
                  </div>
                  
                  <div className="font-mono text-xl font-bold text-slate-700 w-24 text-right">
                    {currentFrame.time.toFixed(2)}s
                  </div>
                </div>
                
                <input 
                  type="range" 
                  min="0" 
                  max={totalDuration} 
                  step="0.04"
                  value={currentFrame.time}
                  onChange={handleSeek}
                  className="w-full h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                
                <div className="flex justify-between text-xs text-slate-400 mt-2 font-mono">
                  <span>0.00s</span>
                  <span>{totalDuration.toFixed(2)}s</span>
                </div>
             </div>
          </div>

          {/* Explanation Panel */}
          <div className="flex flex-col gap-4">
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg">
              <h2 className="text-xl font-bold mb-4 text-blue-300">{t.whyWinsTitle}</h2>
              <div className="space-y-4 text-sm leading-relaxed text-slate-300">
                <p>
                  <strong className="text-white block mb-1">{t.exp1Title}</strong>
                  {t.exp1Text}
                </p>
                <div className="h-px bg-slate-700 my-2"></div>
                <p>
                  <strong className="text-white block mb-1">{t.exp2Title}</strong>
                  {t.exp2Text}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex-1">
              <h3 className="font-bold text-slate-800 mb-3">{t.settings}</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{t.volume}</span>
                  <span className="font-mono font-medium">{INITIAL_VOLUME} {t.liter}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-100">
                   <span className="text-slate-500">{t.speed}</span>
                   <select 
                    value={playbackSpeed} 
                    onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                    className="bg-slate-100 border border-slate-300 rounded px-2 py-0.5 text-xs outline-none focus:border-blue-500"
                   >
                     <option value="0.5">0.5x</option>
                     <option value="1">{t.speedNormal}</option>
                     <option value="2">2.0x</option>
                   </select>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Data Charts */}
        <div className="h-[400px] w-full mt-4">
          <Charts data={simulationFrames} currentTime={currentFrame.time} lang={lang} />
        </div>

      </main>
    </div>
  );
}