"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [projectName, setProjectName] = useState("boltai-project");
  const [prompt, setPrompt] = useState("");
  const [includeTailwind, setIncludeTailwind] = useState(true);
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fadeIn, setFadeIn] = useState(false);

  // 🔆 Smooth fade-in on mount
  useEffect(() => {
    setTimeout(() => setFadeIn(true), 100);
  }, []);

  async function handleGenerate() {
    try {
      setMessage("");
      setIsLoading(true);

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          projectName,
          options: { tailwind: includeTailwind },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage("❌ Failed to generate website.");
        return;
      }

      setGeneratedHtml(data.html || "");
      setMessage("✅ HTML generated successfully!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDownload() {
    try {
      setMessage("📦 Preparing your ZIP file...");
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          projectName,
          options: { tailwind: includeTailwind },
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.zip) {
        setMessage("❌ Error generating ZIP file.");
        return;
      }

      const bytes = atob(data.zip);
      const array = Uint8Array.from(bytes, (c) => c.charCodeAt(0));
      const blob = new Blob([array], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projectName}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      setMessage("💾 ZIP file downloaded!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to download ZIP.");
    }
  }

  return (
    <main
      className={`min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] flex flex-col items-center justify-center text-white p-4 transition-opacity duration-1000 ${
        fadeIn ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="relative w-full max-w-2xl">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 via-teal-400 to-blue-600 opacity-25 blur-3xl animate-pulse"></div>

        <div className="relative w-full bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-2xl p-8 text-center transition-all duration-500 hover:shadow-blue-500/30 hover:border-blue-400">
          <h1 className="text-3xl font-bold mb-6 flex items-center justify-center gap-2">
            ⚡ <span className="text-blue-400">BoltAI</span> Website Builder
          </h1>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Project Name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300"
            />

            <textarea
              placeholder='Describe your website... e.g. "A portfolio site using TailwindCSS"'
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:shadow-lg focus:shadow-blue-500/20 h-24 transition-all duration-300"
            />

            <div className="flex items-center justify-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTailwind}
                  onChange={() => setIncludeTailwind(!includeTailwind)}
                  className="accent-blue-500 w-4 h-4"
                />
                Include Tailwind CSS
              </label>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className={`${
                  isLoading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/40"
                } px-4 py-2 rounded font-semibold flex items-center justify-center gap-2 transition-all duration-300`}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      ></path>
                    </svg>
                    Generating...
                  </>
                ) : (
                  "Generate"
                )}
              </button>

              <button
                onClick={handleDownload}
                disabled={!generatedHtml}
                className="bg-green-600 hover:bg-green-500 hover:shadow-green-500/40 px-4 py-2 rounded font-semibold disabled:opacity-50 transition-all duration-300"
              >
                Download ZIP
              </button>
            </div>

            {message && (
              <p className="text-sm text-gray-300 mt-2 transition-all duration-500">
                {message}
              </p>
            )}
          </div>

          <div className="mt-8 bg-black/30 rounded-lg p-4 text-left max-h-80 overflow-y-auto border border-white/10 shadow-inner">
            {generatedHtml ? (
              <iframe
                srcDoc={generatedHtml}
                className="w-full h-80 border border-white/10 rounded-lg"
              />
            ) : (
              <p className="text-gray-400 text-center">
                Generated HTML (if any) will appear here.
              </p>
            )}
          </div>

          <footer className="mt-6 text-sm text-gray-500 flex flex-col items-center">
            <div className="w-32 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent mb-2"></div>
            Built with ⚡ <span className="text-blue-400 ml-1">BoltAI</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
