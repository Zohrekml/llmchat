import fs from 'fs';
import path from 'path';
import { kv as vercelKv } from '@vercel/kv';

const hasVercelKv = !!process.env.KV_REST_API_URL && !!process.env.KV_REST_API_TOKEN;

const FILE_STORE_PATH = path.join(process.cwd(), '.data', 'kv-store.json');

const readFileStore = (): Record<string, unknown> => {
    try {
        return JSON.parse(fs.readFileSync(FILE_STORE_PATH, 'utf-8'));
    } catch {
        return {};
    }
};

const writeFileStore = (data: Record<string, unknown>) => {
    fs.mkdirSync(path.dirname(FILE_STORE_PATH), { recursive: true });
    fs.writeFileSync(FILE_STORE_PATH, JSON.stringify(data, null, 2));
};

/**
 * Thin key-value store used for onboarding profiles. Uses Vercel KV when
 * KV_REST_API_URL/KV_REST_API_TOKEN are configured (production), otherwise
 * falls back to a local JSON file so onboarding works in local dev without KV.
 */
export const kvStore = {
    get: async <T>(key: string): Promise<T | null> => {
        if (hasVercelKv) {
            return (await vercelKv.get(key)) as T | null;
        }
        const data = readFileStore();
        return (data[key] as T) ?? null;
    },
    set: async (key: string, value: unknown): Promise<void> => {
        if (hasVercelKv) {
            await vercelKv.set(key, value);
            return;
        }
        const data = readFileStore();
        data[key] = value;
        writeFileStore(data);
    },
};
