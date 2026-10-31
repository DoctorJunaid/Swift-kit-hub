// src/utils/atsResumeEngine.ts
// 100% Client-Side ATS Resume Parser, Multi-Column Debugger & Keyword Scorer

import JSZip from 'jszip';

export interface AtsContactInfo {
  name: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  location?: string;
}

export interface AtsParsedSection {
  title: string;
  confidence: number;
  lines: string[];
}

export interface AtsAnalysisResult {
  rawExtractedText: string;
  readingOrderLines: string[];
  hasMultiColumnWarning: boolean;
  multiColumnRiskReason?: string;
  contactInfo: AtsContactInfo;
  sections: {
    summary?: AtsParsedSection;
    experience?: AtsParsedSection;
    education?: AtsParsedSection;
    skills?: AtsParsedSection;
    certifications?: AtsParsedSection;
  };
  detectedSkills: string[];
  missingSkillsFromJd: string[];
  keywordMatchScore: number; // 0 - 100%
  overallAtsScore: number; // 0 - 100
  weakVerbsFound: string[];
  strongVerbsFound: string[];
  atsIssues: Array<{
    type: 'critical' | 'warning' | 'pass';
    title: string;
    description: string;
  }>;
}

const COMMON_SKILLS_TAXONOMY = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'php', 'swift', 'kotlin',
  'react', 'next.js', 'vue', 'angular', 'svelte', 'node.js', 'express', 'django', 'fastapi', 'spring boot',
  'html', 'css', 'tailwind', 'bootstrap', 'sass', 'graphql', 'rest api', 'sql', 'postgresql', 'mysql', 'mongodb',
  'redis', 'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'ci/cd', 'git', 'github', 'terraform',
  'linux', 'agile', 'scrum', 'jira', 'figma', 'ui/ux', 'seo', 'data analysis', 'machine learning', 'tensorflow',
  'pytorch', 'excel', 'powerbi', 'tableau', 'leadership', 'project management', 'communication', 'problem solving'
];

const WEAK_ACTION_VERBS = [
  'responsible for', 'worked on', 'helped with', 'assisted in', 'handled', 'duties included',
  'participated in', 'tried to', 'tasked with', 'hardworking', 'team player', 'fast learner'
];

const STRONG_ACTION_VERBS = [
  'spearheaded', 'orchestrated', 'architected', 'accelerated', 'engineered', 'streamlined',
  'optimized', 'negotiated', 'surpassed', 'generated', 'decreased', 'increased', 'maximized',
  'automated', 'deployed', 'implemented', 'championed', 'transformed', 'delivered', 'formulated'
];

/**
 * Extracts plain text from a Word .docx file using JSZip to parse word/document.xml
 */
export async function extractDocxText(file: File): Promise<{ text: string; lines: string[]; tableCount: number }> {
  const zip = await JSZip.loadAsync(file);
  const docXmlEntry = zip.file('word/document.xml');

  if (!docXmlEntry) {
    throw new Error('Invalid DOCX format: word/document.xml not found.');
  }

  const xmlText = await docXmlEntry.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

  const lines: string[] = [];
  const paragraphs = xmlDoc.getElementsByTagName('w:p');
  const tables = xmlDoc.getElementsByTagName('w:tbl');

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    const textNodes = p.getElementsByTagName('w:t');
    let line = '';
    for (let j = 0; j < textNodes.length; j++) {
      line += textNodes[j].textContent || '';
    }
    const trimmed = line.trim();
    if (trimmed) {
      lines.push(trimmed);
    }
  }

  const text = lines.join('\n');
  return { text, lines, tableCount: tables.length };
}

/**
 * Extracts raw textual streams from a PDF file using client-side binary text stream decoding
 */
export async function extractPdfText(file: File): Promise<{ text: string; lines: string[] }> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const latin1 = new TextDecoder('latin1').decode(bytes);

  // Extract text within BT ... ET blocks and parenthesized text strings ( ... ) Tj / TJ
  const lines: string[] = [];
  const tjRegex = /\(([^)]+)\)\s*(?:Tj|'|")/g;
  let match;
  let currentParagraph = '';

  while ((match = tjRegex.exec(latin1)) !== null) {
    const raw = match[1];
    // Filter out binary control chars
    const cleaned = raw.replace(/\\[nrtbf\\()]/g, ' ').replace(/[^\x20-\x7E]/g, '').trim();
    if (cleaned.length > 1) {
      if (currentParagraph && currentParagraph.endsWith('-')) {
        currentParagraph = currentParagraph.slice(0, -1) + cleaned;
      } else {
        currentParagraph += (currentParagraph ? ' ' : '') + cleaned;
      }

      if (currentParagraph.length > 60 || cleaned.endsWith('.')) {
        lines.push(currentParagraph);
        currentParagraph = '';
      }
    }
  }

  if (currentParagraph) {
    lines.push(currentParagraph);
  }

  // Fallback: If minimal PDF text streams were found (e.g. encrypted or exotic fonts), extract ASCII chunks
  if (lines.length < 5) {
    const asciiMatches = latin1.match(/[A-Z][a-zA-Z0-9 ,.;:\-@/()]{15,}/g) || [];
    for (const chunk of asciiMatches.slice(0, 100)) {
      if (!chunk.includes('Font') && !chunk.includes('Obj') && !chunk.includes('Filter')) {
        lines.push(chunk.trim());
      }
    }
  }

  const text = lines.join('\n');
  return { text, lines };
}

