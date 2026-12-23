'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import type { Problem } from '@/types';
import Description from '@/components/Description';

// Kit changes on this page: only the Level 1 briefing is shown (the server sends nothing
// but a title for Levels 2 to 4 until a run opens them), and the time limit is the
// problem's own and cannot be edited.

export default function SetupPage({
  params,
}: {
  params: Promise<{ problemId: string }>;
}) {
  const { problemId } = use(params);
  const router = useRouter();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [language, setLanguage] = useState('python');
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    fetch(`/api/problems/${problemId}`)
      .then((res) => res.json())
      .then((p: Problem) => {
        setProblem(p);
        setLanguage(p.languages[0] || 'python');
      });
  }, [problemId]);

  const handleStart = async () => {
    if (!problem || starting) return;
    setStarting(true);

    // Create run on server (the server sets the time limit from the problem)
    const res = await fetch('/api/runs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        problemId: problem.id,
        language,
      }),
    });
    const run = await res.json();

    // Write starter code to disk
    const starterCode = problem.starterCode[language] || '';
    await fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runId: run.id, code: starterCode }),
    });

    // Navigate to active session
    router.push(`/run/${run.id}`);
  };

  if (!problem) {
    return (
      <div className="h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-[#aaa]">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  const firstLevel = problem.levels[0];

  return (
    <div className="h-screen flex flex-col bg-surface-0">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Left column: Problem info — full width */}
        <div className="flex-1 overflow-y-auto border-r border-border">
          <div className="px-8 py-6">
            {/* Problem header */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-mono text-[#999]">
                  {problem.levels.length} levels
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {problem.title}
              </h1>
            </div>

            {/* Level overview: number and title only */}
            <div className="mb-8">
              <h3 className="text-[10px] font-mono text-[#999] uppercase tracking-widest mb-3">
                Level Overview
              </h3>
              <div className="grid grid-cols-4 gap-1.5">
                {problem.levels.map((level, li) => {
                  const isFirst = li === 0;
                  return (
                    <div
                      key={level.level}
                      className={`text-left px-3 py-2.5 rounded-md border ${
                        isFirst
                          ? 'border-accent/40 bg-accent/[0.06] ring-1 ring-accent/20'
                          : 'bg-surface-2/50 border-border-subtle'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-mono font-bold ${isFirst ? 'text-accent' : 'text-[#999]'}`}>
                          L{level.level}
                        </span>
                      </div>
                      <span className={`text-xs font-medium ${isFirst ? 'text-white' : 'text-[#aaa]'}`}>
                        {level.title}
                      </span>
                      {!isFirst && (
                        <p className="text-[11px] mt-1 leading-snug text-[#777]">
                          Shown when Level {level.level - 1} passes
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#888] mt-3 leading-relaxed">
                You get each level&apos;s requirements only when the level before it passes its tests, so
                design Level 1 without knowing what comes later.
              </p>
            </div>

            {/* Level 1 briefing */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[10px] font-mono text-[#999] uppercase tracking-widest">
                  Level {firstLevel.level} Briefing
                </h3>
              </div>
              <div className="bg-surface-1 border border-border rounded-md p-5">
                <Description
                  title={`L${firstLevel.level}: ${firstLevel.title}`}
                  markdown={firstLevel.description}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Config + Start */}
        <div className="w-72 shrink-0 flex flex-col bg-surface-1/50">
          <div className="flex-1 p-6 flex flex-col">
            {/* Language */}
            <div className="mb-6">
              <label className="text-[10px] font-mono text-[#999] uppercase tracking-widest block mb-3">
                Language
              </label>
              <div className="flex gap-2">
                {problem.languages.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-4 py-2 text-sm font-mono rounded-md transition-colors ${
                      language === lang
                        ? 'bg-accent/15 text-accent border border-accent/30'
                        : 'bg-surface-2 border border-border text-[#999] hover:text-white hover:border-[#444]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Timer */}
            <div className="mb-6">
              <label className="text-[10px] font-mono text-[#999] uppercase tracking-widest block mb-3">
                Time Limit
              </label>
              <div className="flex items-center gap-3">
                <span className="text-white text-sm font-mono">{problem.timeLimit}</span>
                <span className="text-xs text-[#999] font-mono">minutes</span>
              </div>
              <p className="text-[11px] text-[#888] mt-2">
                Fixed. The clock starts when you press Start Session and cannot be paused.
              </p>
            </div>

            <div className="flex-1" />

            {/* Disclaimer + Start */}
            <div className="border-t border-border pt-6">
              <p className="text-xs text-[#888] leading-relaxed mb-5">
                Timed session. Treat it like the real thing. Your code auto-saves to disk.
              </p>

              <button
                onClick={handleStart}
                disabled={starting}
                className="w-full py-3 bg-accent text-white font-semibold text-sm rounded-md hover:bg-accent-hover transition-colors disabled:opacity-50"
              >
                {starting ? 'Creating session...' : 'Start Session'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
