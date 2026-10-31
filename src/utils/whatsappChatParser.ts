// src/utils/whatsappChatParser.ts
// 100% Client-Side WhatsApp Chat Export Parser & Media Unpacker

import JSZip from 'jszip';

export interface WhatsAppMessage {
  id: string;
  dateStr: string;
  timeStr: string;
  timestamp: number;
  sender: string;
  content: string;
  isSystem: boolean;
  isMedia: boolean;
  mediaFileName?: string;
  mediaBlobUrl?: string;
  mediaType?: 'image' | 'audio' | 'video' | 'document' | 'sticker';
}

export interface WhatsAppChatSummary {
  title: string;
  totalMessages: number;
  totalWords: number;
  totalMedia: number;
  participants: Array<{
    name: string;
    messageCount: number;
    wordCount: number;
    mediaCount: number;
    color: string;
  }>;
  startDate: string;
  endDate: string;
  messages: WhatsAppMessage[];
  hourlyActivity: number[]; // 24 hours
}

const PARTICIPANT_COLORS = [
  '#2563EB', // Blue
  '#059669', // Emerald
  '#D97706', // Amber
  '#7C3AED', // Purple
  '#DB2777', // Pink
  '#0891B2', // Cyan
  '#DC2626', // Red
  '#4F46E5', // Indigo
];

/**
 * Parses raw text from a WhatsApp export file
 */
export function parseWhatsAppRawText(
  rawText: string,
  mediaBlobs: Record<string, string> = {}
): WhatsAppChatSummary {
  const lines = rawText.split(/\r?\n/);
  const messages: WhatsAppMessage[] = [];
  const participantStats: Record<string, { messages: number; words: number; media: number }> = {};
  const hourlyActivity = new Array(24).fill(0);

  // Regex patterns:
  // iOS format: [DD/MM/YY, HH:MM:SS] or [MM/DD/YYYY, H:MM:SS AM/PM]
  const iosRegex = /^\[(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\]\s+([^:]+):\s+(.*)$/;
  // Android format: DD/MM/YYYY, HH:MM - Name: Message or MM/DD/YYYY, H:MM am - Name: Message
  const androidRegex = /^(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s*[-–]\s+([^:]+):\s+(.*)$/;
  // System messages (no colon after sender/info)
  const systemRegex = /^\[?(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\]?\s*[-–]?\s+(.*)$/;

  let currentMsg: WhatsAppMessage | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    let match = line.match(iosRegex) || line.match(androidRegex);

    if (match) {
      if (currentMsg) {
        messages.push(currentMsg);
      }

      const [, datePart, timePart, senderPart, contentPart] = match;
      const sender = senderPart.trim();
      const content = contentPart.trim();

      // Check for media attachment
      const isMedia =
        content.includes('<attached:') ||
        content.includes('(file attached)') ||
        content.includes('<Media omitted>') ||
        content.includes('image omitted') ||
        content.includes('video omitted') ||
        content.includes('audio omitted') ||
        content.includes('document omitted') ||
        content.includes('sticker omitted');

      // Attempt to extract attachment filename
      let mediaFileName: string | undefined;
      const fileMatch =
        content.match(/<attached:\s*([^>]+)>/) ||
        content.match(/([a-zA-Z0-9_\-\.\s]+\.(?:jpg|jpeg|png|webp|mp4|opus|m4a|mp3|pdf|doc|docx))\s+\(file attached\)/i);

      if (fileMatch) {
        mediaFileName = fileMatch[1].trim();
      }

      // Check if media blob exists in extracted ZIP
      let mediaBlobUrl: string | undefined;
      let mediaType: WhatsAppMessage['mediaType'];

      if (mediaFileName && mediaBlobs[mediaFileName]) {
        mediaBlobUrl = mediaBlobs[mediaFileName];
        const ext = mediaFileName.split('.').pop()?.toLowerCase();
        if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext || '')) mediaType = 'image';
        else if (['mp3', 'opus', 'm4a', 'wav', 'ogg'].includes(ext || '')) mediaType = 'audio';
        else if (['mp4', 'mov', 'webm'].includes(ext || '')) mediaType = 'video';
        else mediaType = 'document';
      }

      // Estimate hour for activity graph
      let hour = 12;
      const hourMatch = timePart.match(/(\d{1,2}):/);
      if (hourMatch) {
        let h = parseInt(hourMatch[1], 10);
        if (timePart.toLowerCase().includes('pm') && h < 12) h += 12;
        if (timePart.toLowerCase().includes('am') && h === 12) h = 0;
        if (h >= 0 && h < 24) hour = h;
      }
      hourlyActivity[hour] = (hourlyActivity[hour] || 0) + 1;

      // Stats
      if (!participantStats[sender]) {
        participantStats[sender] = { messages: 0, words: 0, media: 0 };
      }
      participantStats[sender].messages++;
      const words = content.split(/\s+/).filter(Boolean).length;
      participantStats[sender].words += words;
      if (isMedia) participantStats[sender].media++;

      currentMsg = {
        id: `msg-${messages.length}-${Date.now()}`,
        dateStr: datePart,
        timeStr: timePart,
        timestamp: Date.now(),
        sender,
        content,
        isSystem: false,
        isMedia,
        mediaFileName,
        mediaBlobUrl,
        mediaType,
      };
    } else {
      // Check for system notification or multiline continuation
      const sysMatch = line.match(systemRegex);
      if (sysMatch && (line.includes('end-to-end encrypted') || line.includes('security code changed') || line.includes('Messages and calls'))) {
        if (currentMsg) messages.push(currentMsg);
        currentMsg = {
          id: `sys-${messages.length}`,
          dateStr: sysMatch[1],
          timeStr: sysMatch[2],
          timestamp: Date.now(),
          sender: 'System',
          content: sysMatch[3],
          isSystem: true,
          isMedia: false,
        };
      } else if (currentMsg) {
        // Multiline message append
        currentMsg.content += '\n' + line;
        const words = line.split(/\s+/).filter(Boolean).length;
        if (participantStats[currentMsg.sender]) {
          participantStats[currentMsg.sender].words += words;
        }
      }
    }
  }

  if (currentMsg) {
    messages.push(currentMsg);
  }

  // Participants summary
  const participants = Object.keys(participantStats).map((name, idx) => ({
    name,
    messageCount: participantStats[name].messages,
    wordCount: participantStats[name].words,
    mediaCount: participantStats[name].media,
    color: PARTICIPANT_COLORS[idx % PARTICIPANT_COLORS.length],
  }));

  const totalMessages = messages.filter((m) => !m.isSystem).length;
  const totalWords = participants.reduce((acc, p) => acc + p.wordCount, 0);
  const totalMedia = messages.filter((m) => m.isMedia).length;

  const startDate = messages[0]?.dateStr || 'Unknown';
  const endDate = messages[messages.length - 1]?.dateStr || 'Unknown';

  const title =
    participants.length === 2
      ? `Chat: ${participants[0].name} & ${participants[1].name}`
      : participants.length > 2
      ? `Group: ${participants.map((p) => p.name).slice(0, 3).join(', ')}...`
      : 'WhatsApp Conversation';

  return {
    title,
    totalMessages,
    totalWords,
    totalMedia,
    participants,
    startDate,
    endDate,
    messages,
    hourlyActivity,
  };
}

