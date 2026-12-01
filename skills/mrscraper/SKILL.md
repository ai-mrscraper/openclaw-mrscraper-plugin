---
name: mrscraper
description: MrScraper web search, page, screenshot, and AI scraping tools for search results, page HTML and Markdown, screenshots, brand data, and structured extraction.
metadata:
  { "openclaw": { "emoji": "🕸️", "requires": { "config": ["plugins.entries.mrscraper.enabled"] } } }
---

# MrScraper Tools

## When to use which tool

| Need                              | Tool                                  | When                                                                |
| --------------------------------- | ------------------------------------- | ------------------------------------------------------------------- |
| Web search                        | `web_search`                          | MrScraper is the selected `web_search` provider                     |
| Up to 100 search results          | `mrscraper_web_search`                | Need more than 10 results                                           |
| JS-heavy page fetch               | `web_fetch`                           | MrScraper can back up `web_fetch` in non-sandboxed sessions         |
| Raw HTML plus extracted text      | `mrscraper_fetch_html`                | Need page options such as `waitForSelector`, `geoCode`, or a screenshot |
| Page as Markdown                  | `mrscraper_scrape_markdown`           | Need readable page content with page options                        |
| Page screenshot                   | `mrscraper_get_screenshot`            | Need to see the full page, the first viewport, or a set viewport    |
| Brand colors, fonts, and logos    | `mrscraper_scrape_brand`              | Need a website's brand assets and social links                      |
| Structured JSON from one page     | `mrscraper_scrape_json`               | Need fields from one page, described in a prompt                    |
| AI-powered structured extraction  | `mrscraper_scrape`                    | Need a reusable AI scraper from plain-language instructions         |
| Reuse an AI scraper               | `mrscraper_rerun_ai_scraper`          | Apply an existing AI scraper to a new page or crawl target          |
| Batch AI reruns                   | `mrscraper_bulk_rerun_ai_scraper`     | Reuse one AI scraper across many URLs                               |
| Reuse a manual scraper            | `mrscraper_rerun_manual_scraper`      | Apply a dashboard manual scraper to a new URL                       |
| Batch manual reruns               | `mrscraper_bulk_rerun_manual_scraper` | Reuse one manual scraper across many URLs                           |
| Browse prior runs                 | `mrscraper_get_all_results`           | List stored results with sorting, paging, and filters               |
| Inspect one prior run             | `mrscraper_get_result_by_id`          | Fetch one detailed result by result ID                              |

## web_search

When `mrscraper` is the selected `web_search` provider, `web_search` returns
titles, URLs, and snippets from MrScraper.

| Parameter | Description |
| --- | --- |
| `query` | Search query text, trimmed before sending, containing 1 to 1000 characters. |
| `count` | Results to return, 1 to 10. |
| `country` | Two-letter country code to search from, sent in lowercase. |

## mrscraper_web_search

Search the web and return ranked results with titles, URLs, descriptions, and
sources. Use this when you need more than 10 results.

| Parameter | Default | Description |
| --- | --- | --- |
| `query` | required | Search query text, trimmed before sending, containing 1 to 1000 characters. |
| `country` | — | Two-letter country code to search from, sent in lowercase. |
| `numResults` | `10` | Number of search results to request, as an integer from 10 to 100. Fewer results may be returned. |

## web_fetch

When `mrscraper` is the selected `web_fetch` provider in a non-sandboxed session,
OpenClaw tries local extraction first and calls MrScraper if it fails or
Readability is disabled. Sandboxed `web_fetch` does not load third-party fetch
providers. Use `mrscraper_fetch_html` when the agent's tool policy allows it.

| Parameter | Description |
| --- | --- |
| `url` | Absolute HTTP or HTTPS URL of the page to process. |
| `maxChars` | Maximum characters to return. |

The page settings in `plugins.entries.mrscraper.config.webFetch` (`timeoutSeconds`,
`geoCode`, `blockResources`) apply when they are set; the request defaults of
`mrscraper_fetch_html` apply otherwise.

## mrscraper_fetch_html

Retrieve the raw HTML of a page. Browser rendering is optional. The result holds
the HTML, the page title, and the extracted text; a screenshot comes back as an
image.

