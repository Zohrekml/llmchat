import type { BaseCheckpointSaver } from '@langchain/langgraph';
import { MemorySaver } from '@langchain/langgraph';
import { RedisSaver } from '@langchain/langgraph-checkpoint-redis';
import { createClient } from 'redis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const describeError = (error: unknown): string => {
    if (error instanceof Error) {
        const code = (error as NodeJS.ErrnoException).code;
        return error.message || code || error.constructor.name;
    }
    return String(error);
};

let checkpointerPromise: Promise<BaseCheckpointSaver> | null = null;

const createCheckpointer = async (): Promise<BaseCheckpointSaver> => {
    try {
        const client = createClient({
            url: REDIS_URL,
            socket: {
                connectTimeout: 2000,
                // Don't retry forever on the initial connection attempt - if Redis is
                // down, fail fast so we can fall back to the in-memory checkpointer.
                reconnectStrategy: retries => (retries < 3 ? 100 : false),
            },
        });

        // Avoid crashing the process on connection errors after the initial connect.
        client.on('error', err => {
            console.error('[langgraph] Redis checkpointer connection error:', describeError(err));
        });

        await client.connect();

        const saver = new RedisSaver(client);
        console.info(`[langgraph] Using Redis checkpointer at ${REDIS_URL}`);
        return saver;
    } catch (error) {
        console.warn(
            '[langgraph] Redis unavailable, falling back to in-memory checkpointer:',
            describeError(error)
        );
        return new MemorySaver();
    }
};

/**
 * Returns a shared checkpointer instance for the LangGraph career advisor agent.
 * Backed by Redis (REDIS_URL, defaults to redis://localhost:6379) when available,
 * otherwise falls back to an in-memory checkpointer.
 */
export const getCheckpointer = (): Promise<BaseCheckpointSaver> => {
    if (!checkpointerPromise) {
        checkpointerPromise = createCheckpointer();
    }
    return checkpointerPromise;
};
