import { Type } from "@sinclair/typebox";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-runtime";
import { readNumberParam, readStringParam } from "openclaw/plugin-sdk/provider-web-fetch";
import { runMrScraperScrapeJson } from "./mrscraper-client.js";
import {
  blockResourcesParam,
  browserRenderingParam,
  geoCodeParam,
  jsonResultWithScreenshot,
  maxAgeParam,
  maxRetriesParam,
  pageUrlParam,
  readBooleanParam,
  timeoutParam,
  tokenCapParam,
  waitForSelectorParam,
  warmStartParam,
} from "./mrscraper-page-params.js";

const MrScraperScrapeJsonSchema = Type.Object(
  {
    url: pageUrlParam,
    prompt: Type.Optional(
      Type.String({
        description:
          "Describe the data shape you want back (e.g. fields like title, price, rating). This prompt only parses the scraped content. It cannot instruct the scraper flow itself.",
        minLength: 1,
        default: "Extract all data as complete as possible.",
      }),
    ),
    html: Type.Optional(
      Type.Boolean({
        description: "Whether to include the page HTML in the response.",
        default: true,
      }),
    ),
    browserRendering: browserRenderingParam,
    timeout: timeoutParam,
    warmStart: warmStartParam,
    blockResources: blockResourcesParam,
    waitForSelector: waitForSelectorParam,
    geoCode: geoCodeParam,
    maxAge: maxAgeParam,
    maxRetries: maxRetriesParam,
    screenshot: Type.Optional(
      Type.Boolean({
        description: "Whether to include a base64 screenshot in the response.",
        default: false,
      }),
    ),
    tokenCap: tokenCapParam,
  },
  { additionalProperties: false },
);

export function createMrScraperScrapeJsonTool(api: OpenClawPluginApi) {
  return {
    name: "mrscraper_scrape_json",
    label: "MrScraper Scrape JSON",
    description: "Extract structured JSON from a page using a natural-language prompt.",
    parameters: MrScraperScrapeJsonSchema,
    execute: async (
      _toolCallId: string,
      rawParams: Record<string, unknown>,
      signal?: AbortSignal,
    ) =>
      jsonResultWithScreenshot(
        await runMrScraperScrapeJson({
          cfg: api.config,
          url: readStringParam(rawParams, "url", { required: true }),
          prompt: readStringParam(rawParams, "prompt"),
          html: readBooleanParam(rawParams, "html"),
          browserRendering: readBooleanParam(rawParams, "browserRendering"),
          timeout: readNumberParam(rawParams, "timeout", { integer: true }),
          warmStart: readBooleanParam(rawParams, "warmStart"),
          blockResources: readBooleanParam(rawParams, "blockResources"),
          waitForSelector: readStringParam(rawParams, "waitForSelector"),
          geoCode: readStringParam(rawParams, "geoCode"),
          maxAge: readNumberParam(rawParams, "maxAge", { integer: true }),
          maxRetries: readNumberParam(rawParams, "maxRetries", { integer: true }),
          screenshot: readBooleanParam(rawParams, "screenshot"),
          tokenCap: readNumberParam(rawParams, "tokenCap", { integer: true }),
          signal,
        }),
      ),
  };
}
