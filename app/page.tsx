"use client";
import React, { useState, useEffect } from 'react';
import { Wheel } from 'react-custom-roulette';
import { Trash2, Plus, RotateCcw, Trophy, Sparkles } from 'lucide-react';

interface PoomsaeItem {
  option: string;
}

// Effect Component: Blinking/Shuffling Text
const BlinkingText = ({
  options,
  finalValue,
  duration,
  startDelay = 0
}: {
  options: string[],
  finalValue: string,
  duration: number,
  startDelay?: number
}) => {
  const [display, setDisplay] = useState(options[0] || "?");
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    let timeout: NodeJS.Timeout;

    // Start delay before shuffling starts (optional, usually 0)
    const startTimeout = setTimeout(() => {
      // Start shuffling
      interval = setInterval(() => {
        const randomOpt = options[Math.floor(Math.random() * options.length)];
        setDisplay(randomOpt);
      }, 50); // Speed of shuffle

      // Stop shuffling after duration
      timeout = setTimeout(() => {
        clearInterval(interval);
        setDisplay(finalValue);
        setIsFinished(true);
      }, duration);
    }, startDelay);

    return () => {
      clearTimeout(startTimeout);
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [options, finalValue, duration, startDelay]);

  return (
    <span className={`transition-all duration-300 ${isFinished ? 'scale-110 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600' : 'text-gray-400 blur-[0.5px]'}`}>
      {display}
    </span>
  );
};

