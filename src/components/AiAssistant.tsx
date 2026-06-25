import React, { useState } from "react";
import { Sparkles, Stethoscope, AlertCircle, RefreshCw, Send, CheckCircle2, User, ArrowRight, HelpCircle, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import { UserProfile } from "../types";

interface AiAssistantProps {
  user: UserProfile | null;
}

interface Condition {
  name: string;
  explanation: string;
  likelihood: "Low" | "Medium" | "High";
}

interface AnalysisResult {
  possibleConditions: Condition[];
  specialistRecommendation: string;
  suggestedQuestions: string[];
  selfCareAdvice: string[];
  aiNotice?: string;
  apiError?: string;
  notice?: string;
}

export default function AiAssistant({ user }: AiAssistantProps) {
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState(user?.dob ? calculateAge(user.dob).toString() : "30");
  const [gender, setGender] = useState(user?.gender || "Female");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function calculateAge(dobString: string): number {
    try {
      const birthDate = new Date(dobString);
      const today = new Date();
      let ageNum = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        ageNum--;
      }
      return ageNum > 0 ? ageNum : 30;
    } catch {
      return 30;
    }
  }

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms,
          patientAge: age,
          patientGender: gender,
        }),
      });

      if (!response.ok) {
        throw new Error("Symptom analyzer service returned an unexpected status code.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError("Unable to complete symptoms analysis. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const getLikelihoodBadgeColor = (level: "Low" | "Medium" | "High") => {
    switch (level) {
      case "High":
        return "bg-rose-50 text-rose-700 border-rose-150";
      case "Medium":
        return "bg-amber-50 text-amber-700 border-amber-150";
      case "Low":
      default:
        return "bg-emerald-50 text-emerald-700 border-emerald-150";
    }
  };

  return (
    <div className="space-y-6" id="ai-assistant-root">
      
      {/* Banner Card */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 pointer-events-none">
          <Sparkles className="w-80 h-80" />
        </div>
        
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-200 fill-blue-200 animate-pulse" />
            <span>AI Doctor Assistant</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">EHR Symptom Advisory Support</h2>
          <p className="text-blue-100 text-sm leading-relaxed">
            Describe your current physiological symptoms below. Powered by Google Gemini AI, our system provides secure, immediate preliminary clinical routing advice, matching specialist fields, and personalized self-care recommendations.
          </p>
        </div>
      </div>

      {/* Advisory Info Box */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex gap-3 text-xs text-slate-500 leading-relaxed" id="ai-disclaimer">
        <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-800">Clinical Disclaimer:</span> This assistant provides preliminary educational guidance based on symptoms and is strictly designed for medical routing and information support. It does NOT replace professional physical diagnostics, clinical testing, or emergency medical attention. If you are experiencing a severe medical emergency, please dial your local emergency services instantly.
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Symptoms Form */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm" id="symptoms-input-card">
          <form onSubmit={handleAnalyze} className="space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">Analyze New Symptoms</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider" htmlFor="ai-age">Patient Age</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    id="ai-age"
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-xl text-sm font-medium"
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider" htmlFor="ai-gender">Biological Gender</label>
                <select
                  id="ai-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-sm font-medium cursor-pointer h-10"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider" htmlFor="ai-symptoms">Symptom Description</label>
              <textarea
                id="ai-symptoms"
                rows={6}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                required
                placeholder="Describe what you are feeling in detail (e.g., 'Mild chest tightness after a short jog that went away with rest, paired with dry throat' or 'Persistent throbbing headache over temple area for the past 2 days, worse with bright lights')..."
                className="w-full p-4 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-2xl text-sm font-medium transition resize-none leading-relaxed"
              />
              <p className="text-[11px] text-slate-400">Describe the onset, intensity, and active physical locations of your sensations.</p>
            </div>

            <button
              type="submit"
              disabled={loading || !symptoms.trim()}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-100 cursor-pointer"
              id="analyze-symptoms-btn"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI Modeling in Progress...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit to Gemini Diagnostics</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Screen */}
        <div className="xl:col-span-7 space-y-6" id="ai-results-workspace">
          {loading && (
            <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-4 animate-pulse">
              <div className="p-4 bg-blue-50 rounded-full">
                <Stethoscope className="w-10 h-10 text-blue-600 animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-extrabold text-slate-800 text-base">Gemini Clinical Inference Active</h4>
                <p className="text-xs text-slate-500 max-w-sm">Generating medical-grade advisory suggestions. Reviewing pathology patterns, specialist mappings, and supportive advice protocols...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-150 text-rose-800 rounded-3xl p-6 flex gap-3 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Inference Connection Outage</p>
                <p className="text-xs text-rose-700">{error}</p>
              </div>
            </div>
          )}

          {!loading && !result && !error && (
            <div className="bg-white border border-slate-150 rounded-3xl p-10 text-center space-y-4 text-slate-400">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto border border-slate-100">
                <Sparkles className="w-8 h-8 text-slate-300" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-700 text-sm">Awaiting Symptoms Questionnaire</h4>
                <p className="text-xs max-w-xs mx-auto leading-relaxed">Your secure diagnostics analysis result and clinical routing suggestions will populate here after submission.</p>
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fadeIn" id="ai-analysis-output">
              
              {/* API Notice Warning Banner */}
              {result.aiNotice && (
                <div className="bg-blue-50/80 border border-blue-150 rounded-2xl p-4 flex gap-3 text-xs text-blue-800 leading-relaxed">
                  <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <span className="font-bold">System Upgrade Notice:</span> {result.aiNotice}
                  </div>
                </div>
              )}

              {/* Specialist Routing and Conditions */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                
                {/* Specialty Routing Header */}
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1 text-xs sm:text-sm">
                    <span className="text-[10px] font-extrabold text-blue-700 uppercase tracking-wider">Recommended Clinical Department</span>
                    <h4 className="text-lg font-extrabold text-blue-950 flex items-center gap-1.5">
                      <Stethoscope className="w-5 h-5 text-blue-600" />
                      <span>{result.specialistRecommendation} Clinic</span>
                    </h4>
                  </div>
                  <div className="p-3 bg-white rounded-xl shadow-sm border border-blue-100 shrink-0">
                    <ArrowRight className="w-5 h-5 text-blue-600" />
                  </div>
                </div>

                {/* Possible Conditions */}
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Possible Conditions to Discuss</h3>
                  
                  <div className="grid grid-cols-1 gap-3.5">
                    {result.possibleConditions?.map((cond, i) => (
                      <div key={i} className="border border-slate-100 rounded-2xl p-4 space-y-2 hover:border-slate-200 transition">
                        <div className="flex justify-between items-start gap-2 flex-wrap">
                          <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">{cond.name}</h4>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${getLikelihoodBadgeColor(cond.likelihood)}`}>
                            {cond.likelihood} Likelihood
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">{cond.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Questions & Self Care Tab Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Clinical Questions */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-indigo-500" />
                    <span>Questions for your Doctor</span>
                  </h4>
                  <ul className="space-y-3">
                    {result.suggestedQuestions?.map((q, idx) => (
                      <li key={idx} className="flex gap-2.5 text-xs text-slate-600 leading-relaxed items-start">
                        <span className="w-5 h-5 bg-indigo-50 text-indigo-600 font-bold text-[10px] rounded-full flex items-center justify-center shrink-0 mt-0.5">{idx + 1}</span>
                        <span className="font-medium">{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Supportive Care advice */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Immediate Supportive Care</span>
                  </h4>
                  <ul className="space-y-3">
                    {result.selfCareAdvice?.map((advice, idx) => (
                      <li key={idx} className="flex gap-2.5 text-xs text-slate-600 leading-relaxed items-start">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0 mt-2"></span>
                        <span className="font-medium">{advice}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
