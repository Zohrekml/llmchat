import { ThreadItem } from '@repo/shared/types';

export const buildCoreMessagesFromThreadItems = ({
    messages,
    query,
}: {
    messages: ThreadItem[];
    query: string;
}) => {
    const coreMessages = [
        ...(messages || []).flatMap(item => [
            {
                role: 'user' as const,
                content: item.query || '',
            },
            {
                role: 'assistant' as const,
                content: item.answer?.text || '',
            },
        ]),
        {
            role: 'user' as const,
            content: query || '',
        },
    ];

    return coreMessages ?? [];
};
