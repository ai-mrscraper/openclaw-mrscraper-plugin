import { Type } from "@sinclair/typebox";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-runtime";
import { readNumberParam, readStringParam } from "openclaw/plugin-sdk/provider-web-fetch";
import { runMrScraperGetScreenshot } from "./mrscraper-client.js";
import {
  cookiesParam,
  geoCodeParam,
  jsonResultWithScreenshot,
  maxAgeParam,
  maxRetriesParam,
  pageUrlParam,
  SCREENSHOT_AREA_PATTERN,
  timeoutParam,
  tokenCapParam,
  waitForSelectorParam,
} from "./mrscraper-page-params.js";

const MrScraperGetScreenshotSchema = Type.Object(
  {
    url: pageUrlParam,
    screenshot: Type.Optional(
      Type.String({
        description:
          "full (default) captures the entire scroll height, top captures the first viewport, or a custom size WIDTHxHEIGHT with optional -ZOOM, e.g. 1280x800 or 1920x1080-75. Width/height 100 to 3840, zoom 25 to 300.",
        pattern: SCREENSHOT_AREA_PATTERN,
        default: "full",
      }),
    ),
    timeout: timeoutParam,
    waitForSelector: waitForSelectorParam,
    geoCode: geoCodeParam,
    maxAge: maxAgeParam,
    maxRetries: maxRetriesParam,
    tokenCap: tokenCapParam,
    cookies: cookiesParam,
  },
  { additionalProperties: false },
);

export function createMrScraperGetScreenshotTool(api: OpenClawPluginApi) {
  return {
    name: "mrscraper_get_screenshot",
    label: "MrScraper Get Screenshot",
    description:
      "Capture a base64 PNG screenshot of the full page, the first viewport, or a custom viewport. Browser rendering is always enabled.",
    parameters: MrScraperGetScreenshotSchema,
    execute: async (
      _toolCallId: string,
      rawParams: Record<string, unknown>,
      signal?: AbortSignal,
    ) =>
      jsonResultWithScreenshot(
        await runMrScraperGetScreenshot({
          cfg: api.config,
          url: readStringParam(rawParams, "url", { required: true }),
          screenshot: readStringParam(rawParams, "screenshot"),
          timeout: readNumberParam(rawParams, "timeout", { integer: true }),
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
