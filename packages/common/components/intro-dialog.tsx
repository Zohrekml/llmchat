import { useUser } from '@clerk/nextjs';
import { Badge, cn, Dialog, DialogContent } from '@repo/ui';
import { IconCircleCheckFilled } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Logo } from './logo';
export const IntroDialog = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { isSignedIn } = useUser();

    useEffect(() => {
        const hasSeenIntro = localStorage.getItem('hasSeenIntro');
        if (!hasSeenIntro) {
            setIsOpen(true);
        }
    }, []);

    const handleClose = () => {
        localStorage.setItem('hasSeenIntro', 'true');
        setIsOpen(false);
    };

    const icon = (
        <IconCircleCheckFilled className="text-muted-foreground/50 mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full" />
    );

    const points = [
        {
            icon,
            text: `**حریم خصوصی**: تاریخچه گفتگوهای شما هرگز از دستگاهتان خارج نمی‌شود.`,
        },
        {
            icon,
            text: `**متن‌باز**: کاملاً شفاف و قابل تغییر. به‌راحتی می‌توانید خودتان آن را راه‌اندازی کنید.`,
        },
        {
            icon,
            text: `**مناسب پژوهش**: از قابلیت‌های جستجوی وب، جستجوی حرفه‌ای و پژوهش عمیق بهره ببرید.`,
        },
        {
            icon,
            text: `**پشتیبانی گسترده از مدل‌ها**: سازگار با تمام ارائه‌دهندگان اصلی مدل‌های هوش مصنوعی.`,
        },
        {
            icon,
            text: `**کلید API شخصی (BYOK)**: از کلید API خودتان برای گفتگوی نامحدود استفاده کنید.`,
        },
        {
            icon,
            text: `**سازگاری با MCP**: به هر سرور یا ابزار MCP متصل شوید (به‌زودی).`,
        },
        {
            icon,
            text: `**ردیابی مصرف**: بدون پرداخت هزینه، میزان مصرف مدل‌های خود را زیر نظر داشته باشید (به‌زودی).`,
        },
    ];

    if (isSignedIn) {
        return null;
    }

    return (
        <Dialog
            open={isOpen}
            onOpenChange={open => {
                if (open) {
                    setIsOpen(true);
                } else {
                    handleClose();
                }
            }}
        >
            <DialogContent
                ariaTitle="معرفی"
                className="flex max-w-[420px] flex-col gap-0 overflow-hidden p-0"
            >
                <div className="flex flex-col gap-8 p-5">
                    <div className="flex flex-col gap-2">
                        <div
                            className={cn(
                                'flex h-8 w-full cursor-pointer items-center justify-start gap-1.5 '
                            )}
                        >
                            <Logo className="text-brand size-5" />
                            <p className="font-vazirmatn text-foreground text-lg font-bold tracking-wide">
                                هم‌مسیر
                            </p>
                            <Badge variant="secondary" className="bg-brand/10 text-brand rounded-full">
                                <span className="text-xs font-medium">مشاوره‌ی فعال</span>
                            </Badge>
                        </div>
                        <p className="text-base font-semibold">مشاور شغلی هوشمند</p>
                    </div>

                    <div className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold">مزایای کلیدی:</h3>

                        <div className="flex flex-col items-start gap-1.5">
                            {points.map((point, index) => (
                                <div key={index} className="flex-inline flex items-start gap-2">
                                    {point.icon}
                                    <ReactMarkdown
                                        className="text-sm"
                                        components={{
                                            p: ({ children }) => (
                                                <p className="text-muted-foreground text-sm">
                                                    {children}
                                                </p>
                                            ),
                                            strong: ({ children }) => (
                                                <span className="text-sm font-semibold">
                                                    {children}
                                                </span>
                                            ),
                                        }}
                                    >
                                        {point.text}
                                    </ReactMarkdown>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
