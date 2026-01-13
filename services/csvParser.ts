import { Email, EmailSource } from "../types";

export const parseCSV = async (file: File): Promise<Partial<Email>[]> => {
  const text = await file.text();
  const lines = text.split(/\r?\n/);
  
  if (lines.length < 2) return [];

  // specific parse function to handle quotes within CSV
  const parseLine = (line: string): string[] => {
    const result = [];
    let current = '';
    let inQuote = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuote = !inQuote;
      } else if (char === ',' && !inQuote) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result.map(s => s.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
  };

  const headers = parseLine(lines[0]).map(h => h.toLowerCase());
  
  // Identify column indices
  const subjectIdx = headers.findIndex(h => h.includes('subject'));
  const bodyIdx = headers.findIndex(h => h.includes('body') || h.includes('content') || h.includes('description'));
  const fromIdx = headers.findIndex(h => h.includes('from'));
  const dateIdx = headers.findIndex(h => h.includes('sent') || h.includes('date') || h.includes('received'));

  const emails: Partial<Email>[] = [];

  // Limit to first 50 lines to prevent browser freeze in demo
  const linesToProcess = lines.slice(1, 51); 

  for (const line of linesToProcess) {
    if (!line.trim()) continue;
    
    const columns = parseLine(line);
    
    // Outlook CSV often creates very short bodies or stores them in 'Body'. 
    // If body is missing, we try to use subject as fallback or generic text.
    const subject = subjectIdx > -1 ? columns[subjectIdx] : 'No Subject';
    const body = bodyIdx > -1 ? columns[bodyIdx] : subject; 
    const fromRaw = fromIdx > -1 ? columns[fromIdx] : 'Unknown Sender';
    const dateRaw = dateIdx > -1 ? columns[dateIdx] : new Date().toISOString();

    if (!subject && !body) continue;

    emails.push({
      subject: subject || '(No Subject)',
      body: body || 'No content provided in export.',
      from: fromRaw,
      fromName: fromRaw.split('<')[0].trim() || fromRaw,
      receivedAt: new Date(dateRaw),
      source: EmailSource.OUTLOOK, // Default to Outlook for CSV imports
      isRead: true,
    });
  }

  return emails;
};