/**
 * Reads a WhatsApp exported .zip file and extracts chat text and media attachments in-memory
 */
export async function parseWhatsAppZip(file: File): Promise<WhatsAppChatSummary> {
  const zip = await JSZip.loadAsync(file);
  const mediaBlobs: Record<string, string> = {};

  let chatTxtContent = '';

  // 1. Locate chat text file (often named _chat.txt, chat.txt, or WhatsApp Chat with ...)
  for (const [filename, zipEntry] of Object.entries(zip.files)) {
    if (zipEntry.dir) continue;

    if (filename.endsWith('.txt') && (filename.includes('chat') || filename.includes('Chat') || !chatTxtContent)) {
      chatTxtContent = await zipEntry.async('string');
    } else {
      // Store media attachments as object URLs
      const ext = filename.split('.').pop()?.toLowerCase();
      if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'opus', 'mp3', 'm4a', 'mp4', 'pdf'].includes(ext || '')) {
        const blob = await zipEntry.async('blob');
        const url = URL.createObjectURL(blob);
        // Save both full relative path and basename
        mediaBlobs[filename] = url;
        const base = filename.split('/').pop();
        if (base) mediaBlobs[base] = url;
      }
    }
  }

  if (!chatTxtContent) {
    throw new Error('Could not find a valid WhatsApp _chat.txt file inside the uploaded ZIP archive.');
  }

  return parseWhatsAppRawText(chatTxtContent, mediaBlobs);
}

/**
 * Creates sample conversation for instant trial without requiring file upload
 */
export function getSampleWhatsAppChat(): WhatsAppChatSummary {
  const sampleText = `[12/10/2026, 09:14:22] Alex Morgan: Morning Sarah! Did you review the revised supplier contract for the European shipment?
[12/10/2026, 09:16:05] Sarah Chen: Yes, reviewed the GPSR safety compliance clauses. We need the EU Responsible Person address stamped on the outer carton.
[12/10/2026, 09:17:30] Alex Morgan: Perfect. I am attaching the updated vector packaging proof.
[12/10/2026, 09:18:10] Alex Morgan: <attached: package_label_proof.jpg>
[12/10/2026, 09:20:44] Sarah Chen: Looks compliant with CE marking and WEEE disposal icons. What about the customs declaration?
[12/10/2026, 09:22:15] Alex Morgan: Customs broker confirmed clearance at Rotterdam port on Thursday. Delivery to warehouse is scheduled for Friday morning.
[12/10/2026, 09:25:00] Sarah Chen: Fantastic work! Let's lock in the purchase order and release payment.
[12/10/2026, 09:26:12] Alex Morgan: Payment initiated via wire transfer. Reference code: EUR-8849201.`;

  return parseWhatsAppRawText(sampleText, {
    'package_label_proof.jpg': 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  });
}
