import { jsPDF } from 'jspdf';
import {
  QuestionBankItem,
  SamplePaper,
  SscChapter,
  SscSubject,
  StudyMedium,
} from '../types/ssc';

const DEVANAGARI_RE = /[\u0900-\u097F]/;

interface PdfLine {
  text: string;
  variant: 'title' | 'heading' | 'subheading' | 'body' | 'bullet' | 'gap';
}

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  let cursorY = y;
  for (const line of lines) {
    if (cursorY > 278) {
      doc.addPage();
      cursorY = 20;
    }
    doc.text(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

/**
 * Fallback high-DPI HTML5 canvas renderer for scripts containing Devanagari (Marathi/Hindi),
 * because jsPDF's built-in Helvetica font only encodes Latin/WinAnsi glyphs.
 */
function exportUnicodeCanvasPdf(
  headerTitle: string,
  headerSubtitle: string,
  lines: PdfLine[],
  filename: string
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidthMm = doc.internal.pageSize.getWidth();
  const pageHeightMm = doc.internal.pageSize.getHeight();

  const canvasW = 1240;
  const canvasH = Math.round((canvasW * pageHeightMm) / pageWidthMm); // ~1754px for A4
  const padX = 72;
  const maxTextW = canvasW - padX * 2;
  const bottomLimit = canvasH - 72;

  const createPageCanvas = (isFirstPage: boolean): [HTMLCanvasElement, CanvasRenderingContext2D, number] => {
    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasW, canvasH);

    if (isFirstPage) {
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(0, 0, canvasW, 136);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 32px "Noto Sans Devanagari", "Kohinoor Devanagari", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(headerTitle, padX, 58);
      ctx.font = '400 22px "Noto Sans Devanagari", "Kohinoor Devanagari", "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#E0F2FE';
      ctx.fillText(headerSubtitle, padX, 102);
      return [canvas, ctx, 190];
    }

    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(headerTitle, padX, 52);
    return [canvas, ctx, 96];
  };

  let [canvas, ctx, y] = createPageCanvas(true);
  let pageCount = 0;

  const commitCanvasPage = () => {
    if (pageCount > 0) doc.addPage();
    const imgData = canvas.toDataURL('image/png');
    doc.addImage(imgData, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
    pageCount += 1;
  };

  const wrapCanvasLines = (text: string, font: string, width: number): string[] => {
    ctx.font = font;
    const words = text.split(/\s+/);
    const out: string[] = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= width) {
        current = candidate;
      } else {
        if (current) out.push(current);
        current = word;
      }
    }
    if (current) out.push(current);
    return out.length ? out : [''];
  };

  for (const item of lines) {
    if (item.variant === 'gap') {
      y += 18;
      continue;
    }

    let font = '400 22px "Noto Sans Devanagari", "Kohinoor Devanagari", "Plus Jakarta Sans", sans-serif';
    let color = '#1E293B';
    let lineH = 34;
    let indent = 0;

    if (item.variant === 'title') {
      font = '700 30px "Noto Sans Devanagari", "Kohinoor Devanagari", "Plus Jakarta Sans", sans-serif';
      color = '#0F172A';
      lineH = 42;
    } else if (item.variant === 'heading') {
      font = '700 25px "Noto Sans Devanagari", "Kohinoor Devanagari", "Plus Jakarta Sans", sans-serif';
      color = '#1E3A8A';
      lineH = 38;
    } else if (item.variant === 'subheading') {
      font = '700 22px "Noto Sans Devanagari", "Kohinoor Devanagari", "Plus Jakarta Sans", sans-serif';
      color = '#0F172A';
      lineH = 34;
    } else if (item.variant === 'bullet') {
      indent = 20;
    }

    const wrapped = wrapCanvasLines(item.text, font, maxTextW - indent);
    for (const line of wrapped) {
      if (y + lineH > bottomLimit) {
        commitCanvasPage();
        [canvas, ctx, y] = createPageCanvas(false);
      }
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.fillText(line, padX + indent, y);
      y += lineH;
    }
  }

  commitCanvasPage();
  doc.save(filename);
}

