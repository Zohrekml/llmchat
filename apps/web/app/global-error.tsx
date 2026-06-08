'use client';

import * as Sentry from '@sentry/nextjs';
import Error from 'next/error';
import { useEffect } from 'react';

export default function GlobalError({ error }: { error: Error }) {
    useEffect(() => {
        if (process.env.NODE_ENV === 'production') {
            Sentry.captureException(error);
        }
    }, [error]);

    return (
        <html>
            <body>
                <div className="flex h-screen w-screen flex-col items-center justify-center bg-emerald-50">
                    <div className="flex w-[300px] flex-col gap-2">
                        <p className="text-base">اوه! مشکلی پیش آمد.</p>
                        <p className="text-brand text-sm">
                            به نظر می‌رسد با خطایی غیرمنتظره مواجه شدیم. لطفاً صفحه را تازه‌سازی
                            کنید یا بعداً دوباره تلاش کنید. اگر مشکل ادامه داشت، می‌توانید با{' '}
                            <a href="mailto:hello@llmchat.com">تیم پشتیبانی تماس بگیرید</a>.
                        </p>
                    </div>
                </div>
            </body>
        </html>
    );
}
