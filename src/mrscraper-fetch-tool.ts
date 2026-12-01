import { Type } from "@sinclair/typebox";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-runtime";
import { readNumberParam, readStringParam } from "openclaw/plugin-sdk/provider-web-fetch";
import { runMrScraperFetchHtml } from "./mrscraper-client.js";
import {
  blockResourcesParam,
  browserRenderingParam,
  cookiesParam,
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

const MrScraperFetchHtmlSchema = Type.Object(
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
    screenshot: Type.Optional(
      Type.Boolean({
        description:
          "Capture a screenshot too (forces browser rendering). Set to true to include a screenshot, or false (default) for none.",
        default: false,
      }),
    ),
    tokenCap: tokenCapParam,
    cookies: cookiesParam,
    maxChars: Type.Optional(
      Type.Number({
        description: "Maximum characters to return.",
        minimum: 100,
      }),
    ),
  },
  { additionalProperties: false },
);

export function createMrScraperFetchHtmlTool(api: OpenClawPluginApi) {
  return {
    name: "mrscraper_fetch_html",
    label: "MrScraper Fetch HTML",
    description: "Retrieve the raw HTML of a page. Browser rendering is optional.",
    parameters: MrScraperFetchHtmlSchema,
    execute: async (_toolCallId: string, rawParams: Record<string, unknown>) =>
      jsonResultWithScreenshot(
        await runMrScraperFetchHtml({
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
          screenshot: readBooleanParam(rawParams, "screenshot"),
          tokenCap: readNumberParam(rawParams, "tokenCap", { integer: true }),
          cookies: readStringParam(rawParams, "cookies"),
          maxChars: readNumberParam(rawParams, "maxChars", { integer: true }),
        }),
      ),
  };
}
