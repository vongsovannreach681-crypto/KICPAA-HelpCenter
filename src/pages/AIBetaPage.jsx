import React from 'react';
import Header from '../components/navbar/Header';
import AIBeta from '../components/chatbot/AIBeta';
import { FaRobot, FaWandMagicSparkles, FaKey, FaShieldHalved } from 'react-icons/fa6';

const AIBetaPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-['Poppins',sans-serif] transition-colors">
      <Header />

      <main className="pt-28 pb-16 px-4 sm:px-6 max-w-5xl mx-auto">
        {/* Header Hero Card */}
        <div className="rounded-3xl border border-sky-100 bg-white p-6 sm:p-10 shadow-xl shadow-sky-950/5 dark:border-slate-800 dark:bg-slate-900 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 px-3.5 py-1 text-xs font-semibold text-white shadow-xs">
            <FaWandMagicSparkles className="text-xs" />
            <span>Google Gemini AI (Beta)</span>
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            KICPAA ATQ <span className="text-[#03A9f4]">AI Assistant</span>
          </h1>

          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Welcome to the experimental AI Assistant powered by Google Gemini. Ask any questions about KICPAA ATQ subjects, monthly exam sessions, booking procedures, and fee schedules in Khmer or English.
          </p>

          {/* Quick status chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              <FaShieldHalved /> Gemini 3.6 Flash Active
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-medium text-sky-700 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300">
              <FaKey /> API Key Connected
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <FaRobot /> Bilingual (Khmer & English)
            </span>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              🧠 Smart Multi-Turn Chat
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Remembers your conversation context so you can ask natural follow-up questions.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              🇰🇭 🇬🇧 Bilingual Fluent
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Responds accurately in Khmer or English based on your input language.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              ⚡ Instant Fallback
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              If the API experiences network spikes, it automatically falls back to the verified FAQ database.
            </p>
          </div>
        </div>
      </main>

      {/* Floating Gemini AIBeta Chat Window */}
      <AIBeta isOpen={true} />
    </div>
  );
};

export default AIBetaPage;
