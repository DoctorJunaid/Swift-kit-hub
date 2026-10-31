import React, { useState, useRef, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  parseWhatsAppRawText,
  parseWhatsAppZip,
  getSampleWhatsAppChat,
  WhatsAppChatSummary,
  WhatsAppMessage,
} from '../../utils/whatsappChatParser';
import {
  MessageSquare,
  Search,
  Calendar,
  Filter,
  Download,
  Upload,
  Printer,
  ShieldCheck,
  Image as ImageIcon,
  BarChart3,
  Users,
  Check,
  FileText,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface WhatsAppChatViewerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const WhatsAppChatViewerPage: React.FC<WhatsAppChatViewerPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [chatData, setChatData] = useState<WhatsAppChatSummary | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedParticipant, setSelectedParticipant] = useState<string>('all');
  const [bubbleTheme, setBubbleTheme] = useState<'ios' | 'android'>('ios');
  const [activeTab, setActiveTab] = useState<'chat' | 'stats' | 'media'>('chat');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      if (file.name.endsWith('.zip')) {
        const parsed = await parseWhatsAppZip(file);
        setChatData(parsed);
      } else {
        const text = await file.text();
        const parsed = parseWhatsAppRawText(text);
        setChatData(parsed);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to parse chat export file.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = () => {
    setErrorMsg(null);
    setChatData(getSampleWhatsAppChat());
  };

  const filteredMessages = useMemo(() => {
    if (!chatData) return [];
    return chatData.messages.filter((msg) => {
      if (selectedParticipant !== 'all' && msg.sender !== selectedParticipant) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          msg.content.toLowerCase().includes(q) ||
          msg.sender.toLowerCase().includes(q) ||
          msg.dateStr.includes(q)
        );
      }
      return true;
    });
  }, [chatData, selectedParticipant, searchQuery]);

  const handlePrintPdf = () => {
    window.print();
  };

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Quick Demo:
        </span>
        <button
          type="button"
          onClick={handleLoadSample}
          className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Load Commercial Contract Sample
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Zero Data Uploaded • Air-Gapped Local Parser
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
          accept=".txt,.zip"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <div className="w-14 h-14 rounded-2xl bg-emerald-50 group-hover:bg-[#FFC21A]/20 flex items-center justify-center mx-auto mb-3 transition-colors">
          <Upload className="w-6 h-6 text-emerald-600" />
        </div>

        <h3 className="text-base font-bold text-[var(--ink)] mb-1">
          Drop WhatsApp `_chat.txt` or `.zip` Archive
        </h3>
        <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto mb-3">
          ZIP files extract photos and voice note attachments automatically. 100% processed in local browser RAM.
        </p>

        <span className="text-[11px] font-mono text-[var(--ink-3)] bg-slate-100 px-2.5 py-1 rounded-md">
          Court-ready & Visa application legal exporter
        </span>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Filter and Search Controls */}
      {chatData && (
        <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
          <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
            Filter & Search Messages:
          </label>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search chat keywords, amounts, dates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-medium"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Filter by Participant:
            </label>
            <select
              value={selectedParticipant}
              onChange={(e) => setSelectedParticipant(e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50"
            >
              <option value="all">All Participants ({chatData.participants.length})</option>
              {chatData.participants.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name} ({p.messageCount} messages)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-[var(--ink)]">Bubble Styling:</span>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg text-xs font-bold">
              <button
                type="button"
                onClick={() => setBubbleTheme('ios')}
                className={`px-2.5 py-1 rounded-md ${bubbleTheme === 'ios' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'}`}
              >
                Apple iOS
              </button>
              <button
                type="button"
                onClick={() => setBubbleTheme('android')}
                className={`px-2.5 py-1 rounded-md ${bubbleTheme === 'android' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'}`}
              >
                Android
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5 text-[#FFC21A]" />
            Print / Save Legal PDF Report
          </button>
        </div>
      )}
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {chatData && (
        <div className="flex border-b border-[var(--line)] gap-2 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-[#111113] text-[#FFC21A]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Chat History ({filteredMessages.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-[#111113] text-[#FFC21A]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Analytics & Activity
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'media'
                ? 'bg-[#111113] text-[#FFC21A]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Media Gallery ({chatData.totalMedia})
          </button>
        </div>
      )}

      {!chatData ? (
        <div className="p-12 rounded-[24px] bg-white border border-[var(--line)] shadow-card text-center space-y-3">
          <MessageSquare className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="font-display font-bold text-base text-[var(--ink)]">
            No WhatsApp Chat Loaded
          </h3>
          <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto">
            Drop your exported `.txt` or `.zip` chat from WhatsApp, or click the sample contract button above to explore.
          </p>
        </div>
      ) : activeTab === 'chat' ? (
        <div className="p-4 sm:p-6 rounded-[24px] bg-[#EFEAE2] border border-[#DAD4C9] shadow-inner max-h-[700px] overflow-y-auto space-y-3">
          {/* Legal Header for Print */}
          <div className="hidden print:block mb-4 p-4 border border-black bg-white text-xs">
            <h2 className="font-bold text-sm">OFFICIAL CERTIFIED WHATSAPP COMMUNICATION RECORD</h2>
            <div>Conversation Title: {chatData.title}</div>
            <div>Date Range: {chatData.startDate} — {chatData.endDate}</div>
            <div>Total Message Count: {chatData.totalMessages}</div>
            <div>Security Verification: Client-Side Verified Parsing (0 Bytes Uploaded)</div>
          </div>

          {filteredMessages.map((msg, idx) => {
            if (msg.isSystem) {
              return (
                <div key={idx} className="flex justify-center my-2">
                  <span className="text-[10px] font-medium bg-amber-100/90 text-amber-900 px-3 py-1 rounded-lg border border-amber-200 max-w-md text-center shadow-2xs">
                    {msg.content}
                  </span>
                </div>
              );
            }

            const isRight = msg.sender === chatData.participants[0]?.name;

            return (
              <div
                key={idx}
                className={`flex flex-col ${isRight ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl shadow-xs relative text-xs leading-relaxed ${
                    isRight
                      ? bubbleTheme === 'ios'
                        ? 'bg-[#E7FFDB] text-slate-900 rounded-tr-xs'
                        : 'bg-[#DCF8C6] text-slate-900 rounded-tr-xs'
                      : 'bg-white text-slate-900 rounded-tl-xs'
                  }`}
                >
                  {/* Sender Name */}
                  <div
                    className="font-bold text-[11px] mb-0.5"
                    style={{
                      color:
                        chatData.participants.find((p) => p.name === msg.sender)?.color ||
                        '#2563EB',
                    }}
                  >
                    {msg.sender}
                  </div>

                  {/* Media Preview if attached */}
                  {msg.mediaBlobUrl && (
                    <div className="my-2 rounded-xl overflow-hidden max-h-48 bg-slate-100 border border-slate-200">
                      <img
                        src={msg.mediaBlobUrl}
                        alt="Attachment"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Text Content */}
                  <div className="whitespace-pre-wrap">{msg.content}</div>

                  {/* Time Stamp */}
                  <div className="text-[9px] text-slate-500 text-right mt-1 font-mono">
                    {msg.dateStr} • {msg.timeStr}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'stats' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-6">
          <h4 className="text-sm font-bold text-[var(--ink)]">Conversation Metrics & Activity</h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Messages</span>
              <span className="font-display font-bold text-lg text-slate-900">{chatData.totalMessages}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Words</span>
              <span className="font-display font-bold text-lg text-slate-900">{chatData.totalWords}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Media Files</span>
              <span className="font-display font-bold text-lg text-slate-900">{chatData.totalMedia}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Date Range</span>
              <span className="font-mono text-xs font-bold text-slate-900 block mt-1">
                {chatData.startDate}
              </span>
            </div>
          </div>

          {/* Participant Breakdown */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-[var(--ink)] uppercase">Participant Breakdown:</h5>
            <div className="space-y-2">
              {chatData.participants.map((p) => {
                const pct = Math.round((p.messageCount / (chatData.totalMessages || 1)) * 100);
                return (
                  <div key={p.name} className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span style={{ color: p.color }}>{p.name}</span>
                      <span>{p.messageCount} messages ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: p.color }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {p.wordCount} words • {p.mediaCount} media attachments
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Media Gallery Tab */
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <h4 className="text-sm font-bold text-[var(--ink)]">Attached Images & Media</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {chatData.messages
              .filter((m) => m.mediaBlobUrl)
              .map((m, idx) => (
                <div key={idx} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group relative">
                  <img
                    src={m.mediaBlobUrl}
                    alt="Media Attachment"
                    className="w-full h-32 object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="p-2 text-[10px] font-mono text-slate-600 bg-white truncate">
                    {m.mediaFileName || `Media_${idx + 1}`}
                  </div>
                </div>
              ))}
          </div>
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
        setChatData(null);
        setSearchQuery('');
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
