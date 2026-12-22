# Vault Lens Generic

Connect browser search pages to any JSON search API. Configure one search endpoint and a jq filter to turn its response into the result cards Vault Lens displays.

## 🔗 Connect your Vault to the Browser

Search your API simultaneously as you type in your favorite search engine, or while viewing a page. SilverBullet REST API support remains available as an optional provider.

## Configure a generic API

In the extension settings, select **Generic JSON API** and enter:

- **Search endpoint**: Use `{query}` as a placeholder, for example `https://notes.example/api/search?q={query}`. If omitted, the extension adds the search term as a `q` query parameter.
- **Bearer token**: Optional. When set, it is sent in the `Authorization: Bearer ...` header.
- **jq response query**: A jq filter that returns an array of result objects.

Each result must include `filename` (or `path`, `title`, or `name`) and a destination `url` (or `href` / `link` / `uri`). It may also include `basename`, `score`, `matchesCount`, and `excerpt` (or `snippet` / `description`). URLs must use HTTP or HTTPS.

For an API response such as:

```json
{
  "results": [
    { "title": "Project notes", "path": "notes/project.md", "snippet": "Planning details", "url": "https://notes.example/notes/project" }
  ]
}
```

Use this jq filter:

```jq
[.results[] | {
  filename: .path,
  basename: .title,
  excerpt: .snippet,
  url: .url
}]
```

The endpoint must return JSON and be reachable by the browser. The API server must permit extension requests when its network setup requires CORS. Searches are sent as GET requests.

### 🔍 Have a Evernote like search experience

For all of you who are missing the Evernote browser search extension in SilverBullet - here is your solution. This extension lets you search your SilverBullet Vault simultaneously as you type your search in your favourite search engine.

### ✂️ Web Clipper Companion

This extension is a perfect companion for the official [SilverBullet Web Clipper Extension](https://silverbullet.md/clipper). With the Official Web Clipper you can save content to your SilverBullet Vault while browsing, and this extension will allow you to resurface these saved notes as you revisit the page later or type a search for it in your search engine.

## 🚀 Features

- ✅ LIVE SEARCH: Search your vault for notes matching your current search in e.q. the google search bar
- ✅ NOTE RECALL: Search your vault for matches of your current url while browsing
- ✅ EMBEDDED RESULTS: See your notes embedded in the search engine results
- ✅ NOTE PREVIEW: Peek into the note contents without leaving the browser
- ✅ DARK MODE: Supports dark and light mode
- ✅ PAGE NOTES: Show notifications when browsing pages that have dedicated notes in your vault
- ✅ Choose your favourite search provider
- ✅ Scroll and open your matched SilverBullet notes in the sidebar
- ✅ Exclude files and folders you don't want to show up in the sidebar search

### 🛡️ Privacy

The generic provider requests the configured endpoint and stores its URL, jq expression, and optional Bearer token in browser extension sync storage. The extension requests host access so it can read supported search pages and call the configured API. Configure only an API you trust. For details, read the [privacy statement](Privacy.md).


### 🌐 Browser compatibility

Firefox supported since version >=2.5.2

## 🚧 Test the extension

1. test this extension by downloading the latest released zip file
2. extract the files
3. [install the folder from the chrome extension tab](https://bashvlas.com/blog/install-chrome-extension-in-developer-mode/)
4. open the settings tab of the extension
5. configure your search provider and endpoint in the settings
6. go to any webpage and see the number of matching notes in the extension icon

## 🏗️ Build it yourself

Clone the repository, install dependencies `npm install` (or better use `pnpm install`) and run `npm run dev` / `pnpm dev`.
This should automatically start chrome with the extension installed.

## Disclaimer

This is an unofficial browser extension for SilverBullet. The project is not sponsored, endorsed or affiliated with SilverBullet, the makers of [SilverBullet](https://silverbullet.md). The silverbullet logo is property of https://silverbullet.md.


Furthermore, kudos to the creator of the Vite Chrome Extension Plugin for enabling fast and easy development with Vue!
Big thanks to the team of Flowbite™ for providing such awesome free Tailwind components!