| Parameter | Default | Description |
| --- | --- | --- |
| `url` | required | Absolute HTTP or HTTPS URL of the page to process. |
| `browserRendering` | — | Whether to load the page in a browser: true enables it, false disables it unless required. Omit to try without a browser first and switch automatically if blocked. waitForSelector forces true. |
| `timeout` | `300` | Maximum seconds to wait for the page to fully load before the request times out. Increase for slow or complex pages. |
| `warmStart` | `false` | Warm up session before going directly to the target URL. |
| `blockResources` | `false` | Block images, fonts, and stylesheets from loading. Speeds up scraping and reduces bandwidth usage. |
| `waitForSelector` | — | Pause until a specific CSS selector or text appears on the page. Useful for content that loads asynchronously after the initial page load. Requires a rendered page. Setting this parameter automatically forces browserRendering to true. |
| `geoCode` | — | Two-letter country code to load the page from, sent in lowercase. |
| `maxAge` | `0` | Return a cached result of the same request when it is newer than the selected age. Set to 0 to always fetch fresh results. A cached result costs the same tokens as the original scrape. |
| `maxRetries` | — | Maximum number of retries, as a nonnegative integer. Omit this parameter for no limit. |
| `screenshot` | `false` | Capture a screenshot too (forces browser rendering). Set to true to include a screenshot, or false (default) for none. |
| `tokenCap` | — | Maximum total tokens the scrape and its retries can use. Automatic retries are bounded by this cap, so the total tokens for a single run stay at or below the value you set. Omit for no limit. |
| `cookies` | — | Cookies to send to the target site, as name=value pairs separated by semicolons (URL-encoded), for pages behind a login session. The gateway sends them as the Cookie header and never forwards the parameter itself. A standard Cookie request header works too; this parameter wins when both are sent. Requests with cookies skip the result cache. |
| `maxChars` | — | Maximum characters to return. |

An input with a default sends it when you leave the input out; the others are
sent only when set. Limits: `timeout` 1 to 330 seconds, `maxAge` 0 to 604800000
milliseconds (7 days), `waitForSelector` up to 500 characters, `maxRetries` and
`tokenCap` 0 or more. Every page request (`web_fetch`, `mrscraper_fetch_html`,
`mrscraper_scrape_markdown`, `mrscraper_get_screenshot`, and
`mrscraper_scrape_json`) sends `saveResult=true`, so each page is saved to the
MrScraper account's results. This tool also sends `html=true` and
`markdown=false`.

`cookies` (on this tool, `mrscraper_scrape_markdown`, and
`mrscraper_get_screenshot`) is only for the user's own session cookies, which
they give you, for sites they are allowed to access. Never sign in to a site or
ask the user for a password. The plugin sends `cookies` to MrScraper in a
`Cookie` request header, never in the URL; give them as `name=value` pairs
separated by semicolons, on one line and in printable ASCII.

## mrscraper_scrape_markdown

Retrieve a page as clean Markdown. Browser rendering is optional. Requests also
send `markdown=true`, `html=false`, and `screenshot=false`.

| Parameter | Default | Description |
| --- | --- | --- |
| `url` | required | Absolute HTTP or HTTPS URL of the page to process. |
| `browserRendering` | — | Whether to load the page in a browser: true enables it, false disables it unless required. Omit to try without a browser first and switch automatically if blocked. waitForSelector forces true. |
| `timeout` | `300` | Maximum seconds to wait for the page to fully load before the request times out. Increase for slow or complex pages. |
| `warmStart` | `false` | Warm up session before going directly to the target URL. |
| `blockResources` | `false` | Block images, fonts, and stylesheets from loading. Speeds up scraping and reduces bandwidth usage. |
| `waitForSelector` | — | Pause until a specific CSS selector or text appears on the page. Useful for content that loads asynchronously after the initial page load. Requires a rendered page. Setting this parameter automatically forces browserRendering to true. |
| `geoCode` | — | Two-letter country code to load the page from, sent in lowercase. |
| `maxAge` | `0` | Return a cached result of the same request when it is newer than the selected age. Set to 0 to always fetch fresh results. A cached result costs the same tokens as the original scrape. |
| `maxRetries` | — | Maximum number of retries, as a nonnegative integer. Omit this parameter for no limit. |
| `tokenCap` | — | Maximum total tokens the scrape and its retries can use. Automatic retries are bounded by this cap, so the total tokens for a single run stay at or below the value you set. Omit for no limit. |
| `cookies` | — | Cookies to send to the target site, as name=value pairs separated by semicolons (URL-encoded), for pages behind a login session. The gateway sends them as the Cookie header and never forwards the parameter itself. A standard Cookie request header works too; this parameter wins when both are sent. Requests with cookies skip the result cache. |

