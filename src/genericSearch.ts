import jq from 'jq-web';
import type {NoteMatch} from './types.js';

function createSearchUrl(endpoint: string, query: string): string {
    const trimmedEndpoint = endpoint.trim();
    if (!trimmedEndpoint) {
        throw new Error('Search endpoint is required.');
    }

    const hasQueryPlaceholder = trimmedEndpoint.includes('{query}');
    const url = new URL(trimmedEndpoint.replaceAll('{query}', encodeURIComponent(query)));
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Search endpoint must use HTTP or HTTPS.');
    }

    if (!hasQueryPlaceholder) {
        url.searchParams.set('q', query);
    }

    return url.toString();
}

async function throwIfResponseNotOk(response: Response): Promise<void> {
    if (response.ok) return;

    const details = await response.text();
    const status = `ERROR CODE: ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
    throw new Error(`Generic search failed: ${status}${details ? ` - ${details}` : ''}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asText(value: unknown, fallback = ''): string {
    return typeof value === 'string' ? value : fallback;
}

function escapeHtml(value: string): string {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function normalizeResult(value: unknown, index: number, endpoint: string): NoteMatch {
    if (!isRecord(value)) {
        throw new Error(`jq result ${index + 1} must be an object.`);
    }

    const rawFilename = asText(value.filename, asText(value.path, asText(value.title, asText(value.name))));
    if (!rawFilename) {
        throw new Error(`jq result ${index + 1} needs a filename, path, title, or name.`);
    }

    const filename = escapeHtml(rawFilename);
    const path = escapeHtml(asText(value.path, rawFilename));
    const basename = escapeHtml(asText(value.basename, rawFilename.split('/').pop() ?? rawFilename));
    const rawUrl = asText(value.url, asText(value.href, asText(value.link, asText(value.uri))));
    if (!rawUrl) {
        throw new Error(`jq result ${index + 1} needs a url, href, link, or uri.`);
    }

    const resolvedUrl = new URL(rawUrl, new URL(endpoint));
    if (resolvedUrl.protocol !== 'http:' && resolvedUrl.protocol !== 'https:') {
        throw new Error(`jq result ${index + 1} URL must use HTTP or HTTPS.`);
    }

    const score = typeof value.score === 'number' && Number.isFinite(value.score) ? value.score : 0;
    const matchesCount = typeof value.matchesCount === 'number' && Number.isFinite(value.matchesCount) ? value.matchesCount : 1;
    const excerpt = escapeHtml(asText(value.excerpt, asText(value.snippet, asText(value.description))));

    return {
        filename,
        path,
        basename,
        score,
        matchesCount,
        excerpt,
        url: resolvedUrl.toString(),
    };
}

export async function fetchGenericSearch(query: string, {endpoint, apiKey, jqQuery}: {
    endpoint: string,
    apiKey: string,
    jqQuery: string,
}): Promise<NoteMatch[]> {
    const searchUrl = createSearchUrl(endpoint, query);
    const response = await fetch(searchUrl, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            ...(apiKey ? {Authorization: `Bearer ${apiKey}`} : {}),
        },
    });
    await throwIfResponseNotOk(response);

    const data: unknown = await response.json();
    const jqEngine = await jq;
    const transformed: unknown = await jqEngine.json(data, jqQuery.trim() || '.');
    if (!Array.isArray(transformed)) {
        throw new Error('jq query must return an array of search results.');
    }

    return transformed.map((item, index) => normalizeResult(item, index, searchUrl));
}
