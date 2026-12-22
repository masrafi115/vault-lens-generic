import browser from 'webextension-polyfill';
import {fetchGenericSearch} from '../genericSearch.js';
import type {NoteMatch} from '../types.js';

interface GenericSearchRequest {
    type: 'vault-lens-generic-search';
    query: string;
    endpoint: string;
    apiKey: string;
    jqQuery: string;
}

type GenericSearchResponse = {results: NoteMatch[]} | {error: string};

function isGenericSearchRequest(value: unknown): value is GenericSearchRequest {
    if (typeof value !== 'object' || value === null) return false;
    const request = value as Record<string, unknown>;
    return request.type === 'vault-lens-generic-search'
        && typeof request.query === 'string'
        && typeof request.endpoint === 'string'
        && typeof request.apiKey === 'string'
        && typeof request.jqQuery === 'string';
}

export function registerGenericSearchMessageService(): void {
    browser.runtime.onMessage.addListener(async (message): Promise<GenericSearchResponse | undefined> => {
        if (!isGenericSearchRequest(message)) return undefined;

        try {
            const results = await fetchGenericSearch(message.query, {
                endpoint: message.endpoint,
                apiKey: message.apiKey,
                jqQuery: message.jqQuery,
            });
            return {results};
        } catch (error) {
            return {error: error instanceof Error ? error.message : String(error)};
        }
    });
}