## mrscraper_get_screenshot

Capture a base64 PNG screenshot of the full page, the first viewport, or a
custom viewport. Browser rendering is always enabled. The screenshot comes back
as an image. Requests also send `html=false`, `markdown=false`, and
`browserRendering=true`.

| Parameter | Default | Description |
| --- | --- | --- |
| `url` | required | Absolute HTTP or HTTPS URL of the page to process. |
| `screenshot` | `full` | full (default) captures the entire scroll height, top captures the first viewport, or a custom size WIDTHxHEIGHT with optional -ZOOM, e.g. 1280x800 or 1920x1080-75. Width/height 100 to 3840, zoom 25 to 300. |
| `timeout` | `300` | Maximum seconds to wait for the page to fully load before the request times out. Increase for slow or complex pages. |
| `waitForSelector` | — | Pause until a specific CSS selector or text appears on the page. Useful for content that loads asynchronously after the initial page load. Requires a rendered page. Setting this parameter automatically forces browserRendering to true. |
| `geoCode` | — | Two-letter country code to load the page from, sent in lowercase. |
| `maxAge` | `0` | Return a cached result of the same request when it is newer than the selected age. Set to 0 to always fetch fresh results. A cached result costs the same tokens as the original scrape. |
| `maxRetries` | — | Maximum number of retries, as a nonnegative integer. Omit this parameter for no limit. |
| `tokenCap` | — | Maximum total tokens the scrape and its retries can use. Automatic retries are bounded by this cap, so the total tokens for a single run stay at or below the value you set. Omit for no limit. |
| `cookies` | — | Cookies to send to the target site, as name=value pairs separated by semicolons (URL-encoded), for pages behind a login session. The gateway sends them as the Cookie header and never forwards the parameter itself. A standard Cookie request header works too; this parameter wins when both are sent. Requests with cookies skip the result cache. |

## mrscraper_scrape_brand

Extract a website's colors, typography, logos, and social links as JSON. The
brand is in `data.brand`. Requests send `action=brand-scraping` and
`bundle=none` with the URL.

| Parameter | Default | Description |
| --- | --- | --- |
| `url` | required | Absolute HTTP or HTTPS URL of the page to process. |

## mrscraper_scrape_json

Extract structured JSON from a page using a natural-language prompt. The
extracted data is in `data`, and a screenshot comes back as an image. Requests
also send `agent=general`.

| Parameter | Default | Description |
| --- | --- | --- |
| `url` | required | Absolute HTTP or HTTPS URL of the page to process. |
| `prompt` | `Extract all data as complete as possible.` | Describe the data shape you want back (e.g. fields like title, price, rating). This prompt only parses the scraped content. It cannot instruct the scraper flow itself. |
| `html` | `true` | Whether to include the page HTML in the response. |
| `browserRendering` | — | Whether to load the page in a browser: true enables it, false disables it unless required. Omit to try without a browser first and switch automatically if blocked. waitForSelector forces true. |
| `timeout` | `300` | Maximum seconds to wait for the page to fully load before the request times out. Increase for slow or complex pages. |
| `warmStart` | `false` | Warm up session before going directly to the target URL. |
| `blockResources` | `false` | Block images, fonts, and stylesheets from loading. Speeds up scraping and reduces bandwidth usage. |
| `waitForSelector` | — | Pause until a specific CSS selector or text appears on the page. Useful for content that loads asynchronously after the initial page load. Requires a rendered page. Setting this parameter automatically forces browserRendering to true. |
| `geoCode` | — | Two-letter country code to load the page from, sent in lowercase. |
| `maxAge` | `0` | Return a cached result of the same request when it is newer than the selected age. Set to 0 to always fetch fresh results. A cached result costs the same tokens as the original scrape. |
| `maxRetries` | — | Maximum number of retries, as a nonnegative integer. Omit this parameter for no limit. |
| `screenshot` | `false` | Whether to include a base64 screenshot in the response. |
| `tokenCap` | — | Maximum total tokens the scrape and its retries can use. Automatic retries are bounded by this cap, so the total tokens for a single run stay at or below the value you set. Omit for no limit. |

