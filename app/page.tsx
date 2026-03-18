"use client";
import { useState, useEffect } from "react";
import init, {
  compress_image,
  compress_pdf,
} from "../rust-analyzer/pkg/compressor_engine";

export default function Home() {
  const [engineReady, setEngineReady] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{ url: string; size: number } | null>(
    null,
  );
  const [quality, setQuality] = useState(60);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    init().then(() => setEngineReady(true));
  }, []);

  const processFile = async () => {
    if (!file || !engineReady) return;
    setLoading(true);

    const bytes = new Uint8Array(await file.arrayBuffer());
    let output: Uint8Array;

    if (file.type === "application/pdf") {
      output = compress_pdf(bytes);
    } else {
      output = compress_image(bytes, quality);
    }

    const blob = new Blob([output], { type: file.type });
    setResult({ url: URL.createObjectURL(blob), size: output.length });
    setLoading(false);
  };

  const savings =
    file && result ? Math.round((1 - result.size / file.size) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="bg-indigo-600 p-8 text-white">
          <h1 className="text-3xl font-black tracking-tight">Shrink.rs</h1>
          <p className="opacity-80 text-sm mt-1">
            High-performance Rust compression in your browser.
          </p>
        </div>

        <div className="p-8">
          {/* Dropzone Area */}
          <div className="relative group border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center hover:border-indigo-400 transition-all mb-6">
            <input
              type="file"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <div className="space-y-2">
              <p className="text-slate-600 font-medium">
                {file ? file.name : "Drop image or PDF here"}
              </p>
              <p className="text-xs text-slate-400">PDF, PNG, JPG supported</p>
            </div>
          </div>

          {/* Controls */}
          {file && file.type !== "application/pdf" && (
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <label className="text-sm font-bold text-slate-700">
                  Target Quality: {quality}%
                </label>
                <span className="text-xs font-mono text-slate-400">Lossy</span>
              </div>
              <input
                type="range"
                min="5"
                max="95"
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={processFile}
            disabled={!file || loading}
            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transform active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? "Crunching Bytes..." : "Compress Now"}
          </button>

          {/* Result Card */}
          {result && (
            <div className="mt-8 p-6 bg-slate-900 rounded-2xl text-white animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">
                    Efficiency
                  </p>
                  <p className="text-3xl font-black text-emerald-400">
                    -{savings}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">
                    New Size
                  </p>
                  <p className="text-xl font-mono">
                    {(result.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <a
                href={result.url}
                download={`shrunk_${file?.name}`}
                className="block w-full text-center py-3 bg-white text-slate-900 rounded-lg font-bold hover:bg-slate-100 transition-colors"
              >
                Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
