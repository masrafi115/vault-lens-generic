export function createGenericSearchUrl(endpoint: string, query: string): string {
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
