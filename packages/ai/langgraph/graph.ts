import { SystemMessage } from '@langchain/core/messages';
import { END, MessagesAnnotation, START, StateGraph } from '@langchain/langgraph';
import { getCareerAdvisorModel } from './model';
import { CAREER_ADVISOR_SYSTEM_PROMPT } from './prompt';

// NOTE: no tools are bound yet. When web search / Redis memory are added later,
// bind tools to the model here, add a ToolNode, and route 'agent' -> 'tools' -> 'agent'
// based on whether the model response contains tool calls (instead of always going to END).
export const buildCareerAdvisorGraph = () => {
    const model = getCareerAdvisorModel();

    const callModel = async (state: typeof MessagesAnnotation.State) => {
        const response = await model.invoke([
            new SystemMessage(CAREER_ADVISOR_SYSTEM_PROMPT),
            ...state.messages,
        ]);
        return { messages: [response] };
    };

    return new StateGraph(MessagesAnnotation)
        .addNode('agent', callModel)
        .addEdge(START, 'agent')
        .addEdge('agent', END)
        .compile();
};
