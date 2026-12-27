import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const mdPath = path.join(rootDir, 'Tieng_Anh_3_Kho_Hoc_Lieu_20_Units.md');
const outPath = path.join(rootDir, 'src', 'data', 'curriculum.json');

const UNIT_META = {
  1: { emoji: '👋', color: 'sky' },
  2: { emoji: '🏷️', color: 'indigo' },
  3: { emoji: '🤝', color: 'violet' },
  4: { emoji: '🎂', color: 'pink' },
  5: { emoji: '👫', color: 'rose' },
  6: { emoji: '🏫', color: 'amber' },
  7: { emoji: '📚', color: 'orange' },
  8: { emoji: '✏️', color: 'emerald' },
  9: { emoji: '🎨', color: 'teal' },
  10: { emoji: '🏸', color: 'cyan' },
  11: { emoji: '👨‍👩‍👧‍👦', color: 'rose' },
  12: { emoji: '🏡', color: 'amber' },
  13: { emoji: '📖', color: 'sky' },
  14: { emoji: '🛋️', color: 'indigo' },
  15: { emoji: '🧸', color: 'pink' },
  16: { emoji: '🐶', color: 'emerald' },
  17: { emoji: '🪁', color: 'orange' },
  18: { emoji: '🎵', color: 'violet' },
  19: { emoji: '☀️', color: 'cyan' },
  20: { emoji: '🗺️', color: 'teal' },
};

const REVIEW_META = {
  1: { emoji: '🐱', units: [1, 2, 3, 4, 5], book: 1 },
  2: { emoji: '🎒', units: [6, 7, 8, 9, 10], book: 1 },
  3: { emoji: '🏠', units: [11, 12, 13, 14, 15], book: 2 },
  4: { emoji: '🌈', units: [16, 17, 18, 19, 20], book: 2 },
};

