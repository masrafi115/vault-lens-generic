import {defineProxyService} from '@webext-core/proxy-service';
import type {AcceptHeader, ContentTypeHeader, LocalRestNoteMatch, NoteMatch, OmniSearchNoteMatch, SearchProvider} from "../types.js";
import {getSilverBulletSpaceUrl, throwIfResponseNotOk} from "../restApi.js";

class NoteService {

    // async appendActiveNote(content: string, {apiKey, protocol, silverbulletRestUrl, port}:{apiKey: string, protocol: string, silverbulletRestUrl: string, port: number, vault: string}) {
    //
    // }

    async fetchJsonQuery(query: Object|string, {apiKey, restApiProtocol, restApiPort, vault, provider}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        vault: string,
        provider?: SearchProvider,
    }, contentType: ContentTypeHeader = 'application/vnd.olrapi.jsonlogic+json'): Promise<any[]> {
        if (provider === 'silverbullet-rest') {
            const search = typeof query === 'string' ? query : '';
            return this.fetchSilverBulletSearch(search, {apiKey, restApiProtocol, restApiPort, matchCount: 3, vault});
        }
        const options = {...this.getLocalRestApiOptions(apiKey), method: 'POST', body: typeof query === 'object' ? JSON.stringify(query) : query};
        options.headers['Content-Type'] = contentType;
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/search/';
        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'SilverBullet search');
        return await resp.json();
    }

    async fetchActiveNote({apiKey, restApiProtocol, restApiPort}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        vault: string
    }): Promise<string> {
        return '';

        // const data = await resp.text();
        // console.log(data);
        // return data;
    }

    async fetchNote(fileName: string, {apiKey, restApiProtocol, restApiPort, vault}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        vault: string
    }, accept: AcceptHeader = 'text/markdown'): Promise<string> {
        const options = this.getLocalRestApiOptions(apiKey);
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/.fs/' + encodeURI(fileName);
        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'Fetching note');
        return await resp.text();

        // const data = await resp.text();
        // console.log(data);
        // return data;
    }

    async writeNote(fileName: string, content: string, {apiKey, restApiProtocol, restApiPort, vault}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        vault: string
    }): Promise<void> {
        const options = { ...this.getLocalRestApiOptions(apiKey), method: 'PUT', body: content};
        options.headers['Content-Type'] = 'text/markdown';
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/.fs/' + encodeURI(fileName);
        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'Saving note');

        // const data = await resp.json();
        // console.log(data);
        // return data;
    }

    async appendNote(fileName: string, content: string, {apiKey, restApiProtocol, restApiPort, vault}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        vault: string
    }): Promise<void> {
        const options = { ...this.getLocalRestApiOptions(apiKey), method: 'POST', body: content};
        options.headers['Content-Type'] = 'text/markdown';
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/.fs/' + encodeURI(fileName);
        const current = await fetch(url, this.getLocalRestApiOptions(apiKey));
        if (current.status !== 404) await throwIfResponseNotOk(current, 'Fetching note to append');
        const existing = current.status === 404 ? '' : await current.text();
        const appendOptions = { ...this.getLocalRestApiOptions(apiKey), method: 'PUT', body: existing + content};
        appendOptions.headers['Content-Type'] = 'text/markdown';
        await throwIfResponseNotOk(await fetch(url, appendOptions), 'Appending to note');

        // const data = await resp.json();
        // console.log(data);
        // return data;
    }

    async writePeriodicNote(content: string, {apiKey, restApiProtocol, restApiPort, vault}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        vault: string
    }, period: string = 'daily'): Promise<void> {
        const options = { ...this.getLocalRestApiOptions(apiKey), method: 'PUT', body: content};
        options.headers['Content-Type'] = 'text/markdown';
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/.fs/' + encodeURI(period + '.md');
        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'Saving periodic note');

        // const data = await resp.json();
        // console.log(data);
        // return data;
    }

    async appendPeriodicNote(content: string, {apiKey, restApiProtocol, restApiPort, vault}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        vault: string
    }, period: string = 'daily'): Promise<void> {
        const options = { ...this.getLocalRestApiOptions(apiKey), method: 'POST', body: content};
        options.headers['Content-Type'] = 'text/markdown';
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/.fs/' + encodeURI(period + '.md');
        const current = await fetch(url, this.getLocalRestApiOptions(apiKey));
        if (current.status !== 404) await throwIfResponseNotOk(current, 'Fetching periodic note to append');
        const existing = current.status === 404 ? '' : await current.text();
        const appendOptions = { ...this.getLocalRestApiOptions(apiKey), method: 'PUT', body: existing + content};
        appendOptions.headers['Content-Type'] = 'text/markdown';
        await throwIfResponseNotOk(await fetch(url, appendOptions), 'Appending to periodic note');

        // const data = await resp.json();
        // console.log(data);
        // return data;
    }

    async fetchPeriodic({apiKey, restApiProtocol, restApiPort, vault}:{apiKey: string, restApiProtocol: string, restApiPort: number, vault: string}, period: string = 'daily', accept: AcceptHeader = 'text/markdown'): Promise<string> {
        const options = this.getLocalRestApiOptions(apiKey);
        // @ts-ignore
        options.headers['Accept'] = accept;
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/.fs/' + encodeURI(period + '.md');
        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'Fetching periodic note');
        const data: string = await resp.text();
        return data;
    }

    async fetchMetaData({apiKey, restApiProtocol, restApiPort, vault}:{apiKey: string, restApiProtocol: string, restApiPort: number, vault: string}): Promise<any> {
        const options = this.getLocalRestApiOptions(apiKey);
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault);
        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'Fetching SilverBullet metadata');
        const data: any = await resp.json();
        return data;
    }

    // async fetchCommands({apiKey, protocol, silverbulletRestUrl, port}:{apiKey: string, protocol: string, silverbulletRestUrl: string, port: number, vault: string})Promise<Command[]> {
    //
    // }
    //
    // async executeCommand(commandId: string, {apiKey, protocol, silverbulletRestUrl, port}:{apiKey: string, protocol: string, silverbulletRestUrl: string, port: number, vault: string}) {
    //
    // }

    getLocalRestApiOptions(apiKey: string) {
        return {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + apiKey,
            }
        };
    }

    async fetchLocalRest(query: string, {apiKey, restApiProtocol, restApiPort, contextLength, matchCount, vault, provider}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        contextLength: number,
        matchCount: number,
        vault: string,
        provider?: SearchProvider
    }): Promise<NoteMatch[]> {
        if (provider === 'generic-api') {
            throw new Error('Generic search must use the configured API handler.');
        }
        if (provider === 'silverbullet-rest') {
            return this.fetchSilverBulletSearch(query, {apiKey, restApiProtocol, restApiPort, matchCount, vault});
        }
        const options = this.getLocalRestApiOptions(apiKey);
        options.method = 'POST';
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/search/simple/?query=' + encodeURIComponent(query) + '&contextLength=' + contextLength;

        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'SilverBullet search');
        const data: LocalRestNoteMatch[] = await resp.json();

        const match = query?.toLowerCase();
        data?.sort((a: any, b: any) => {
            const aIndexMatch = a.filename.toLowerCase().indexOf(match);
            const bIndexMatch = b.filename.toLowerCase().indexOf(match);
            if (aIndexMatch > bIndexMatch) return -1;
            if (aIndexMatch < bIndexMatch) return 1;
            return 0;
        });

        return data.map(note => this.mapLocalRestToNoteMatch(note, {matchCount, vault}))
    }

    async fetchSilverBulletSearch(query: string, {apiKey, restApiProtocol, restApiPort, matchCount, vault}: {
        apiKey: string,
        restApiProtocol: string,
        restApiPort: number,
        matchCount: number,
        vault: string
    }): Promise<NoteMatch[]> {
        const url = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault) + '/.search/query';
        const options = this.getLocalRestApiOptions(apiKey);
        options.method = 'POST';
        options.headers['Content-Type'] = 'application/json';
        (options.headers as Record<string, string>)['X-Await-Index'] = '1';
        const resp = await fetch(url, {...options, body: JSON.stringify({query, mode: 'words', scope: 'pages', limit: 50})});
        await throwIfResponseNotOk(resp, 'SilverBullet search');
        const data = await resp.json();
        const baseUrl = getSilverBulletSpaceUrl(restApiProtocol, restApiPort, vault);
        return (data.items ?? []).map((item: any, index: number) => {
            const fileName = item.page.endsWith('.md') ? item.page : item.page + '.md';
            const baseName = fileName.replace(/\.md$/, '').split('/').pop() ?? item.page;
            const excerpt = item.excerpt ?? item.highlights?.join(' ... ') ?? '';
            return {
                filename: fileName,
                path: fileName.replace(/[^/]*$/, ''),
                basename: baseName,
                score: typeof item.pos === 'number' ? 50 - index : 50 - index,
                matchesCount: item.highlights?.length ?? 1,
                excerpt: matchCount === 0 ? '' : String(excerpt).replaceAll(/<br.?\/?>|\\n/g, ' '),
                url: baseUrl + '/' + encodeURI(fileName)
            };
        });
    }

    async fetchOmniSearch(query: string, {protocol, port, vault, matchCount}: {
        protocol: string,
        port: number,
        vault: string,
        matchCount: number
    }): Promise<NoteMatch[]> {
        const options = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const url = protocol + 'localhost:' + port + '/' + encodeURIComponent(vault) + '/search?q=' + encodeURIComponent(query);
        const resp = await fetch(url, options);
        await throwIfResponseNotOk(resp, 'Omnisearch');
        const data: OmniSearchNoteMatch[] = await resp.json();

        return data.map(note => this.mapOmniSearchToNoteMatch(note, {matchCount, vault}));
    }

    mapOmniSearchToNoteMatch(data: OmniSearchNoteMatch, {matchCount, vault}: {
        matchCount: number,
        vault: string
    }): NoteMatch {
        let baseName = data.basename;
        if (baseName.endsWith('.md')) {
            baseName = baseName.replace('.md', '');
        }

        return {
            filename: data.path,
            path: data.path.replaceAll(baseName + '.md', '') ?? '/',
            basename: baseName,
            score: data.score,
            matchesCount: data.matches.length,
            excerpt: matchCount == 0 ? '' : data.excerpt.replaceAll(/<br.?\/?>/g, ' '),
            url: '#'
        }
    }

    mapLocalRestToNoteMatch(data: LocalRestNoteMatch, {matchCount, vault}: {
        matchCount: number,
        vault: string
    }): NoteMatch {
        let baseName = data.filename?.split('/')[data.filename?.split('/').length - 1] ?? '';
        if (baseName.endsWith('.md')) {
            baseName = baseName.replace('.md', '');
        }

        return {
            filename: data.filename,
            path: data.filename?.replace(baseName + '.md', ''),
            basename: baseName,
            score: data.score,
            matchesCount: data.matchesCount ?? 1,
            excerpt: data.matches.map((match: any) => match.context).slice(0, matchCount).join(' ... ').replaceAll(/<br.?\/?>|\\n/g, ' '),
            url: '#'
        }
    }
}

export const [registerNoteService, getNoteService] = defineProxyService(
    'NoteService',
    () => new NoteService(),
);