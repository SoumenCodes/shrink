"use client";
import { useState, useEffect } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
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

  // Mouse tracking for parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    init().then(() => setEngineReady(true));

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set((e.clientX - window.innerWidth / 2) / 40);
      mouseY.set((e.clientY - window.innerHeight / 2) / 40);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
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
    <div className="relative min-h-screen bg-black text-white flex items-center justify-center overflow-hidden">
      {/* Floating animated blobs */}
      <motion.div
        style={{ x: springX, y: springY }}
        className="absolute w-[600px] h-[600px] bg-purple-600/30 blur-[120px] rounded-full top-[-100px] left-[-100px]"
      />
      <motion.div
        style={{ x: springX.get() * -1, y: springY.get() * -1 }}
        className="absolute w-[500px] h-[500px] bg-cyan-500/20 blur-[120px] rounded-full bottom-[-120px] right-[-80px]"
      />

      {/* Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:40px_40px] opacity-20" />

      {/* Card */}
      <motion.div
        style={{ rotateX: springY, rotateY: springX }}
        className="relative z-10 w-full max-w-xl backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl shadow-2xl p-8"
      >
        {/* Heading */}
        <div className="mb-6">
          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent">
            Shrink.rs
          </h1>
          <p className="text-sm text-white/60 mt-2 italic">
            "Reduce the weight, not the quality."
          </p>
          <p className="text-xs text-white/40 mt-1">
            Blazing fast compression powered by Rust & WebAssembly ⚡
          </p>
        </div>

        {/* Dropzone */}
        <div className="relative group border border-white/10 rounded-2xl p-10 text-center bg-white/5 hover:bg-white/10 transition-all mb-6">
          <input
            type="file"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <p className="text-lg font-medium">
            {file ? file.name : "Drop your file into the void"}
          </p>
          <p className="text-xs text-white/40 mt-1">PDF, PNG, JPG supported</p>
        </div>

        {/* Quality */}
        {file && file.type !== "application/pdf" && (
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2 text-white/70">
              <span>Compression Intensity</span>
              <span className="font-mono">{quality}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="95"
              value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>
        )}

        {/* Button */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.03 }}
          onClick={processFile}
          disabled={!file || loading}
          className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-purple-500 to-cyan-500 disabled:opacity-40"
        >
          {loading ? "Bending Space..." : "Compress Now"}
        </motion.button>

        {/* Result */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-6 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xl"
          >
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-xs text-white/50 uppercase">Space Saved</p>
                <p className="text-3xl font-black text-green-400">
                  -{savings}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/50 uppercase">New Size</p>
                <p className="font-mono text-lg">
                  {(result.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>

            <a
              href={result.url}
              download={`shrunk_${file?.name}`}
              className="block text-center py-3 rounded-lg bg-white text-black font-bold hover:bg-white/80 transition"
            >
              Download File
            </a>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