export default function PoomsaeRandomizer() {
  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [inputValue, setInputValue] = useState("");

  // Initial Data
  const [data, setData] = useState<PoomsaeItem[]>([
    { option: 'Taegeuk 1' },
    { option: 'Taegeuk 2' },
    { option: 'Taegeuk 3' },
    { option: 'Koryo' },
    { option: 'Keumgang' },
    { option: 'Taebaek' },
  ]);

  const [history, setHistory] = useState<string[]>([]);

  // Winners State: [1st Place, 2nd Place]
  const [winners, setWinners] = useState<string[] | null>(null);
  const [showModal, setShowModal] = useState(false);

  const addItem = () => {
    if (inputValue.trim()) {
      setData([...data, { option: inputValue }]);
      setInputValue("");
    }
  };

  const removeItem = (index: number) => {
    const newData = [...data];
    newData.splice(index, 1);
    setData(newData);
  };

  // Spin Logic
  const handleSpinClick = () => {
    if (data.length < 2 || mustSpin) {
      alert("ต้องมีอย่างน้อย 2 รายการเพื่อสุ่ม (Requires at least 2 items)");
      return;
    }

    // 1. Pick 1st Place
    const firstIndex = Math.floor(Math.random() * data.length);

    // 2. Pick 2nd Place (must be different from 1st)
    let secondIndex = Math.floor(Math.random() * data.length);
    while (secondIndex === firstIndex) {
      secondIndex = Math.floor(Math.random() * data.length);
    }

    // Set wheel to stop at 1st place
    setPrizeNumber(firstIndex);

    // Store pending winners to reveal later
    // We intentionally don't set 'winners' state yet to avoid showing modal too early
    // We'll calculate it again safely or store in a ref if needed, 
    // but since data doesn't change during spin, we can re-derive or store via effect.
    // However, to be safe, let's just wait for verify. 
    // Actually, safest is to store indices or names in a temp state/ref?
    // Let's simplified: We know the indices.

    setMustSpin(true);
    setWinners([data[firstIndex].option, data[secondIndex].option]);
  };

  const onStopSpinning = () => {
    setMustSpin(false);
    setShowModal(true);
  };

  const handleAccept = () => {
    if (winners) {
      setHistory([...winners, ...history]);
      // Remove both winners from data
      const newData = data.filter((item) => !winners.includes(item.option));
      setData(newData);
    }
    setWinners(null);
    setShowModal(false);
  };

  const handleReject = () => {
    setWinners(null);
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-4 md:p-8 flex flex-col items-center relative font-sans text-slate-800">
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500"></div>

      <header className="mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600 drop-shadow-sm">
          Poomsae Randomizer
        </h1>
        <p className="text-slate-500 font-medium tracking-wide">สุ่มท่ารำเทควันโด (Double Winner)</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full max-w-7xl">

        {/* Left Panel: Controls & List */}
        <div className="lg:col-span-4 space-y-6 order-2 lg:order-1 h-full flex flex-col">
          {/* Add Item */}
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-700">
              <Plus className="w-5 h-5 text-blue-500" />
              เพิ่มรายการ ({data.length})
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="ชื่อท่ารำ..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-medium"
                onKeyPress={(e) => e.key === 'Enter' && addItem()}
              />
              <button onClick={addItem} className="bg-gradient-to-tr from-blue-500 to-indigo-600 text-white p-3 rounded-xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all">
                <Plus size={24} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 flex-1 flex flex-col min-h-[400px]">
            <h2 className="text-lg font-bold mb-4 text-slate-700">รายการทั้งหมด</h2>
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {data.map((item, index) => (
                <div key={index} className="group flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl hover:shadow-md hover:border-blue-100 transition-all duration-300">
                  <span className="font-semibold text-slate-600 group-hover:text-blue-600 transition-colors">{item.option}</span>
                  <button onClick={() => removeItem(index)} className="text-slate-300 hover:text-red-500 transition-colors p-2">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {data.length === 0 && (
                <div className="text-center py-10 text-slate-400 italic">ไม่มีรายการ</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Wheel */}
        <div className="lg:col-span-8 flex flex-col items-center justify-center bg-white/60 backdrop-blur-md p-8 md:p-12 rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white order-1 lg:order-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Trophy size={200} />
          </div>

          {data.length >= 2 ? (
            <div className="flex flex-col items-center w-full relative z-10">
              <div className="scale-105 md:scale-125 transform transition-transform duration-500 drop-shadow-2xl">
                <Wheel
                  mustStartSpinning={mustSpin}
                  prizeNumber={prizeNumber}
                  data={data}
                  onStopSpinning={onStopSpinning}
                  outerBorderColor="#ffffff"
                  outerBorderWidth={8}
                  innerBorderWidth={4}
                  innerBorderColor="#ffffff"
                  radiusLineColor="rgba(255,255,255,0.2)"
                  radiusLineWidth={1}
                  textColors={['#ffffff']}
                  fontSize={18}
                  perpendicularText={false}
                  textDistance={65}
                  backgroundColors={[
                    '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e',
                    '#f97316', '#eab308', '#10b981', '#06b6d4'
                  ]}
                />
              </div>
              <button
                onClick={handleSpinClick}
                disabled={mustSpin}
                className="mt-16 px-16 py-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-full font-black text-3xl shadow-blue-500/30 hover:shadow-blue-500/50 shadow-2xl hover:-translate-y-1 active:scale-95 disabled:bg-slate-300 disabled:from-slate-400 disabled:to-slate-500 disabled:pointer-events-none transition-all duration-300 ring-4 ring-white"
              >
                {mustSpin ? "SPINNING..." : "SPIN!"}
              </button>
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <RotateCcw size={40} className="text-slate-400" />
              </div>
              <h3 className="text-2xl font-bold text-slate-700 mb-2">ข้อมูลไม่เพียงพอ</h3>
              <p className="text-slate-500 mb-8">ต้องมีอย่างน้อย 2 รายการเพื่อทำการสุ่ม</p>
              <button
                onClick={() => window.location.reload()}
                className="px-8 py-3 bg-slate-200 text-slate-700 rounded-full font-bold hover:bg-slate-300 transition"
              >
                รีเซ็ตหรือเพิ่มข้อมูล
              </button>
            </div>
          )}
        </div>
      </div>

      {/* History Bar (Optional, simpler at bottom) */}
      {history.length > 0 && (
        <div className="mt-12 w-full max-w-7xl bg-white/80 backdrop-blur p-6 rounded-2xl border border-white/50 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-700">ประวัติผู้ชนะล่าสุด</h3>
            <button onClick={() => setHistory([])} className="text-xs text-red-500 hover:underline">ล้างประวัติ</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((h, i) => (
              <span key={i} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium border border-slate-200">
                {h}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* RESULT MODAL */}
      {showModal && winners && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 backdrop-blur-md animate-in fade-in duration-300 p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl text-center max-w-lg w-full transform transition-all animate-in zoom-in-95 duration-500 overflow-hidden relative">

            {/* Confetti/Sparkles Decoration */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-pink-500 to-blue-500"></div>

            <div className="p-10 pt-12">
              <h2 className="text-3xl font-black text-slate-800 mb-8 flex items-center justify-center gap-3">
                <Sparkles className="text-yellow-500 animate-pulse" />
                CONGRATULATIONS
                <Sparkles className="text-yellow-500 animate-pulse" />
              </h2>

              <div className="space-y-6 mb-10">
                {/* 1st Place */}
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-6 border border-yellow-100 shadow-inner relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-yellow-400 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">Rank #1</div>
                  <div className="text-sm font-bold text-yellow-600 uppercase tracking-wider mb-1">Winner</div>
                  <div className="text-4xl font-black text-slate-800">
                    <BlinkingText
                      options={data.map(d => d.option)}
                      finalValue={winners[0]}
                      duration={2000} // Stops at 2s
                    />
                  </div>
                </div>

                {/* 2nd Place */}
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-6 border border-slate-100 shadow-inner relative overflow-hidden delay-1000 fill-mode-forwards">
                  <div className="absolute top-0 right-0 bg-slate-400 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">Rank #2</div>
                  <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Runner Up</div>
                  <div className="text-3xl font-black text-slate-700">
                    <BlinkingText
                      options={data.map(d => d.option)}
                      finalValue={winners[1]}
                      duration={3500} // Stops at 3.5s (longer suspense)
                      startDelay={1000}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleReject}
                  className="flex-1 px-4 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition active:scale-95"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleAccept}
                  className="flex-[2] px-4 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/25 hover:from-blue-700 hover:to-indigo-700 transition active:scale-95"
                >
                  ยืนยัน (Accept All)
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}