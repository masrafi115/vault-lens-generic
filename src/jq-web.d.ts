declare module 'jq-web' {
    interface JqWeb {
        json(input: unknown, filter: string): unknown;
    }

    const jq: Promise<JqWeb>;
    export default jq;
}
