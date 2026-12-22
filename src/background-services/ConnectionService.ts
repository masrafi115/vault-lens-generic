import {defineProxyService} from '@webext-core/proxy-service';
import type {SearchProvider, State} from "../types.js";
import {Status} from "../config.js";
import {createGenericSearchUrl} from "../genericApi.js";

class ConnectionService {
    async checkApiStatus(url: string, apiKey: string | null, provider: SearchProvider, spaceName: string, genericSearchEndpoint = '') {
        const options = {
            method: 'GET',
            headers: {
                ...(apiKey ? {Authorization: "Bearer " + apiKey} : {})
            },
        };

        let statusText = '';
        let status: State;
        let text = ' ';

        try {
            if (provider === 'silverbullet-rest') {
                if (!spaceName.trim()) {
                    return {
                        status: Status.error,
                        statusText: 'ERROR: SilverBullet space name is required.',
                        text: '❗',
                        provider
                    };
                }
                const resp = await fetch(url + '/' + encodeURIComponent(spaceName.trim()) + "/.ping", options);
                const data = await resp.text();
                if (resp.ok && data.trim() === 'OK') {
                    statusText = "✅ Successfully connected to SilverBullet REST API";
                    status = Status.search;
                } else if (resp.status === 401 || resp.status === 403) {
                    statusText = `ERROR CODE: ${resp.status} ${resp.statusText}${data ? ` - ${data}` : ''}`;
                    text = '🔑';
                    status = Status.noauth;
                } else {
                    statusText = `ERROR CODE: ${resp.status} ${resp.statusText}${data ? ` - ${data}` : ''}`;
                    status = Status.error;
                }
            } else if (provider === 'generic-api') {
                if (!genericSearchEndpoint.trim()) {
                    return {
                        status: Status.error,
                        statusText: 'ERROR: Search endpoint is required.',
                        text: '❗',
                        provider
                    };
                }
                const endpoint = createGenericSearchUrl(genericSearchEndpoint, 'connection-check');
                const resp = await fetch(endpoint, options);
                const data = await resp.text();
                if (resp.ok) {
                    statusText = "✅ Successfully connected to the search API";
                    status = Status.search;
                } else if (resp.status === 401 || resp.status === 403) {
                    statusText = `ERROR CODE: ${resp.status} ${resp.statusText}${data ? ` - ${data}` : ''}`;
                    text = '🔑';
                    status = Status.noauth;
                } else {
                    statusText = `ERROR CODE: ${resp.status} ${resp.statusText}${data ? ` - ${data}` : ''}`;
                    status = Status.error;
                }
            } else {
                statusText = '💡 Select a Search Provider';
                status = Status.error;
                text = '❓';
            }
        } catch (e: unknown) {

            text = ' ';
            status = Status.offline;

            statusText = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
        }

        return {
            status, statusText, text, provider
        };
    }
}

export const [registerConnectionService, getConnectionService] = defineProxyService(
    'ConnectionService',
    () => new ConnectionService(),
);