export function downloadSamplePaperPdf(
  paper: SamplePaper,
  subjectName: string,
  questions: QuestionBankItem[]
): void {
  const combinedText = [
    paper.title,
    paper.description,
    subjectName,
    ...questions.flatMap((q) => [
      q.question,
      q.chapterTitle,
      q.solution,
      ...(q.options || []),
    ]),
  ].join(' ');

  const slug = paper.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'ssc-paper';

  if (DEVANAGARI_RE.test(combinedText)) {
    const lines: PdfLine[] = [
      { text: paper.title, variant: 'title' },
      {
        text: `Duration: ${paper.durationMinutes} min  |  Max Marks: ${paper.totalMarks}  |  Questions: ${questions.length}`,
        variant: 'body',
      },
    ];
    if (paper.description) lines.push({ text: paper.description, variant: 'body' });
    lines.push({ text: '', variant: 'gap' });

    questions.forEach((q, idx) => {
      lines.push({
        text: `Q${idx + 1}. [${q.marks} Mark${q.marks > 1 ? 's' : ''} · ${q.chapterTitle}] ${q.question}`,
        variant: 'subheading',
      });
      if (q.kind === 'mcq' && q.options) {
        q.options.forEach((opt, optIdx) => {
          lines.push({
            text: `(${String.fromCharCode(65 + optIdx)}) ${opt}`,
            variant: 'bullet',
          });
        });
      }
      lines.push({ text: '', variant: 'gap' });
    });

    lines.push({ text: `Answer Key & Solutions — ${paper.title}`, variant: 'heading' });
    questions.forEach((q, idx) => {
      const ansBadge =
        q.kind === 'mcq' && q.options && typeof q.correctOptionIndex === 'number'
          ? `Ans (${String.fromCharCode(65 + q.correctOptionIndex)}): ${q.options[q.correctOptionIndex]}`
          : `Solution (${q.marks} Marks):`;
      lines.push({ text: `Q${idx + 1}. ${ansBadge}`, variant: 'subheading' });
      lines.push({ text: q.solution, variant: 'bullet' });
      lines.push({ text: '', variant: 'gap' });
    });

    exportUnicodeCanvasPdf(
      'StudySprint · Maharashtra SSC Class 10',
      `${subjectName} · ${paper.yearLabel} · Difficulty: ${paper.difficulty}`,
      lines,
      `${slug}-studysprint.pdf`
    );
    return;
  }

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - 28;

  // Header
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('StudySprint · Maharashtra SSC Class 10', 14, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${subjectName} · ${paper.yearLabel} · Difficulty: ${paper.difficulty}`, 14, 20);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  let y = addWrappedText(doc, paper.title, 14, 38, maxWidth, 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  y = addWrappedText(
    doc,
    `Duration: ${paper.durationMinutes} min  |  Max Marks: ${paper.totalMarks}  |  Questions: ${questions.length}`,
    14,
    y + 2,
    maxWidth,
    5
  );
  if (paper.description) {
    y = addWrappedText(doc, paper.description, 14, y + 2, maxWidth, 5);
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(14, y + 2, pageWidth - 14, y + 2);
  y += 9;

  // Questions
  doc.setTextColor(15, 23, 42);
  questions.forEach((q, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    y = addWrappedText(
      doc,
      `Q${idx + 1}. [${q.marks} Mark${q.marks > 1 ? 's' : ''} · ${q.chapterTitle}] ${q.question}`,
      14,
      y,
      maxWidth,
      5.5
    );

    if (q.kind === 'mcq' && q.options) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.8);
      q.options.forEach((opt, optIdx) => {
        const label = String.fromCharCode(65 + optIdx);
        y = addWrappedText(doc, `   (${label}) ${opt}`, 16, y + 0.5, maxWidth - 4, 4.8);
      });
    }
    y += 4;
  });

  // Answer Key Page
  doc.addPage();
  doc.setFillColor(109, 40, 217);
  doc.rect(0, 0, pageWidth, 20, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Answer Key & Solutions — ${paper.title}`, 14, 13);

  doc.setTextColor(15, 23, 42);
  let ay = 30;
  questions.forEach((q, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    const ansBadge =
      q.kind === 'mcq' && q.options && typeof q.correctOptionIndex === 'number'
        ? `Ans (${String.fromCharCode(65 + q.correctOptionIndex)}): ${q.options[q.correctOptionIndex]}`
        : `Solution (${q.marks} Marks):`;
    ay = addWrappedText(doc, `Q${idx + 1}. ${ansBadge}`, 14, ay, maxWidth, 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    ay = addWrappedText(doc, q.solution, 16, ay + 0.5, maxWidth - 4, 4.8);
    ay += 4;
  });

  doc.save(`${slug}-studysprint.pdf`);
}

export function downloadChapterNotesPdf(
  subject: SscSubject,
  chapter: SscChapter,
  medium: StudyMedium = 'english'
): void {
  const title = medium === 'marathi' ? chapter.titleMr : chapter.title;
  const summary = medium === 'marathi' ? chapter.summaryMr : chapter.summary;
  const keyPoints = medium === 'marathi' ? chapter.keyPointsMr : chapter.keyPoints;
  const subjName = medium === 'marathi' ? subject.nameMr : subject.name;

  const combinedText = [
    subjName,
    title,
    summary,
    ...keyPoints,
    ...chapter.textbookQA.flatMap((qa) => [qa.question, qa.answer]),
    ...chapter.importantQuestions,
  ].join(' ');

  const slug = chapter.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'ssc-notes';

  if (DEVANAGARI_RE.test(combinedText)) {
    const lines: PdfLine[] = [
      { text: title, variant: 'title' },
      { text: '', variant: 'gap' },
      {
        text: medium === 'marathi' ? 'प्रकरण सारांश (Chapter Summary)' : 'Chapter Summary',
        variant: 'heading',
      },
      { text: summary, variant: 'body' },
      { text: '', variant: 'gap' },
    ];

    if (keyPoints.length > 0) {
      lines.push({
        text:
          medium === 'marathi'
            ? 'महत्त्वाचे मुद्दे व सूत्रे (Key Points)'
            : 'Key Points & Formulas',
        variant: 'heading',
      });
      keyPoints.forEach((pt) => lines.push({ text: `• ${pt}`, variant: 'bullet' }));
      lines.push({ text: '', variant: 'gap' });
    }

    if (chapter.textbookQA.length > 0) {
      lines.push({ text: 'Textbook Q&A Highlights', variant: 'heading' });
      chapter.textbookQA.forEach((qa, idx) => {
        lines.push({ text: `Q${idx + 1}. ${qa.question}`, variant: 'subheading' });
        lines.push({ text: `Ans: ${qa.answer}`, variant: 'bullet' });
      });
      lines.push({ text: '', variant: 'gap' });
    }

    if (chapter.importantQuestions.length > 0) {
      lines.push({ text: 'Important Board Questions', variant: 'heading' });
      chapter.importantQuestions.forEach((q, idx) => {
        lines.push({ text: `${idx + 1}. ${q}`, variant: 'bullet' });
      });
    }

    exportUnicodeCanvasPdf(
      `StudySprint SSC Class 10 · ${subjName}`,
      `Board Code: ${subject.boardCode}  |  Difficulty: ${chapter.difficulty}`,
      lines,
      `${slug}-notes.pdf`
    );
    return;
  }

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - 28;

  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`StudySprint SSC Class 10 · ${subject.name}`, 14, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Board Code: ${subject.boardCode}  |  Difficulty: ${chapter.difficulty}`, 14, 19);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  let y = addWrappedText(doc, chapter.title, 14, 36, maxWidth, 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  y = addWrappedText(doc, 'Chapter Summary', 14, y + 4, maxWidth, 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  y = addWrappedText(doc, chapter.summary, 14, y + 1, maxWidth, 5.2);

  if (chapter.keyPoints.length > 0) {
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    y = addWrappedText(doc, 'Key Points & Formulas', 14, y, maxWidth, 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    chapter.keyPoints.forEach((pt) => {
      y = addWrappedText(doc, `• ${pt}`, 16, y + 1, maxWidth - 4, 5);
    });
  }

  if (chapter.textbookQA.length > 0) {
    y += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    y = addWrappedText(doc, 'Textbook Q&A Highlights', 14, y, maxWidth, 5.5);
    chapter.textbookQA.forEach((qa, idx) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      y = addWrappedText(doc, `Q${idx + 1}. ${qa.question}`, 14, y + 2, maxWidth, 5);
      doc.setFont('helvetica', 'normal');
      y = addWrappedText(doc, `Ans: ${qa.answer}`, 16, y + 1, maxWidth - 4, 5);
    });
  }

  if (chapter.importantQuestions.length > 0) {
    y += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    y = addWrappedText(doc, 'Important Board Questions', 14, y, maxWidth, 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    chapter.importantQuestions.forEach((q, idx) => {
      y = addWrappedText(doc, `${idx + 1}. ${q}`, 16, y + 1, maxWidth - 4, 5);
    });
  }

  doc.save(`${slug}-notes.pdf`);
}
