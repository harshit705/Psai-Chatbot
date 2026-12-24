import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';

// Configure local PDF.js worker (served from frontend/public/pdf.worker.min.mjs)
if (pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL || ''}/pdf.worker.min.mjs`;
}

const MAX_EXTRACTED_CHARS = 12000;

function truncateText(text, maxChars = MAX_EXTRACTED_CHARS) {
  const cleaned = String(text || '').replace(/\r\n/g, '\n').trim();
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars)}\n\n...[Truncated at ${maxChars} chars to save tokens]`;
}

export async function parseDocumentFile(file) {
  const name = file.name || 'document';
  const ext = name.split('.').pop().toLowerCase();

  if (['txt', 'md', 'json', 'js', 'ts', 'jsx', 'tsx', 'py', 'css', 'html', 'sql'].includes(ext)) {
    const text = await file.text();
    return {
      fileName: name,
      fileType: ext.toUpperCase(),
      summary: `${name} (${(file.size / 1024).toFixed(1)} KB)`,
      text: truncateText(text),
    };
  }

  if (ext === 'csv') {
    const raw = await file.text();
    const parsed = Papa.parse(raw, { header: true, skipEmptyLines: true });
    const rows = parsed.data || [];
    const headers = parsed.meta?.fields || [];
    const previewRows = rows.slice(0, 60);
    const formatted = [
      `Columns (${headers.length}): ${headers.join(', ')}`,
      `Total Rows: ${rows.length} (showing first ${previewRows.length})`,
      JSON.stringify(previewRows, null, 2),
    ].join('\n');

    return {
      fileName: name,
      fileType: 'CSV',
      summary: `${name} · ${rows.length} rows, ${headers.length} columns`,
      text: truncateText(formatted),
    };
  }

  if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    const previewRows = rows.slice(0, 60);
    const formatted = [
      `Sheets: ${workbook.SheetNames.join(', ')} (reading "${sheetName}")`,
      `Total Rows: ${rows.length} (showing first ${previewRows.length})`,
      JSON.stringify(previewRows, null, 2),
    ].join('\n');

    return {
      fileName: name,
      fileType: 'EXCEL',
      summary: `${name} · ${workbook.SheetNames.length} sheet(s), ${rows.length} rows`,
      text: truncateText(formatted),
    };
  }

  if (ext === 'docx') {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return {
      fileName: name,
      fileType: 'DOCX',
      summary: `${name} (${(file.size / 1024).toFixed(1)} KB)`,
      text: truncateText(result.value),
    };
  }

  if (ext === 'pdf') {
    if (pdfjsLib.GlobalWorkerOptions) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `${window.location.origin}/pdf.worker.min.mjs`;
    }
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const totalPages = Math.min(pdf.numPages, 25);
    const pages = [];

    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items.map((item) => item.str).join(' ');
      pages.push(`[Page ${i}]\n${pageText}`);
    }

    return {
      fileName: name,
      fileType: 'PDF',
      summary: `${name} · ${pdf.numPages} page(s)`,
      text: truncateText(pages.join('\n\n')),
    };
  }

  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) {
    return {
      fileName: name,
      fileType: 'IMAGE',
      summary: `${name} (${(file.size / 1024).toFixed(1)} KB)`,
      text: `[Image attached: ${name}, ${(file.size / 1024).toFixed(1)} KB]`,
    };
  }

  throw new Error(`Unsupported file type ".${ext}". Supported: PDF, DOCX, CSV, XLSX, TXT, MD, JSON, images, and code files.`);
}