function cleanBold(str) {
  return str.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]*)`/g, '$1').trim();
}

function cleanTtsWord(word) {
  const w = word.trim();
  if (/^A\s*[–-]\s*Z$/i.test(w)) {
    return 'A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z.';
  }
  return w
    .replace(/\s*→\s*/g, ', ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTtsChant(raw) {
  return raw
    .split('\n')
    .map((line) => line.replace(/\(.*?(Lặp|nhịp).*?\)/gi, '').trim())
    .filter(Boolean)
    .map((line) => line.replace(/\s*—\s*/g, '. '))
    .join('\n');
}

function parseTableRows(sectionText) {
  const lines = sectionText.split('\n');
  const rows = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) continue;
    const cells = trimmed
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim());
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    rows.push(cells);
  }
  // drop header row
  return rows.slice(1);
}

function parseDialogue(rawCell) {
  const parts = rawCell
    .split(/<br\s*\/?>/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length === 1 && parts[0].includes(' / ') && !/^[AB]:/.test(parts[0])) {
    return parts[0].split(' / ').map((text) => ({
      speaker: null,
      text: text.trim(),
    }));
  }

  return parts.map((line) => {
    const match = line.match(/^([A-Z]):\s*(.+)$/);
    if (match) {
      return { speaker: match[1], text: match[2].trim() };
    }
    return { speaker: null, text: line };
  });
}

function parseUnit(block) {
  const headerMatch = block.match(/^## Unit (\d+):\s*(.+?)\s*—\s*(.+)$/m);
  if (!headerMatch) throw new Error(`Cannot parse unit header:\n${block.slice(0, 120)}`);

  const id = Number(headerMatch[1]);
  const titleEn = headerMatch[2].trim();
  const titleVi = headerMatch[3].trim();
  const slug = `unit-${id}`;

  const textbookMatch = block.match(
    /Tiếng Anh 3\s*[–-]\s*Tập\s*(\d+)\s*\|\s*Chủ điểm:\s*\*(.+?)\*\s*\|\s*Trang\s*(.+)/
  );
  const book = textbookMatch ? Number(textbookMatch[1]) : id <= 10 ? 1 : 2;
  const theme = textbookMatch ? textbookMatch[2].trim() : '';
  const pages = textbookMatch ? textbookMatch[3].trim() : '';

  // Split by ### N.
  const subSections = {};
  const subParts = block.split(/^### /m).slice(1);
  for (const part of subParts) {
    const firstNewline = part.indexOf('\n');
    const heading = firstNewline === -1 ? part.trim() : part.slice(0, firstNewline).trim();
    const body = firstNewline === -1 ? '' : part.slice(firstNewline + 1).trim();
    const numMatch = heading.match(/^(\d+)\.\s*(.+)$/);
    if (numMatch) {
      subSections[Number(numMatch[1])] = { heading: numMatch[2].trim(), body };
    }
  }

  // 1. Objectives
  const objectives = (subSections[1]?.body || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2).trim());

  // 2. Vocabulary flashcards
  const vocabRows = parseTableRows(subSections[2]?.body || '');
  const vocabulary = vocabRows.map((cells) => {
    const word = cleanBold(cells[0] || '');
    const ipa = cleanBold(cells[1] || '');
    const meaning = (cells[2] || '').trim();
    const example = (cells[3] || '').trim();
    return {
      word,
      ttsWord: cleanTtsWord(word),
      ipa,
      meaning,
      example,
    };
  });

  // 3. Sentence patterns
  const patternRows = parseTableRows(subSections[3]?.body || '');
  const sentencePatterns = patternRows.map((cells) => ({
    pattern: cleanBold(cells[0] || ''),
    meaning: (cells[1] || '').trim(),
    dialogue: parseDialogue(cells[2] || ''),
  }));

  // 4. Phonics
  const phonicsLines = (subSections[4]?.body || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('- '));

  const phonicsItems = [];
  let phonicsTip = '';
  for (const line of phonicsLines) {
    if (line.includes('Mẹo lưu ý cho phụ huynh')) {
      phonicsTip = line.replace(/^-\s*\*\*Mẹo lưu ý cho phụ huynh:\*\*\s*/, '').trim();
    } else {
      const m = line.match(
        /^-\s*Âm\s*\*\*`([^`]+)`\*\*\s*→\s*\*\*([^*]+)\*\*\s*\(`([^`]+)`\)\s*—\s*\*([^*]+)\*/
      );
      if (m) {
        phonicsItems.push({
          sound: m[1].trim(),
          word: m[2].trim(),
          ipa: m[3].trim(),
          sentence: m[4].trim(),
        });
      }
    }
  }

  if (phonicsLines.length) {
    // Also clean inline backticks in phonicsTip
    phonicsTip = phonicsTip.replace(/`([^`]+)`/g, '“$1”');
  }
  const chantHeading = subSections[5]?.heading || '';
  const chantTitleMatch = chantHeading.match(/\((.+)\)$/);
  const chantTitle = chantTitleMatch ? chantTitleMatch[1].trim() : chantHeading;
  const chantCodeMatch = (subSections[5]?.body || '').match(/```(?:text)?\s*\n([\s\S]*?)```/);
  const chantLines = chantCodeMatch
    ? chantCodeMatch[1]
        .trim()
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    : [];
  const chantTtsText = cleanTtsChant(chantLines.join('\n'));

  // 6. Mini-Quiz
  const quizBody = subSections[6]?.body || '';
  const quizBlocks = quizBody.split(/^(?=\d+\.\s+\*\*)/m).filter((b) => /^\d+\.\s+\*\*/.test(b.trim()));
  const quiz = quizBlocks.map((qb) => {
    const qMatch = qb.match(/^(\d+)\.\s+\*\*(.+?)\*\*/m);
    const options = [];
    const optRegex = /^\s*-\s+([A-C])\.\s+(.+)$/gm;
    let om;
    while ((om = optRegex.exec(qb)) !== null) {
      options.push({ key: om[1], text: om[2].trim() });
    }
    const ansMatch = qb.match(/\*\*Đáp án đúng:\*\*\s*`([A-C])`\s*—\s*\*Giải thích:\*\s*(.+)$/m);
    return {
      id: qMatch ? Number(qMatch[1]) : 0,
      question: qMatch ? qMatch[2].trim() : '',
      options,
      answer: ansMatch ? ansMatch[1].trim() : 'A',
      explanation: ansMatch ? ansMatch[2].trim() : '',
    };
  });

  // 7. Parent Guide & AI Prompt
  const parentBody = subSections[7]?.body || '';
  const parentSteps = parentBody
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2).replace(/`([^`]+)`/g, '“$1”').trim());

  const quoteLines = parentBody
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('> '))
    .map((l) => l.slice(2).trim())
    .filter((l) => !l.includes('Mẫu lệnh luyện nói AI'));
  const aiPrompt = quoteLines
    .join(' ')
    .replace(/^["""]|["""]$/g, '')
    .trim();

  const meta = UNIT_META[id] || { emoji: '📘', color: 'sky' };

  return {
    id,
    slug,
    route: `/${slug}`,
    book,
    theme,
    pages,
    titleEn,
    titleVi,
    emoji: meta.emoji,
    color: meta.color,
    objectives,
    vocabulary,
    sentencePatterns,
    phonics: {
      items: phonicsItems,
      tip: phonicsTip,
    },
    chant: {
      title: chantTitle,
      lines: chantLines,
      ttsText: chantTtsText,
    },
    quiz,
    parentGuide: {
      steps: parentSteps,
      aiPrompt,
    },
  };
}

function parseReview(block) {
  const headerMatch = block.match(/^## Review (\d+):\s*(.+)$/m);
  if (!headerMatch) throw new Error(`Cannot parse review header:\n${block.slice(0, 120)}`);

  const id = Number(headerMatch[1]);
  const title = headerMatch[2].trim();
  const slug = `review-${id}`;

  const sgkMatch = block.match(/\*\*SGK:\*\*\s*(.+)$/m);
  const storyMatch = block.match(/\*\*Truyện ngắn ôn tập:\*\*\s*\*(.+?)\*/m);
  const focusMatch = block.match(/\*\*Trọng tâm:\*\*\s*(.+)$/m);

  const checklist = [];
  const checkRegex = /^\s*-\s*\[\s*\]\s*(.+?):\s*(.+)$/gm;
  let cm;
  while ((cm = checkRegex.exec(block)) !== null) {
    const label = cm[1].trim();
    const rawDetail = cm[2].trim();
    const phrases = [];
    const codeRegex = /`([^`]+)`/g;
    let pm;
    while ((pm = codeRegex.exec(rawDetail)) !== null) {
      phrases.push(pm[1].trim());
    }
    checklist.push({
      label,
      detail: rawDetail.replace(/`/g, ''),
      phrases,
    });
  }

  const meta = REVIEW_META[id] || { emoji: '🌟', units: [], book: id <= 2 ? 1 : 2 };

  return {
    id,
    slug,
    route: `/${slug}`,
    title,
    book: meta.book,
    emoji: meta.emoji,
    units: meta.units,
    textbookInfo: sgkMatch ? sgkMatch[1].trim() : '',
    story: storyMatch ? storyMatch[1].trim() : '',
    focus: focusMatch ? focusMatch[1].replace(/`([^`]+)`/g, '“$1”').trim() : '',
    checklist,
  };
}

function main() {
  const md = fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');
  const sections = md.split(/^(?=## (?:Unit \d+|Review \d+):)/m).slice(1);

  const units = [];
  const reviews = [];

  for (const raw of sections) {
    const block = raw.replace(/\n---\s*$/, '').trim();
    if (block.startsWith('## Unit ')) {
      units.push(parseUnit(block));
    } else if (block.startsWith('## Review ')) {
      reviews.push(parseReview(block));
    }
  }

  units.sort((a, b) => a.id - b.id);
  reviews.sort((a, b) => a.id - b.id);

  // Strict validation
  if (units.length !== 20) throw new Error(`Expected 20 units, got ${units.length}`);
  if (reviews.length !== 4) throw new Error(`Expected 4 reviews, got ${reviews.length}`);

  for (const u of units) {
    if (u.objectives.length === 0) throw new Error(`Unit ${u.id}: missing objectives`);
    if (u.vocabulary.length === 0) throw new Error(`Unit ${u.id}: missing vocabulary`);
    if (u.sentencePatterns.length === 0) throw new Error(`Unit ${u.id}: missing sentencePatterns`);
    if (u.phonics.items.length === 0) throw new Error(`Unit ${u.id}: missing phonics`);
    if (u.chant.lines.length === 0) throw new Error(`Unit ${u.id}: missing chant`);
    if (u.quiz.length !== 5) throw new Error(`Unit ${u.id}: expected 5 quiz questions, got ${u.quiz.length}`);
    if (u.parentGuide.steps.length === 0) throw new Error(`Unit ${u.id}: missing parentGuide steps`);
    if (!u.parentGuide.aiPrompt) throw new Error(`Unit ${u.id}: missing aiPrompt`);
  }

  for (const r of reviews) {
    if (r.checklist.length === 0) throw new Error(`Review ${r.id}: missing checklist`);
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const payload = {
    meta: {
      title: 'Kho Học Liệu Số Tiếng Anh Lớp 3',
      textbook: 'Tiếng Anh 3 - Sách Học Sinh (Tập 1 & Tập 2, NXB Giáo dục Việt Nam & Macmillan)',
      productionUrl: 'https://thu-tanhanhc.github.io/tienganh3/phuhuynh',
      totalUnits: units.length,
      totalReviews: reviews.length,
    },
    units,
    reviews,
  };

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');

  const vocabCount = units.reduce((acc, u) => acc + u.vocabulary.length, 0);
  const quizCount = units.reduce((acc, u) => acc + u.quiz.length, 0);
  console.log(
    `Parsed successfully: ${units.length} units, ${reviews.length} reviews, ${vocabCount} flashcards, ${quizCount} quiz questions -> ${outPath}`
  );
}

main();
