import { AIMessage, BaseMessage, HumanMessage } from '@langchain/core/messages';
import { CoreMessage } from 'ai';
import { buildCareerAdvisorGraph } from './graph';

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
 */
export const runCareerAdvisorAgent = async ({
    messages,
    signal,
    onUpdate,
}: {
    messages: CoreMessage[];
    signal?: AbortSignal;
    onUpdate: (update: CareerAdvisorUpdate) => void;
}): Promise<string> => {
    const graph = buildCareerAdvisorGraph();
    const lcMessages = toLangChainMessages(messages);

    let fullText = '';

    const stream = await graph.stream(
        { messages: lcMessages },
        { streamMode: 'messages', signal }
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
