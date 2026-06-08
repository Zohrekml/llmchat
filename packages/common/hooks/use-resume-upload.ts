import { useToast } from '@repo/ui';
import { useState } from 'react';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const PDF_MIME = 'application/pdf';
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const TXT_MIME = 'text/plain';

type ResumeFileKind = 'pdf' | 'docx' | 'txt';

const getResumeFileKind = (file: File): ResumeFileKind | undefined => {
    const name = file.name.toLowerCase();
    if (file.type === PDF_MIME || name.endsWith('.pdf')) return 'pdf';
    if (file.type === DOCX_MIME || name.endsWith('.docx')) return 'docx';
    if (file.type === TXT_MIME || name.endsWith('.txt')) return 'txt';
    return undefined;
};

const extractPdfText = async (file: File) => {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.js',
        import.meta.url
    ).toString();

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const pagesText: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        pagesText.push(content.items.map(item => ('str' in item ? item.str : '')).join(' '));
    }

    return pagesText.join('\n').trim();
};

const extractDocxText = async (file: File) => {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const { value } = await mammoth.extractRawText({ arrayBuffer });
    return value.trim();
};

const extractTxtText = async (file: File) => (await file.text()).trim();

export const useResumeUpload = () => {
    const { toast } = useToast();
    const [isExtracting, setIsExtracting] = useState(false);

    const extractResumeText = async (file?: File): Promise<string | undefined> => {
        if (!file) return;

        const kind = getResumeFileKind(file);
        if (!kind) {
            toast({
                title: 'فرمت نامعتبر',
                description: 'فقط فایل‌های PDF، DOCX و TXT پشتیبانی می‌شوند.',
                variant: 'destructive',
            });
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            toast({
                title: 'حجم فایل زیاد است',
                description: 'حجم فایل رزومه باید کمتر از ۱۰ مگابایت باشد.',
                variant: 'destructive',
            });
            return;
        }

        setIsExtracting(true);
        try {
            const text =
                kind === 'pdf'
                    ? await extractPdfText(file)
                    : kind === 'docx'
                      ? await extractDocxText(file)
                      : await extractTxtText(file);

            if (!text) {
                toast({
                    title: 'متنی پیدا نشد',
                    description: 'نتوانستیم متنی از این فایل استخراج کنیم.',
                    variant: 'destructive',
                });
                return;
            }

            return text;
        } catch (error) {
            toast({
                title: 'خطا در پردازش فایل',
                description: 'استخراج متن از فایل رزومه با مشکل مواجه شد.',
                variant: 'destructive',
            });
            return;
        } finally {
            setIsExtracting(false);
        }
    };

    return { extractResumeText, isExtracting };
};
