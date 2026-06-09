'use client';
import { Button } from '@repo/ui';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export const ThemeToggle = () => {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = mounted && resolvedTheme === 'dark';

    return (
        <Button
            variant="ghost"
            size="icon-sm"
            tooltip={mounted ? (isDark ? 'حالت روشن' : 'حالت تاریک') : undefined}
            tooltipSide="right"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'حالت روشن' : 'حالت تاریک'}
        >
            {isDark ? <Sun size={16} strokeWidth={2} /> : <Moon size={16} strokeWidth={2} />}
        </Button>
    );
};
