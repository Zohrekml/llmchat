import { useResumeUpload } from '@repo/common/hooks';
import { Button, Tooltip } from '@repo/ui';
import { IconFileCv, IconLoader2 } from '@tabler/icons-react';
import { ChangeEvent, FC } from 'react';

export type TResumeUpload = {
    id: string;
    onExtracted: (text: string) => void;
};

const RESUME_FILE_ACCEPT =
    '.pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain';

export const ResumeUpload: FC<TResumeUpload> = ({ id, onExtracted }) => {
    const { extractResumeText, isExtracting } = useResumeUpload();

    const handleFileSelect = () => {
        document.getElementById(id)?.click();
    };

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';

        const text = await extractResumeText(file);
        if (text) {
            onExtracted(text);
        }
    };

    return (
        <>
            <input
                type="file"
                id={id}
                accept={RESUME_FILE_ACCEPT}
                className="hidden"
                onChange={handleFileChange}
            />
            <Tooltip content="تحلیل رزومه">
                <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={handleFileSelect}
                    disabled={isExtracting}
                >
                    {isExtracting ? (
                        <IconLoader2 size={16} strokeWidth={2} className="animate-spin" />
                    ) : (
                        <IconFileCv size={16} strokeWidth={2} />
                    )}
                </Button>
            </Tooltip>
        </>
    );
};
