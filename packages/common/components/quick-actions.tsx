import { useChatStore } from '@repo/common/store';
import { Button } from '@repo/ui';
import { Editor } from '@tiptap/react';
import { Compass, FileSearch, Github, Linkedin, Mic, type LucideIcon } from 'lucide-react';

export type TQuickAction = {
    label: string;
    message: string;
    icon: LucideIcon;
};

export const quickActions: TQuickAction[] = [
    {
        label: 'بررسی رزومه',
        message: 'میخوام رزومه منو بررسی کنی و بهم فیدبک بدی',
        icon: FileSearch,
    },
    {
        label: 'آمادگی مصاحبه',
        message: 'میخوام برای مصاحبه‌ آماده بشم',
        icon: Mic,
    },
    {
        label: 'مسیر شغلی',
        message: 'نمیدونم چه مسیر شغلی‌ای انتخاب کنم، کمکم کن',
        icon: Compass,
    },
    {
        label: 'پورتفولیو GitHub',
        message: 'چه پروژه‌هایی بسازم تا گیت‌هابم قوی بشه؟',
        icon: Github,
    },
    {
        label: 'پروفایل لینکدین',
        message: 'میخوام پروفایل لینکدینم رو حرفه‌ای کنم',
        icon: Linkedin,
    },
];

export const QuickActions = ({ sendMessage }: { sendMessage: () => void }) => {
    const editor: Editor | undefined = useChatStore(state => state.editor);

    const handleActionClick = (message: string) => {
        console.log('quick action clicked', { editor, message });
        if (!editor) return;
        editor.commands.clearContent();
        editor.commands.insertContent(message);
        console.log('editor text after insert', editor.getText());
        sendMessage();
    };

    if (!editor) return null;

    return (
        <div className="animate-fade-in mb-8 flex w-full flex-nowrap justify-center gap-2 overflow-x-auto p-6 duration-[1000ms]">
            {quickActions.map((action, index) => (
                <Button
                    key={index}
                    variant="bordered"
                    rounded="full"
                    size="sm"
                    onClick={() => handleActionClick(action.message)}
                >
                    <action.icon size={16} className="text-muted-foreground" />
                    {action.label}
                </Button>
            ))}
        </div>
    );
};
