'use client';

import { useEffect } from 'react';

/**
 * Clerk's "keyless mode" floating prompt ("Claim your keys") has no official
 * prop to disable without real API keys (disabling keyless mode entirely
 * throws "Missing publishableKey"). This hides the prompt by finding its
 * claim link and walking up to its fixed-position container.
 */
export function ClerkKeylessPromptHider() {
    useEffect(() => {
        const hidePrompt = () => {
            const claimLink = document.querySelector<HTMLAnchorElement>(
                'a[href*="dashboard.clerk.com/apps/claim"]'
            );

            if (!claimLink) {
                return;
            }

            let node: HTMLElement | null = claimLink;
            while (node && node !== document.body) {
                if (getComputedStyle(node).position === 'fixed') {
                    node.style.display = 'none';
                    return;
                }
                node = node.parentElement;
            }
        };

        hidePrompt();

        const observer = new MutationObserver(hidePrompt);
        observer.observe(document.body, { childList: true, subtree: true });

        return () => observer.disconnect();
    }, []);

    return null;
}
