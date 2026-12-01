import { Type } from "@sinclair/typebox";
import { jsonResult } from "openclaw/plugin-sdk/provider-web-fetch";
import type { MrScraperScreenshot } from "./mrscraper-client.js";

// Page inputs of the MrScraper Scraper API, described as in the Standard Service Reference v1.3.

export const SCREENSHOT_AREA_PATTERN = "^(full|top|[0-9]{3,4}x[0-9]{3,4}(-[0-9]{2,3})?)$";

export const pageUrlParam = Type.String({
  description: "Absolute HTTP or HTTPS URL of the page to process.",
});

export const browserRenderingParam = Type.Optional(
  Type.Boolean({
    description:
      "Whether to load the page in a browser: true enables it, false disables it unless required. Omit to try without a browser first and switch automatically if blocked. waitForSelector forces true.",
  }),
);

export const timeoutParam = Type.Optional(
  Type.Integer({
    description:
      "Maximum seconds to wait for the page to fully load before the request times out. Increase for slow or complex pages.",
    minimum: 1,
    maximum: 330,
    default: 300,
  }),
);

export const warmStartParam = Type.Optional(
  Type.Boolean({
    description: "Warm up session before going directly to the target URL.",
    default: false,
  }),
);

export const blockResourcesParam = Type.Optional(
  Type.Boolean({
    description:
      "Block images, fonts, and stylesheets from loading. Speeds up scraping and reduces bandwidth usage.",
    default: false,
  }),
);

export const waitForSelectorParam = Type.Optional(
  Type.String({
    description:
      "Pause until a specific CSS selector or text appears on the page. Useful for content that loads asynchronously after the initial page load. Requires a rendered page. Setting this parameter automatically forces browserRendering to true.",
    minLength: 1,
    maxLength: 500,
  }),
);

export const geoCodeParam = Type.Optional(
  Type.String({
    description: "Two-letter country code to load the page from, sent in lowercase.",
    pattern: "^[A-Za-z]{2}$",
  }),
);

export const maxAgeParam = Type.Optional(
  Type.Integer({
    description:
      "Return a cached result of the same request when it is newer than the selected age. Set to 0 to always fetch fresh results. A cached result costs the same tokens as the original scrape.",
    minimum: 0,
    maximum: 604_800_000,
    default: 0,
  }),
);

export const maxRetriesParam = Type.Optional(
  Type.Integer({
    description:
      "Maximum number of retries, as a nonnegative integer. Omit this parameter for no limit.",
    minimum: 0,
  }),
);

export const tokenCapParam = Type.Optional(
  Type.Integer({
    description:
      "Maximum total tokens the scrape and its retries can use. Automatic retries are bounded by this cap, so the total tokens for a single run stay at or below the value you set. Omit for no limit.",
    minimum: 0,
  }),
);

export const cookiesParam = Type.Optional(
  Type.String({
    description:
      "Cookies to send to the target site, as name=value pairs separated by semicolons (URL-encoded), for pages behind a login session. The gateway sends them as the Cookie header and never forwards the parameter itself. A standard Cookie request header works too; this parameter wins when both are sent. Requests with cookies skip the result cache.",
    minLength: 1,
  }),
);

export function readBooleanParam(params: Record<string, unknown>, key: string): boolean | undefined {
  const value = params[key];
  return typeof value === "boolean" ? value : undefined;
}

/** The JSON tool result, with a screenshot sent to the model as an image rather than base64 text. */
export function jsonResultWithScreenshot(
  result: Record<string, unknown> & { screenshot?: MrScraperScreenshot },
) {
  const { screenshot, ...payload } = result;
  const json = jsonResult(payload);
  return screenshot
    ? {
        ...json,
        content: [
          ...json.content,
          { type: "image" as const, data: screenshot.data, mimeType: screenshot.mimeType },
        ],
      }
    : json;
}
