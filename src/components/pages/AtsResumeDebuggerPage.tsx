import React, { useState, useRef, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  extractDocxText,
  extractPdfText,
  analyzeResumeText,
  getSampleProblematicResume,
  AtsAnalysisResult,
} from '../../utils/atsResumeEngine';
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Copy,
  Download,
  Sparkles,
  Search,
  Check,
  Layers,
  Award,
  Zap,
} from 'lucide-react';

interface AtsResumeDebuggerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const AtsResumeDebuggerPage: React.FC<AtsResumeDebuggerPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [resumeText, setResumeText] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [tableCount, setTableCount] = useState<number>(0);
  const [fileName, setFileName] = useState<string>('sample_resume.txt');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'stream' | 'scorecard' | 'skills' | 'clean-export'>('stream');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Run real-time ATS analysis
  const analysis: AtsAnalysisResult = useMemo(() => {
    const lines = resumeText.split(/\r?\n/).filter(Boolean);
    return analyzeResumeText(resumeText, lines, jobDescription, tableCount);
  }, [resumeText, jobDescription, tableCount]);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setFileName(file.name);
    try {
      if (file.name.endsWith('.docx')) {
        const { text, tableCount: tc } = await extractDocxText(file);
        setResumeText(text);
        setTableCount(tc);
      } else if (file.name.endsWith('.pdf')) {
        const { text } = await extractPdfText(file);
        setResumeText(text);
        setTableCount(0);
      } else {
        const text = await file.text();
        setResumeText(text);
        setTableCount(0);
      }
    } catch (err) {
      console.error('Failed to parse resume:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = () => {
    const sample = getSampleProblematicResume();
    setResumeText(sample.text);
    setFileName('software_engineer_two_column_resume.docx');
    setTableCount(3);
    setJobDescription(
      'We are looking for a Senior Full-Stack Engineer with strong experience in React, Next.js, TypeScript, Python, FastAPI, Docker, and AWS. Must have proven leadership skills and background with PostgreSQL and Redis.'
    );
  };

  const handleCopyCleanText = () => {
    navigator.clipboard.writeText(resumeText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Test Case:
        </span>
        <button
          type="button"
          onClick={handleLoadSample}
          className="text-xs px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Load Sample Tech Resume + Job Description
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          100% Local • Zero PII Uploaded
        </span>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="p-8 rounded-[24px] bg-white border-2 border-dashed border-[var(--line)] hover:border-[#FFC21A] transition-all cursor-pointer text-center group shadow-card"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <div className="w-14 h-14 rounded-2xl bg-amber-50 group-hover:bg-[#FFC21A]/20 flex items-center justify-center mx-auto mb-3 transition-colors">
          <Upload className="w-6 h-6 text-amber-600" />
        </div>

        <h3 className="text-base font-bold text-[var(--ink)] mb-1">
          Upload PDF or Word .DOCX Resume
        </h3>
        <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto mb-3">
          Simulates how Workday, Greenhouse, Taleo, and Lever extract raw text tokens and table streams.
        </p>

        <span className="text-[11px] font-mono text-[var(--ink-3)] bg-slate-100 px-2.5 py-1 rounded-md">
          Zero accounts • 100% Private local sandbox
        </span>
      </div>

      {/* Target Job Description */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
            Target Job Description (JD):
          </label>
          <span className="text-[10px] text-slate-500 font-mono">For Keyword Scorer</span>
        </div>

        <textarea
          rows={4}
          placeholder="Paste requirements, required skills, and responsibilities here to measure ATS keyword match rate..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          className="w-full text-xs font-medium p-3 rounded-xl border border-slate-200 bg-slate-50 leading-relaxed"
        />
      </div>

      {/* Extracted Contact Info Card */}
      {analysis.contactInfo && (
        <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-2">
          <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            Detected Contact Entities:
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Candidate Name</span>
              <span className="font-bold text-slate-900 truncate block">{analysis.contactInfo.name}</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Email Address</span>
              <span className="font-bold text-slate-900 truncate block">
                {analysis.contactInfo.email || '❌ Missing'}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Phone Number</span>
              <span className="font-bold text-slate-900 truncate block">
                {analysis.contactInfo.phone || '❌ Missing'}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">LinkedIn Profile</span>
              <span className="font-bold text-slate-900 truncate block">
                {analysis.contactInfo.linkedin ? '✓ Verified' : 'Not Found'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex border-b border-[var(--line)] gap-2 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('stream')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'stream'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Raw ATS Stream
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('scorecard')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'scorecard'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          ATS Audit Scorecard ({analysis.overallAtsScore}/100)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('skills')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'skills'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Keyword Match ({analysis.keywordMatchScore}%)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clean-export')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'clean-export'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          ATS Clean Exporter
        </button>
      </div>

      {!resumeText ? (
        <div className="p-12 rounded-[24px] bg-white border border-[var(--line)] shadow-card text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="font-display font-bold text-base text-[var(--ink)]">
            No Resume Analyzed Yet
          </h3>
          <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto">
            Upload your `.pdf` or `.docx` resume on the left or click the sample test button above to debug reading stream order and keyword density.
          </p>
        </div>
      ) : activeTab === 'stream' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          {/* Multi-Column Alert */}
          {analysis.hasMultiColumnWarning && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-xs">Two-Column Reading Order Risk Detected!</h4>
                <p className="text-[11px] mt-0.5 leading-relaxed opacity-90">
                  {analysis.multiColumnRiskReason}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink)]">
              Raw Text Stream (What the Recruiter ATS Reads):
            </span>
            <button
              type="button"
              onClick={handleCopyCleanText}
              className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
            >
              {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedText ? 'Copied Stream!' : 'Copy Raw Text'}
            </button>
          </div>

          <pre className="p-4 rounded-2xl bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed max-h-[500px] overflow-y-auto whitespace-pre-wrap shadow-inner border border-slate-800">
            {analysis.rawExtractedText}
          </pre>
        </div>
      ) : activeTab === 'scorecard' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-6">
          {/* Big Score Header */}
          <div className="p-5 rounded-2xl bg-slate-950 text-white flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Overall ATS Compatibility Score
              </span>
              <div className="font-display text-3xl font-extrabold mt-1">
                {analysis.overallAtsScore} / 100
              </div>
            </div>
            <div className="text-right text-xs text-slate-300">
              <div>Target: 85+ for Automated Screen</div>
              <div className="text-emerald-400 font-bold mt-0.5">
                {analysis.overallAtsScore >= 85 ? 'High Pass Probability' : 'Requires Structure Fixes'}
              </div>
            </div>
          </div>

          {/* Detailed Audit Checklist */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-[var(--ink)] uppercase">System Audit Checklist:</h4>
            {analysis.atsIssues.map((issue, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl border flex items-start gap-3 ${
                  issue.type === 'critical'
                    ? 'bg-rose-50 border-rose-200 text-rose-950'
                    : issue.type === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                }`}
              >
                {issue.type === 'critical' ? (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                ) : issue.type === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                )}

                <div>
                  <div className="text-xs font-bold">{issue.title}</div>
                  <div className="text-[11px] mt-0.5 opacity-90">{issue.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === 'skills' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <div>
              <h4 className="text-sm font-bold text-[var(--ink)]">Target Job Keyword Match</h4>
              <p className="text-xs text-[var(--ink-2)]">Based on comparison with entered Job Description</p>
            </div>
            <div className="font-display text-2xl font-bold text-amber-600">
              {analysis.keywordMatchScore}%
            </div>
          </div>

          {/* Missing Keywords Alert */}
          {analysis.missingSkillsFromJd.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-rose-700 uppercase">
                Missing Target Keywords ({analysis.missingSkillsFromJd.length}):
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {analysis.missingSkillsFromJd.map((s) => (
                  <span
                    key={s}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 border border-rose-200"
                  >
                    + {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Matched Skills */}
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-emerald-700 uppercase">
              Matched Skills Detected ({analysis.detectedSkills.length}):
            </h5>
            <div className="flex flex-wrap gap-1.5">
              {analysis.detectedSkills.map((s) => (
                <span
                  key={s}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200"
                >
                  ✓ {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Clean Exporter Tab */
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2">
            <div className="font-bold text-xs flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-600" /> Guaranteed Single-Column ATS Clean Output
            </div>
            <p className="text-[11px] leading-relaxed opacity-90">
              Copy this normalized plain-text format into Workday or Greenhouse application text boxes to guarantee zero text scramble or lost contact details.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCopyCleanText}
              className="text-xs font-bold px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedText ? 'Copied Clean Resume!' : 'Copy Clean Resume'}
            </button>
          </div>

          <textarea
            rows={14}
            readOnly
            value={analysis.rawExtractedText}
            className="w-full text-xs font-mono p-4 rounded-xl border border-slate-200 bg-slate-50 leading-relaxed shadow-inner"
          />
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => {
        setResumeText('');
        setJobDescription('');
      }}
      showModeToggle={false}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