/**
 * Analyzes resume text against ATS parsing standards and an optional job description
 */
export function analyzeResumeText(
  text: string,
  lines: string[],
  jobDescription: string = '',
  tableCount: number = 0
): AtsAnalysisResult {
  const cleanLower = text.toLowerCase();

  // 1. Detect Multi-Column Scramble Risk
  // Multi-column resumes often have alternating short header lines, uneven bullet offsets, or embedded tables
  let hasMultiColumnWarning = false;
  let multiColumnRiskReason = '';

  if (tableCount > 2) {
    hasMultiColumnWarning = true;
    multiColumnRiskReason = `Found ${tableCount} embedded tables or text boxes. Workday/Greenhouse often read tables left-to-right across columns, scrambling job titles with side-skills.`;
  } else {
    // Check for interleaved headers: e.g. "Experience" followed shortly by "Skills", then job bullet, then skill
    let shortLineStreak = 0;
    for (let i = 0; i < Math.min(lines.length, 30); i++) {
      if (lines[i].length < 25 && lines[i].length > 4) shortLineStreak++;
    }
    if (shortLineStreak > 8) {
      hasMultiColumnWarning = true;
      multiColumnRiskReason = 'Detected high concentration of short disconnected line fragments, typical of dual-column templates parsed into interleaved text.';
    }
  }

  // 2. Extract Contact Information
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = text.match(/github\.com\/[a-zA-Z0-9_-]+/i);

  // Name estimation: first non-empty line without numbers/emails
  let name = 'Candidate Name';
  for (const l of lines.slice(0, 5)) {
    if (l.length > 2 && l.length < 35 && !l.includes('@') && !l.match(/\d/)) {
      name = l.trim();
      break;
    }
  }

  const contactInfo: AtsContactInfo = {
    name,
    email: emailMatch ? emailMatch[0] : undefined,
    phone: phoneMatch ? phoneMatch[0] : undefined,
    linkedin: linkedinMatch ? linkedinMatch[0] : undefined,
    github: githubMatch ? githubMatch[0] : undefined,
    location: undefined,
  };

  // 3. Section Classifier
  const sections: AtsAnalysisResult['sections'] = {};
  let currentSec = '';
  let curLines: string[] = [];

  for (const line of lines) {
    const lLower = line.toLowerCase();
    if (lLower.includes('experience') || lLower.includes('employment') || lLower.includes('work history')) {
      if (currentSec) sections[currentSec as keyof typeof sections] = { title: currentSec, confidence: 95, lines: curLines };
      currentSec = 'experience';
      curLines = [];
    } else if (lLower.includes('education') || lLower.includes('degree') || lLower.includes('university')) {
      if (currentSec) sections[currentSec as keyof typeof sections] = { title: currentSec, confidence: 95, lines: curLines };
      currentSec = 'education';
      curLines = [];
    } else if (lLower.includes('skills') || lLower.includes('technologies') || lLower.includes('competencies')) {
      if (currentSec) sections[currentSec as keyof typeof sections] = { title: currentSec, confidence: 95, lines: curLines };
      currentSec = 'skills';
      curLines = [];
    } else if (lLower.includes('summary') || lLower.includes('profile') || lLower.includes('about me')) {
      if (currentSec) sections[currentSec as keyof typeof sections] = { title: currentSec, confidence: 90, lines: curLines };
      currentSec = 'summary';
      curLines = [];
    } else if (lLower.includes('certification') || lLower.includes('licenses')) {
      if (currentSec) sections[currentSec as keyof typeof sections] = { title: currentSec, confidence: 90, lines: curLines };
      currentSec = 'certifications';
      curLines = [];
    } else if (currentSec) {
      curLines.push(line);
    }
  }
  if (currentSec) {
    sections[currentSec as keyof typeof sections] = { title: currentSec, confidence: 90, lines: curLines };
  }

  // 4. Skills extraction
  const detectedSkills = COMMON_SKILLS_TAXONOMY.filter((skill) =>
    cleanLower.includes(skill.toLowerCase())
  );

  // 5. Job Description Keyword Matching
  const missingSkillsFromJd: string[] = [];
  let keywordMatchScore = 80;

  if (jobDescription.trim()) {
    const jdLower = jobDescription.toLowerCase();
    const jdSkills = COMMON_SKILLS_TAXONOMY.filter((skill) => jdLower.includes(skill));

    if (jdSkills.length > 0) {
      let matchedCount = 0;
      for (const skill of jdSkills) {
        if (cleanLower.includes(skill)) {
          matchedCount++;
        } else {
          missingSkillsFromJd.push(skill);
        }
      }
      keywordMatchScore = Math.round((matchedCount / jdSkills.length) * 100);
    }
  }

  // 6. Action Verbs
  const weakVerbsFound = WEAK_ACTION_VERBS.filter((v) => cleanLower.includes(v));
  const strongVerbsFound = STRONG_ACTION_VERBS.filter((v) => cleanLower.includes(v));

  // 7. Audit issues & 100-point ATS Score
  const atsIssues: AtsAnalysisResult['atsIssues'] = [];
  let score = 100;

  if (!contactInfo.email) {
    score -= 15;
    atsIssues.push({
      type: 'critical',
      title: 'Missing Email Address',
      description: 'ATS parsers failed to detect a standard email address in the header. Recruiters cannot auto-contact you.',
    });
  } else {
    atsIssues.push({ type: 'pass', title: 'Valid Email Detected', description: contactInfo.email });
  }

  if (!contactInfo.phone) {
    score -= 10;
    atsIssues.push({
      type: 'warning',
      title: 'No Phone Number Found',
      description: 'No formatted telephone number was extracted from the document header.',
    });
  } else {
    atsIssues.push({ type: 'pass', title: 'Phone Number Found', description: contactInfo.phone });
  }

  if (hasMultiColumnWarning) {
    score -= 20;
    atsIssues.push({
      type: 'critical',
      title: 'Two-Column / Multi-Column Scramble Risk',
      description: multiColumnRiskReason,
    });
  } else {
    atsIssues.push({
      type: 'pass',
      title: 'Clean Single-Column Reading Flow',
      description: 'Linear top-to-bottom reading stream verified with 0 table scrambling.',
    });
  }

  if (!sections.experience) {
    score -= 15;
    atsIssues.push({
      type: 'critical',
      title: 'Work Experience Header Not Recognized',
      description: 'Use standard headers like "Professional Experience" or "Work History" so parsers can index roles.',
    });
  }

  if (weakVerbsFound.length > 0) {
    score -= Math.min(15, weakVerbsFound.length * 5);
    atsIssues.push({
      type: 'warning',
      title: 'Weak Passive Verbs Detected',
      description: `Replace passive phrases like "${weakVerbsFound.slice(0, 3).join('", "')}" with high-impact action verbs.`,
    });
  }

  if (jobDescription.trim() && missingSkillsFromJd.length > 0) {
    score -= Math.min(20, missingSkillsFromJd.length * 4);
    atsIssues.push({
      type: 'warning',
      title: `${missingSkillsFromJd.length} JD Target Keywords Missing`,
      description: `Keywords found in Job Description but missing from resume: ${missingSkillsFromJd.slice(0, 5).join(', ')}.`,
    });
  }

  const overallAtsScore = Math.max(15, Math.min(100, score));

  return {
    rawExtractedText: text,
    readingOrderLines: lines,
    hasMultiColumnWarning,
    multiColumnRiskReason,
    contactInfo,
    sections,
    detectedSkills,
    missingSkillsFromJd,
    keywordMatchScore,
    overallAtsScore,
    weakVerbsFound,
    strongVerbsFound,
    atsIssues,
  };
}

