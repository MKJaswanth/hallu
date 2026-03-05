
import mammoth from 'mammoth';

export async function parseDocument(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = file.type;
  const name = file.name.toLowerCase();

  try {
    if (type === 'application/pdf' || name.endsWith('.pdf')) {
      const pdfModule = await import('pdf-parse');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pdf = (pdfModule as any).default || pdfModule;
      const data = await pdf(buffer);
      return data.text;

    } else if (
      type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
      name.endsWith('.docx')
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } else if (type === 'text/plain' || name.endsWith('.txt') || name.endsWith('.md')) {
        return buffer.toString('utf-8');
    } else {
      throw new Error(`Unsupported file type: ${type}`);
    }
  } catch (error) {
    console.error("Error parsing document:", error);
    throw new Error(`Failed to parse document: ${error instanceof Error ? error.message : String(error)}`);
  }
}
