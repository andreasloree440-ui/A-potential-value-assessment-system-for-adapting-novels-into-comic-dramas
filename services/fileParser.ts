import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Initialize PDF worker
// We use a specific version matching the main library import to ensure compatibility
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.min.mjs';

export const parseDocument = async (file: File): Promise<string> => {
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  try {
    if (fileName.endsWith('.txt') || fileType === 'text/plain') {
      return await readTextFile(file);
    } else if (fileName.endsWith('.pdf') || fileType === 'application/pdf') {
      return await readPdfFile(file);
    } else if (fileName.endsWith('.docx') || fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return await readWordFile(file);
    } else {
      throw new Error('不支持的文件格式。请上传 .txt, .pdf, 或 .docx 文件');
    }
  } catch (error) {
    console.error("Error parsing file:", error);
    throw new Error(`文件读取失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

const readTextFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = (e) => reject(new Error("读取文本文件失败"));
    reader.readAsText(file);
  });
};

const readWordFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        if (!arrayBuffer) {
           reject(new Error("文件内容为空"));
           return;
        }
        const result = await mammoth.extractRawText({ arrayBuffer });
        resolve(result.value);
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = () => reject(new Error("读取 Word 文件失败"));
    reader.readAsArrayBuffer(file);
  });
};

const readPdfFile = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  
  // Load the PDF document
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  
  let fullText = '';
  
  // Iterate through each page
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    
    // Extract strings from text content
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(' ');
      
    fullText += pageText + '\n\n';
  }
  
  return fullText;
};