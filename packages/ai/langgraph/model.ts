import { ChatOpenAI } from '@langchain/openai';

const DEFAULT_MODEL = 'gpt-4o-mini';

/**
 * Builds the chat model for the career advisor agent using the same
 * OpenAI-compatible configuration (key/base URL/model) as the rest of the app,
 * e.g. Metis (https://api.metisai.ir/openai/v1) when OPENAI_BASE_URL is set.
 */
export const getCareerAdvisorModel = () => {
    const apiKey = process.env.OPENAI_API_KEY;
    const baseURL = process.env.OPENAI_BASE_URL || undefined;
    const model = getCareerAdvisorModelName();

    if (!apiKey) {
        throw new Error('OPENAI_API_KEY is not set');
    }

    return new ChatOpenAI({
        apiKey,
        model,
        temperature: 0.7,
        streaming: true,
        configuration: baseURL ? { baseURL } : undefined,
    });
};

/**
 * Returns the configured model name (OPENAI_MODEL env var, falling back to the default).
 * Used to surface the active model to the client without hardcoding it in the UI.
 */
export const getCareerAdvisorModelName = () => {
    return process.env.OPENAI_MODEL || DEFAULT_MODEL;
};