## mrscraper_scrape

Use this when you want MrScraper to create an AI scraper run from natural-language
instructions.

| Parameter         | Description                                    |
| ----------------- | ---------------------------------------------- |
| `url`             | Target page or site                            |
| `message`         | What to extract                                |
| `agent`           | `general`, `listing`, or `map`                 |
| `proxyCountry`    | Optional ISO country code                      |
| `maxDepth`        | `map` agent only                               |
| `maxPages`        | `map` agent only                               |
| `limit`           | `map` agent only                               |
| `includePatterns` | `map` agent only; regex patterns joined with `\|\|` |
| `excludePatterns` | `map` agent only; regex patterns joined with `\|\|` |

## mrscraper_rerun_ai_scraper

Reuse an existing AI scraper on a new URL.

| Parameter         | Description                                    |
| ----------------- | ---------------------------------------------- |
| `scraperId`       | Existing AI scraper ID                         |
| `url`             | Target page or site                            |
| `maxDepth`        | `map` agent only                               |
| `maxPages`        | `map` agent only                               |
| `limit`           | `map` agent only                               |
| `includePatterns` | `map` agent only; regex patterns joined with `\|\|` |
| `excludePatterns` | `map` agent only; regex patterns joined with `\|\|` |

## mrscraper_bulk_rerun_ai_scraper

Reuse an existing AI scraper across multiple URLs.

| Parameter   | Description             |
| ----------- | ----------------------- |
| `scraperId` | Existing AI scraper ID  |
| `urls`      | One or more target URLs |

## mrscraper_rerun_manual_scraper

Reuse an existing manual scraper on a new URL.

| Parameter   | Description                |
| ----------- | -------------------------- |
| `scraperId` | Existing manual scraper ID |
| `url`       | Target page or site        |

## mrscraper_bulk_rerun_manual_scraper

Reuse an existing manual scraper across multiple URLs.

| Parameter   | Description                |
| ----------- | -------------------------- |
| `scraperId` | Existing manual scraper ID |
| `urls`      | One or more target URLs    |

## mrscraper_get_all_results

Browse previous MrScraper runs with optional paging and filtering.

| Parameter         | Description                      |
| ----------------- | -------------------------------- |
| `sortField`       | Sort column such as `updatedAt`  |
| `sortOrder`       | `ASC` or `DESC`                  |
| `pageSize`        | Number of results per page       |
| `page`            | Page number starting at 1        |
| `search`          | Optional text search             |
| `dateRangeColumn` | Optional date field to filter by |
| `startAt`         | Optional ISO start timestamp     |
| `endAt`           | Optional ISO end timestamp       |

## mrscraper_get_result_by_id

Fetch one detailed result object by result ID.

| Parameter  | Description        |
| ---------- | ------------------ |
| `resultId` | Result ID to fetch |

## Tips

- Use `web_search` or `mrscraper_web_search` to find pages, then fetch or scrape the ones you need.
- Start with `web_fetch` in a non-sandboxed session, `mrscraper_scrape_markdown`, or `mrscraper_fetch_html` when you mainly need page contents.
- Use `mrscraper_scrape_json` for structured data from one page, and `mrscraper_scrape` to create a reusable AI scraper.
- Use the rerun tools once you already have a saved scraper ID and want to reuse it.
- Use the result tools when you need to inspect prior jobs rather than launch a new scrape.
- Prefer the `map` agent only when the task really needs multi-page crawling.
