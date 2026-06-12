import { OnboardingProfile } from '@repo/shared/onboarding';
import { useEffect, useState } from 'react';

type OnboardingStatus = 'loading' | 'needed' | 'done';

export const useOnboarding = () => {
    const [status, setStatus] = useState<OnboardingStatus>('loading');

    useEffect(() => {
        let isMounted = true;

        fetch('/api/onboarding')
            .then(res => res.json())
            .then((data: { completed: boolean }) => {
                if (isMounted) {
                    setStatus(data.completed ? 'done' : 'needed');
                }
            })
            .catch(() => {
                if (isMounted) {
                    setStatus('done');
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const completeOnboarding = async (profile: OnboardingProfile) => {
        setStatus('done');

        try {
            await fetch('/api/onboarding', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profile),
            });
        } catch {
            // best-effort: even if saving fails, don't block the user from chatting
        }
    };

    const skipOnboarding = () => setStatus('done');

    return { status, completeOnboarding, skipOnboarding };
};
