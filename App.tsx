
import React, { useState, useMemo } from 'react';
import { Button } from './components/Button';
import { processImage, ProcessResult } from './services/imageUtils';
import { TARGET_ORDER } from './types';

const UploadIcon = () => (
  <svg className="w-10 h-10 mb-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
  </svg>
);

const DownloadIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
  </svg>
);

const TrashIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
  </svg>
);

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [results, setResults] = useState<ProcessResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      setOriginalImage(event.target?.result as string);
      setResults(null);
    };
    reader.readAsDataURL(file);
  };

  const handleProcess = async () => {
    if (!originalImage) return;
    setIsProcessing(true);
    setError(null);
    try {
      const result = await processImage(originalImage);
      setResults(result);
    } catch (err: any) {
      setError(err.message || 'Processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setOriginalImage(null);
    setResults(null);
    setError(null);
    setHoveredIndex(null);
  };

  const downloadFile = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
  };

  const stripHighlightIndex = useMemo(() => {
    if (hoveredIndex === null || hoveredIndex === 4) return null;
    return TARGET_ORDER.findIndex(p => p.originalIndex === hoveredIndex);
  }, [hoveredIndex]);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-7xl w-full">
        <header className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mb-2 tracking-tight">GRIDSTRIP <span className="text-blue-600">TOOL</span></h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">Slice 3x3 • Edge & Background Dual Export</p>
        </header>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-stretch">
          {/* STEP 1: ORIGINAL */}
          <div className="flex-1 bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-200 min-w-0">
            <h2 className="text-lg sm:text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm shadow-md">1</span>
              Source & Preview
            </h2>
            
            {!originalImage ? (
              <label className="flex flex-col items-center justify-center w-full aspect-square border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-all group">
                <UploadIcon />
                <span className="text-sm font-semibold text-slate-500 px-4 text-center">Click to upload square image</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
              </label>
            ) : (
              <div className="space-y-6">
                <div className="relative aspect-square w-full max-w-[400px] mx-auto bg-slate-200 rounded-2xl overflow-hidden shadow-inner border-4 border-white">
                  <img src={originalImage} className="w-full h-full object-cover" alt="Original" />
                  
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`border border-white/30 transition-colors duration-150 flex items-center justify-center
                          ${hoveredIndex === i ? 'bg-blue-600/30' : ''} 
                          ${i === 4 ? 'bg-black/20 cursor-not-allowed' : 'cursor-crosshair'}`}
                        onMouseEnter={() => setHoveredIndex(i)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        {i === 4 && <span className="bg-white/90 text-slate-900 text-[9px] px-1.5 py-0.5 rounded-full font-bold shadow-sm backdrop-blur">SKIP</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary" className="flex-1 font-bold h-12" onClick={handleProcess} disabled={isProcessing}>
                    {isProcessing ? 'Slicing...' : 'Process Image'}
                  </Button>
                  <Button variant="outline" className="px-4 h-12" onClick={reset} icon={<TrashIcon />} />
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: RESULT */}
          <div className="flex-[1.5] bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-200 flex flex-col min-w-0">
            <h2 className="text-lg sm:text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-green-500 text-white flex items-center justify-center text-sm shadow-md">2</span>
              Results
            </h2>

            {results ? (
              <div className="flex-1 flex flex-col space-y-8">
                {/* Edge Strip Section */}
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex justify-between items-center">
                    <span>Edge Strip (human-tooltip-border.png)</span>
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">1x8 Horizontal</span>
                  </h3>
                  <div className="bg-slate-900 rounded-2xl p-4 sm:p-6 mb-3 shadow-inner border border-slate-800">
                    <div className="relative w-full bg-white p-[2px] rounded-sm shadow-lg overflow-hidden flex items-center">
                      <img 
                        src={results.edgeStrip} 
                        alt="Edge Strip" 
                        className="w-full h-auto block aspect-[8/1] object-contain" 
                      />
                      {stripHighlightIndex !== null && (
                        <div 
                          className="absolute top-0 bottom-0 border-2 border-blue-500 bg-blue-500/30 transition-all duration-150 pointer-events-none shadow-[0_0_15px_rgba(59,130,246,0.5)] z-10"
                          style={{
                            left: `${stripHighlightIndex * 12.5}%`,
                            width: `12.5%`
                          }}
                        />
                      )}
                    </div>
                  </div>
                  <Button variant="secondary" className="w-full h-12 text-sm font-bold rounded-xl shadow-md" onClick={() => downloadFile(results.edgeStrip, 'human-tooltip-border.png')} icon={<DownloadIcon />}>
                    Download human-tooltip-border.png
                  </Button>
                </div>

                {/* Background (Center) Section */}
                <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-48 shrink-0">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 whitespace-nowrap">Center (human-tooltip-background.png)</h3>
                    <div className="bg-slate-900 rounded-xl p-3 shadow-inner border border-slate-800 inline-block">
                      <div className="relative w-20 h-20 bg-white p-[2px] rounded-sm shadow-lg overflow-hidden flex items-center justify-center">
                        <img 
                          src={results.centerPiece} 
                          alt="Background Center" 
                          className={`w-full h-full block object-contain transition-all duration-200 ${hoveredIndex === 4 ? 'scale-110 brightness-110' : ''}`}
                        />
                        {hoveredIndex === 4 && (
                          <div className="absolute inset-0 border-2 border-yellow-400 bg-yellow-400/20 pointer-events-none" />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 w-full pt-4 md:pt-8">
                    <Button variant="outline" className="w-full h-12 text-sm font-bold rounded-xl shadow-sm border-slate-200" onClick={() => downloadFile(results.centerPiece, 'human-tooltip-background.png')} icon={<DownloadIcon />}>
                      Download human-tooltip-background.png
                    </Button>
                    <p className="mt-3 text-[10px] text-slate-400 text-center md:text-left leading-relaxed">
                      The background image (human-tooltip-background.png) is the exact center piece of your source image grid (Index M).
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex gap-1">
                    {TARGET_ORDER.map((item, i) => (
                      <div 
                        key={i} 
                        className={`flex-1 min-w-0 p-1 rounded-md border transition-all duration-200 text-center
                          ${stripHighlightIndex === i 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-500'}`}
                      >
                        <div className="text-[10px] font-black leading-none">{item.shortName}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50 p-10 text-center italic text-sm">
                Process your image to see both human-tooltip-border.png and human-tooltip-background.png outputs.
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="mt-12 text-slate-400 text-[10px] font-bold uppercase tracking-widest text-center">
        High precision 3x3 slicing • Separate Edge Strip & Background Export
      </footer>
    </div>
  );
};

export default App;
