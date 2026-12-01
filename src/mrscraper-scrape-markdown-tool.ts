import { Type } from "@sinclair/typebox";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-runtime";
import {
  jsonResult,
  readNumberParam,
  readStringParam,
} from "openclaw/plugin-sdk/provider-web-fetch";
import { runMrScraperScrapeMarkdown } from "./mrscraper-client.js";
import {
  blockResourcesParam,
  browserRenderingParam,
  cookiesParam,
  geoCodeParam,
  maxAgeParam,
  maxRetriesParam,
  pageUrlParam,
  readBooleanParam,
  timeoutParam,
  tokenCapParam,
  waitForSelectorParam,
  warmStartParam,
} from "./mrscraper-page-params.js";

const MrScraperScrapeMarkdownSchema = Type.Object(
  {
    url: pageUrlParam,
    browserRendering: browserRenderingParam,
    timeout: timeoutParam,
    warmStart: warmStartParam,
    blockResources: blockResourcesParam,
    waitForSelector: waitForSelectorParam,
    geoCode: geoCodeParam,
    maxAge: maxAgeParam,
    maxRetries: maxRetriesParam,
    tokenCap: tokenCapParam,
    cookies: cookiesParam,
  },
  { additionalProperties: false },
);

export function createMrScraperScrapeMarkdownTool(api: OpenClawPluginApi) {
  return {
    name: "mrscraper_scrape_markdown",
    label: "MrScraper Scrape Markdown",
    description: "Retrieve a page as clean Markdown. Browser rendering is optional.",
    parameters: MrScraperScrapeMarkdownSchema,
    execute: async (
      _toolCallId: string,
      rawParams: Record<string, unknown>,
      signal?: AbortSignal,
    ) =>
      jsonResult(
        await runMrScraperScrapeMarkdown({
          cfg: api.config,
          url: readStringParam(rawParams, "url", { required: true }),
          browserRendering: readBooleanParam(rawParams, "browserRendering"),
          timeout: readNumberParam(rawParams, "timeout", { integer: true }),
          warmStart: readBooleanParam(rawParams, "warmStart"),
          blockResources: readBooleanParam(rawParams, "blockResources"),
          waitForSelector: readStringParam(rawParams, "waitForSelector"),
          geoCode: readStringParam(rawParams, "geoCode"),
          maxAge: readNumberParam(rawParams, "maxAge", { integer: true }),
          maxRetries: readNumberParam(rawParams, "maxRetries", { integer: true }),
          tokenCap: readNumberParam(rawParams, "tokenCap", { integer: true }),
          cookies: readStringParam(rawParams, "cookies"),
          signal,
        }),
      ),
  };
}
