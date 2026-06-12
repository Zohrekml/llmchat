import { ClerkProvider } from '@clerk/nextjs';
import { RootLayout } from '@repo/common/components';
import { ReactQueryProvider, RootProvider } from '@repo/common/context';
import { TooltipProvider, cn } from '@repo/ui';
import { GeistMono } from 'geist/font/mono';
import type { Viewport } from 'next';
import { Metadata } from 'next';
import { Bricolage_Grotesque } from 'next/font/google';
import localFont from 'next/font/local';
import { ThemeProvider } from 'next-themes';
import { ClerkKeylessPromptHider } from './clerk-keyless-prompt-hider';

const bricolage = Bricolage_Grotesque({
    subsets: ['latin'],
    variable: '--font-bricolage',
});

const vazirmatn = localFont({
    src: [
        {
            path: './Vazirmatn-Arabic.woff2',
            weight: '100 900',
            style: 'normal',
        },
        {
            path: './Vazirmatn-Latin.woff2',
            weight: '100 900',
            style: 'normal',
        },
    ],
    variable: '--font-vazirmatn',
});

import './globals.css';

export const metadata: Metadata = {
    title: 'هم‌مسیر | مشاور شغلی هوشمند',
    description:
        'پژوهشی عمیق و مبتنی بر هوش مصنوعی را همراه با گردش‌کارهای هوشمند و طیف گسترده‌ای از مدل‌ها برای بهره‌وری پیشرفته تجربه کنید.',
    keywords: 'چت هوش مصنوعی, مدل زبانی, حریم خصوصی, رابط کاربری ساده, ollama, chatgpt',
    authors: [{ name: 'Trendy design', url: 'https://trendy.design' }],
    creator: 'Trendy design',
    publisher: 'Trendy design',
    openGraph: {
        title: 'llmchat.co - عمیق‌تر پژوهش کنید با ابزارهای پژوهشی و گردش‌کارهای هوشمند مبتنی بر هوش مصنوعی',
        siteName: 'llmchat.co',
        description:
            'پژوهشی عمیق و مبتنی بر هوش مصنوعی را همراه با گردش‌کارهای هوشمند و طیف گسترده‌ای از مدل‌ها برای بهره‌وری پیشرفته تجربه کنید.',
        url: 'https://llmchat.co',
        type: 'website',
        locale: 'fa_IR',
        images: [
            {
                url: 'https://llmchat.co/og-image.jpg',
                width: 1200,
                height: 630,
                alt: 'پیش‌نمایش LLMChat',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'llmchat.co - عمیق‌تر پژوهش کنید با ابزارهای پژوهشی و گردش‌کارهای هوشمند مبتنی بر هوش مصنوعی',
        site: 'llmchat.co',
        creator: '@llmchat_co',
        description:
            'پژوهشی عمیق و مبتنی بر هوش مصنوعی را همراه با گردش‌کارهای هوشمند و طیف گسترده‌ای از مدل‌ها برای بهره‌وری پیشرفته تجربه کنید.',
        images: ['https://llmchat.co/twitter-image.jpg'],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    alternates: {
        canonical: 'https://llmchat.co',
    },
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
};

const inter = localFont({
    src: './InterVariable.woff2',
    variable: '--font-inter',
});

const clash = localFont({
    src: './ClashGrotesk-Variable.woff2',
    variable: '--font-clash',
});

export default function ParentLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="fa"
            dir="rtl"
            className={cn(
                GeistMono.variable,
                inter.variable,
                clash.variable,
                bricolage.variable,
                vazirmatn.variable
            )}
            suppressHydrationWarning
        >
            <head>
                <link rel="icon" href="/favicon.ico" sizes="any" />

                {/* <script
                    crossOrigin="anonymous"
                    src="//unpkg.com/react-scan/dist/auto.global.js"
                ></script> */}
            </head>
            <body>
                {/* <PostHogProvider> */}
                <ClerkProvider>
                    <ClerkKeylessPromptHider />
                    <RootProvider>
                        <ThemeProvider
                            attribute="class"
                            defaultTheme="light"
                            enableSystem
                            disableTransitionOnChange
                        >
                            <TooltipProvider>
                                <ReactQueryProvider>
                                    <RootLayout>{children}</RootLayout>
                                </ReactQueryProvider>
                            </TooltipProvider>
                        </ThemeProvider>
                    </RootProvider>
                </ClerkProvider>
                {/* </PostHogProvider> */}
            </body>
        </html>
    );
}
