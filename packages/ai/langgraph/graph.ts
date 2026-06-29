import { SystemMessage } from '@langchain/core/messages';
import type { BaseCheckpointSaver } from '@langchain/langgraph';
import { END, MessagesAnnotation, START, StateGraph } from '@langchain/langgraph';
import { OnboardingProfile } from '@repo/shared/onboarding';
import { getCareerAdvisorModel } from './model';
import { buildCareerAdvisorSystemPrompt } from './prompt';

// NOTE: no tools are bound yet. When web search is added later,
// bind tools to the model here, add a ToolNode, and route 'agent' -> 'tools' -> 'agent'
// based on whether the model response contains tool calls (instead of always going to END).
export const buildCareerAdvisorGraph = (
    checkpointer?: BaseCheckpointSaver,
    userProfile?: OnboardingProfile | null,
    customInstructions?: string
) => {
    const model = getCareerAdvisorModel();
    const systemPrompt = buildCareerAdvisorSystemPrompt(userProfile, customInstructions);

    const callModel = async (state: typeof MessagesAnnotation.State) => {
        const response = await model.invoke([new SystemMessage(systemPrompt), ...state.messages]);
        return { messages: [response] };
    };

    return new StateGraph(MessagesAnnotation)
        .addNode('agent', callModel)
        .addEdge(START, 'agent')
        .addEdge('agent', END)
        .compile({ checkpointer });
};
