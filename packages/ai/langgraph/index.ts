import { AIMessage, BaseMessage, HumanMessage } from '@langchain/core/messages';
import { OnboardingProfile } from '@repo/shared/onboarding';
import { CoreMessage } from 'ai';
import { getCheckpointer } from './checkpointer';
import { buildCareerAdvisorGraph } from './graph';

export { getCareerAdvisorModelName } from './model';

export type CareerAdvisorUpdate =
    | { text: string; status: 'PENDING' }
    | { text: ''; fullText: string; status: 'COMPLETED' };

const toLangChainMessages = (messages: CoreMessage[]): BaseMessage[] => {
    return messages
        .filter(
            message =>
                (message.role === 'user' || message.role === 'assistant') && !!message.content
        )
        .map(message => {
            const content =
                typeof message.content === 'string'
                    ? message.content
                    : JSON.stringify(message.content);
            return message.role === 'user' ? new HumanMessage(content) : new AIMessage(content);
        });
};

/**
 * Runs the LangGraph career advisor agent and streams the answer token-by-token.
 * `onUpdate` is called with incremental text deltas, then once with the full answer.
 * Returns the full answer text.
 *
 * Conversation history is persisted per `threadId` via the LangGraph checkpointer
 * (Redis when available, in-memory otherwise), so only the latest message needs to
 * be sent to the graph - earlier turns are restored from the checkpoint.
 */
export const runCareerAdvisorAgent = async ({
    messages,
    threadId,
    userProfile,
    customInstructions,
    signal,
    onUpdate,
}: {
    messages: CoreMessage[];
    threadId: string;
    userProfile?: OnboardingProfile | null;
    customInstructions?: string;
    signal?: AbortSignal;
    onUpdate: (update: CareerAdvisorUpdate) => void;
}): Promise<string> => {
    const checkpointer = await getCheckpointer();
    const graph = buildCareerAdvisorGraph(checkpointer, userProfile, customInstructions);
    const lcMessages = toLangChainMessages(messages);
    const latestMessage = lcMessages.at(-1);

    let fullText = '';

    const stream = await graph.stream(
        { messages: latestMessage ? [latestMessage] : [] },
        { streamMode: 'messages', signal, configurable: { thread_id: threadId } }
    );

    for await (const [chunk] of stream) {
        const content = typeof chunk.content === 'string' ? chunk.content : '';
        if (content) {
            fullText += content;
            onUpdate({ text: content, status: 'PENDING' });
        }
    }

    onUpdate({ text: '', fullText, status: 'COMPLETED' });

    return fullText;
};