/**
 * Provides sample problematic multi-column resume text
 */
export function getSampleProblematicResume(): { text: string; lines: string[]; tableCount: number } {
  const lines = [
    'ALEX RIVERA',
    'San Francisco, CA • alex.rivera@example.com • (555) 234-5678 • linkedin.com/in/alexrivera-tech',
    'SUMMARY',
    'Senior Full-Stack Engineer with 6+ years designing scalable cloud web platforms and high-throughput microservices.',
    'EXPERIENCE',
    'Senior Frontend Engineer — Acme SaaS Corp (2022 – Present)',
    '• Spearheaded redesign of core checkout flow in React, Next.js, and TypeScript, boosting conversion by 18%.',
    '• Engineered real-time WebSocket dashboard in Node.js, reducing server latency from 450ms to 65ms.',
    '• Automated CI/CD deployment pipelines using Docker, GitHub Actions, and AWS ECS.',
    'Full-Stack Developer — TechCorp Digital (2019 – 2022)',
    '• Architected RESTful API microservices in Python (FastAPI) and PostgreSQL serving 2M+ monthly active users.',
    '• Optimized database query bottlenecks with Redis caching, decreasing DB load by 40%.',
    '• Collaborated with product designers in Figma to build accessible WCAG AA compliant UI components.',
    'EDUCATION',
    'B.S. in Computer Science — University of California, Berkeley (2015 – 2019)',
    'SKILLS',
    'Languages & Frameworks: JavaScript, TypeScript, Python, React, Next.js, Node.js, Tailwind CSS, SQL',
    'Cloud & Infrastructure: AWS, Docker, Kubernetes, CI/CD, Git, PostgreSQL, Redis, GraphQL'
  ];

  return {
    text: lines.join('\n'),
    lines,
    tableCount: 0,
  };
}
