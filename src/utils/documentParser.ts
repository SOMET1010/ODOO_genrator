import mammoth from 'mammoth';

export async function parseDocument(file: File): Promise<string> {
  const fileType = file.name.split('.').pop()?.toLowerCase();

  if (fileType === 'pdf') {
    return await parsePDF(file);
  } else if (fileType === 'docx' || fileType === 'doc') {
    return await parseWord(file);
  } else if (fileType === 'txt') {
    return await parseText(file);
  } else {
    throw new Error('Format de fichier non supporté. Utilisez PDF, Word ou TXT.');
  }
}

async function parsePDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n';
    }

    return fullText;
  } catch (error) {
    console.error('Erreur lors de la lecture du PDF:', error);
    throw new Error('Impossible de lire le fichier PDF');
  }
}

async function parseWord(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error('Erreur lors de la lecture du Word:', error);
    throw new Error('Impossible de lire le fichier Word');
  }
}

async function parseText(file: File): Promise<string> {
  return await file.text();
}
