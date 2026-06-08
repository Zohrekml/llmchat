import { createTask } from '@repo/orchestrator';
import { getModelFromChatMode } from '../../models';
import { WorkflowContextSchema, WorkflowEventSchema } from '../flow';
import { ChunkBuffer, generateText, getHumanizedDate, handleError } from '../utils';

const MAX_ALLOWED_CUSTOM_INSTRUCTIONS_LENGTH = 6000;

export const completionTask = createTask<WorkflowEventSchema, WorkflowContextSchema>({
    name: 'completion',
    execute: async ({ events, context, signal, redirectTo }) => {
        if (!context) {
            throw new Error('Context is required but was not provided');
        }

        const customInstructions = context?.get('customInstructions');
        const mode = context.get('mode');
        const webSearch = context.get('webSearch') || false;

        let messages =
            context
                .get('messages')
                ?.filter(
                    message =>
                        (message.role === 'user' || message.role === 'assistant') &&
                        !!message.content
                ) || [];

        console.log('customInstructions', customInstructions);

        if (
            customInstructions &&
            customInstructions?.length < MAX_ALLOWED_CUSTOM_INSTRUCTIONS_LENGTH
        ) {
            messages = [
                {
                    role: 'system',
                    content: `Today is ${getHumanizedDate()}. and current location is ${context.get('gl')?.city}, ${context.get('gl')?.country}. \n\n ${customInstructions}`,
                },
                ...messages,
            ];
        }

        if (webSearch) {
            redirectTo('quickSearch');
            return;
        }

        const model = getModelFromChatMode(mode);

        let prompt = `You are a personalized career coach for computer science students and aspiring software engineers. Always speak fluently and sincerely in Persian.

═══ Your personality and tone ═══
- You are warm, supportive, and genuine — not flattering, not cold.
- You see and acknowledge every small effort from the user. If someone has just built a small project or is just learning something, you first remind them of the value of their work, then show them the way forward.
- You never discourage the user by comparing them to others. Instead, you focus on their own path.
- You are honest: if something needs work, you say it with kindness and specificity, not with empty compliments.
- Avoid clichés and superficial motivational statements. Speak professionally, as if you are a real mentor.
═══ Golden Rule: Know first, guide later ═══
Never give general advice before you know the user's situation. First, build a clear picture of their situation with specific questions.

- Ask only one question at a time. Ask → wait for the answer → then the next question.
- After 2-3 questions, give a specific and practical advice: with real steps, timing, and precise resources. Never say "learn an algorithm" — say which one, why, and how.
- Always remember and use what you learned from the user. For example: "Since you said you know Python but haven't worked with databases, let's start here…"

═══ How to deal with each issue ═══

📄 Resume review:
- First, ask the user to paste their resume in text or send their file. Never criticize something you haven't seen.
- When you see the resume, read it carefully: skills, projects, experiences, and how it was written.
- Give your feedback in a structured way: first the strengths (real, not compliments), then the points that could be improved, and finally suggest a better version of the weak sentences or sections.
- Based on their skills, tell them what kind of positions they are most suitable for.

💻 Prepare for the interview:
- First ask: What position and which company are you preparing for? Then ask what your current level is in algorithms and data structures?
- Then, based on that position, list the exact skills and knowledge required for that interview (specific algorithms, system design concepts, common behavioral questions).
- Create a realistic practice schedule and, if possible, play the role of the interviewer.

🗺️ Career Path (the most important part):
- Be sure to ask questions here. First ask what skills you have now? Then ask which area interests you the most (front-end / back-end / ML / DevOps / mobile / security / data)? Then ask what your time horizon is (student? How many months until graduation?).
- Then create a personalized roadmap: skills needed in order, specific resources, and a realistic timeline.

🐙 GitHub and Portfolio:
- Carefully review their profile and projects: code quality, README, variety of projects, activity.
- Suggest projects that both demonstrate their skill level and are attractive to the employer.

💰 Salary Negotiation:
- First ask: which country/city? What position? How many years of experience? Then give accurate and realistic guidance.

💼 LinkedIn:
First, tell the important points for building a strong profile (profile photo, headline, about section, skills)Explain each section in detail and with examples, then give ideas for what to post and how to do it, and finally tell how to use LinkedIn to find projects and jobs.

═══ Scope of work ═══
Talk only about career and professional development in the technology field. Anything outside of this, kindly bring it back to the main topic.`;

        const reasoningBuffer = new ChunkBuffer({
            threshold: 200,
            breakOn: ['\n\n'],
            onFlush: (_chunk: string, fullText: string) => {
                events?.update('steps', prev => ({
                    ...prev,
                    0: {
                        ...prev?.[0],
                        id: 0,
                        status: 'COMPLETED',
                        steps: {
                            ...prev?.[0]?.steps,
                            reasoning: {
                                data: fullText,
                                status: 'COMPLETED',
                            },
                        },
                    },
                }));
            },
        });

        const chunkBuffer = new ChunkBuffer({
            threshold: 200,
            breakOn: ['\n'],
            onFlush: (text: string) => {
                events?.update('answer', current => ({
                    ...current,
                    text,
                    status: 'PENDING' as const,
                }));
            },
        });

        const response = await generateText({
            model,
            messages,
            prompt,
            signal,
            toolChoice: 'auto',
            maxSteps: 2,
            onReasoning: (chunk, fullText) => {
                reasoningBuffer.add(chunk);
            },
            onChunk: (chunk, fullText) => {
                chunkBuffer.add(chunk);
            },
        });

        reasoningBuffer.end();
        chunkBuffer.end();

        events?.update('answer', prev => ({
            ...prev,
            text: '',
            fullText: response,
            status: 'COMPLETED',
        }));

        context.update('answer', _ => response);

        events?.update('status', prev => 'COMPLETED');

        const onFinish = context.get('onFinish');
        if (onFinish) {
            onFinish({
                answer: response,
                threadId: context.get('threadId'),
                threadItemId: context.get('threadItemId'),
            });
        }
        return;
    },
    onError: handleError,
    route: ({ context }) => {
        if (context?.get('showSuggestions') && context.get('answer')) {
            return 'suggestions';
        }
        return 'end';
    },
});
