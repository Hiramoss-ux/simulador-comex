const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 42;
const TOP_Y = 790;
const BOTTOM_Y = 54;

function escapePdfText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/\r?\n/g, ' ');
}

function normalizeAscii(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function wrapText(text, maxChars = 90) {
  const source = normalizeAscii(text).trim();
  if (!source) return [''];

  const words = source.split(/\s+/);
  const lines = [];
  let current = '';

  words.forEach(word => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });

  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function money(value, currency = '') {
  const formatted = Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency ? `${currency} ${formatted}` : formatted;
}

function createTextCommand({ text, x = MARGIN_X, y, size = 10, bold = false }) {
  return [
    'BT',
    `/${bold ? 'F2' : 'F1'} ${size} Tf`,
    `${x.toFixed(2)} ${y.toFixed(2)} Td`,
    `(${escapePdfText(normalizeAscii(text))}) Tj`,
    'ET',
  ].join('\n');
}

function createLineCommand(y, x1 = MARGIN_X, x2 = PAGE_WIDTH - MARGIN_X) {
  return `${x1.toFixed(2)} ${y.toFixed(2)} m ${x2.toFixed(2)} ${y.toFixed(2)} l S`;
}

function buildElements({ title, subtitle, metadata = [], sections = [], tables = [], notes = [] }) {
  const elements = [
    { type: 'text', text: title, size: 18, bold: true, gapAfter: 12 },
  ];

  if (subtitle) {
    elements.push({ type: 'text', text: subtitle, size: 10, gapAfter: 10 });
  }

  elements.push({ type: 'line', gapAfter: 14 });

  if (metadata.length) {
    metadata.forEach(item => {
      elements.push({ type: 'text', text: `${item.label}: ${item.value || '-'}`, size: 9, gapAfter: 4 });
    });
    elements.push({ type: 'spacer', height: 8 });
  }

  sections.forEach(section => {
    elements.push({ type: 'heading', text: section.title });
    (section.rows || []).forEach(row => {
      elements.push({ type: 'text', text: `${row.label}: ${row.value || '-'}`, size: 9, gapAfter: 4 });
    });
    if (section.text) {
      wrapText(section.text, 92).forEach(line => {
        elements.push({ type: 'text', text: line, size: 9, gapAfter: 4 });
      });
    }
    elements.push({ type: 'spacer', height: 8 });
  });

  tables.forEach(table => {
    elements.push({ type: 'heading', text: table.title });
    elements.push({
      type: 'tableRow',
      columns: table.columns.map(column => column.label),
      widths: table.columns.map(column => column.width || 20),
      bold: true,
    });
    (table.rows || []).forEach(row => {
      elements.push({
        type: 'tableRow',
        columns: table.columns.map(column => row[column.key] ?? ''),
        widths: table.columns.map(column => column.width || 20),
      });
    });
    elements.push({ type: 'spacer', height: 8 });
  });

  if (notes.length) {
    elements.push({ type: 'heading', text: 'Observacoes' });
    notes.forEach(note => {
      wrapText(note, 92).forEach(line => {
        elements.push({ type: 'text', text: line, size: 8, gapAfter: 4 });
      });
    });
  }

  return elements;
}

function renderPages(elements) {
  const pages = [];
  let commands = [];
  let y = TOP_Y;

  const newPage = () => {
    if (commands.length) pages.push(commands.join('\n'));
    commands = [];
    y = TOP_Y;
  };

  const ensureSpace = (height) => {
    if (y - height < BOTTOM_Y) newPage();
  };

  elements.forEach(element => {
    if (element.type === 'spacer') {
      ensureSpace(element.height);
      y -= element.height;
      return;
    }

    if (element.type === 'line') {
      ensureSpace(12);
      commands.push(createLineCommand(y));
      y -= element.gapAfter || 10;
      return;
    }

    if (element.type === 'heading') {
      ensureSpace(24);
      commands.push(createTextCommand({ text: element.text, y, size: 12, bold: true }));
      y -= 16;
      commands.push(createLineCommand(y + 6));
      return;
    }

    if (element.type === 'tableRow') {
      ensureSpace(14);
      let x = MARGIN_X;
      element.columns.forEach((value, index) => {
        const width = element.widths[index] || 18;
        const text = normalizeAscii(value).slice(0, width);
        commands.push(createTextCommand({ text, x, y, size: 8, bold: Boolean(element.bold) }));
        x += width * 5.2;
      });
      y -= 13;
      return;
    }

    const wrapped = wrapText(element.text, element.size >= 14 ? 58 : 94);
    wrapped.forEach(line => {
      ensureSpace((element.size || 10) + 8);
      commands.push(createTextCommand({
        text: line,
        y,
        size: element.size || 10,
        bold: Boolean(element.bold),
      }));
      y -= (element.size || 10) + 4;
    });
    y -= element.gapAfter || 0;
  });

  if (commands.length) pages.push(commands.join('\n'));
  return pages.length ? pages : [''];
}

function buildPdf(contentPages) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${contentPages.map((_, index) => `${3 + index * 2} 0 R`).join(' ')}] /Count ${contentPages.length} >>`,
  ];

  contentPages.forEach((content, index) => {
    const pageObjectNumber = 3 + index * 2;
    const contentObjectNumber = pageObjectNumber + 1;
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> /F2 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> >> >> /Contents ${contentObjectNumber} 0 R >>`);
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(offset => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return pdf;
}

export function exportSimplePdf(definition) {
  const elements = buildElements(definition);
  const pages = renderPages(elements);
  const pdf = buildPdf(pages);
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = definition.filename || 'documento.pdf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const pdfFormatters = {
  money,
};
