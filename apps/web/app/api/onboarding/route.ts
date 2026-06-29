import { auth } from '@clerk/nextjs/server';
import { onboardingKvKey, onboardingProfileSchema } from '@repo/shared/onboarding';
import { NextRequest } from 'next/server';
import { kvStore } from '../../../lib/kv-store';
import { getIp } from '../completion/utils';

async function resolveIdentifier(request: NextRequest) {
    const session = await auth();
    const userId = session?.userId ?? undefined;
    const ip = getIp(request);
    return userId ?? ip ?? undefined;
}

export async function GET(request: NextRequest) {
    const identifier = await resolveIdentifier(request);

    if (!identifier) {
        return Response.json({ completed: false, profile: null });
    }

    try {
        const profile = await kvStore.get(onboardingKvKey(identifier));
        return Response.json({ completed: !!profile, profile: profile ?? null });
    } catch (error) {
        console.error('Failed to read onboarding profile:', error);
        return Response.json({ completed: false, profile: null });
    }
}

export async function POST(request: NextRequest) {
    const identifier = await resolveIdentifier(request);

    if (!identifier) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const parsed = await request.json().catch(() => ({}));
    const validatedBody = onboardingProfileSchema.safeParse(parsed);

    if (!validatedBody.success) {
        return Response.json(
            { error: 'Invalid request body', details: validatedBody.error.format() },
            { status: 400 }
        );
    }

    try {
        await kvStore.set(onboardingKvKey(identifier), validatedBody.data);
        return Response.json({ success: true, profile: validatedBody.data });
    } catch (error) {
        console.error('Failed to save onboarding profile:', error);
        return Response.json({ error: 'Failed to save onboarding profile' }, { status: 500 });
    }
}
