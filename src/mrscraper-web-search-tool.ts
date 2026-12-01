import { Type } from "@sinclair/typebox";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-runtime";
import {
  jsonResult,
  readNumberParam,
  readStringParam,
} from "openclaw/plugin-sdk/provider-web-fetch";
import { runMrScraperWebSearch } from "./mrscraper-client.js";

const MrScraperWebSearchToolSchema = Type.Object(
  {
    query: Type.String({
      description: "Search query text, trimmed before sending, containing 1 to 1000 characters.",
      minLength: 1,
      maxLength: 1000,
    }),
    country: Type.Optional(
      Type.String({
        description: "Two-letter country code to search from, sent in lowercase.",
        pattern: "^[A-Za-z]{2}$",
      }),
    ),
    numResults: Type.Optional(
      Type.Integer({
        description:
          "Number of search results to request, as an integer from 10 to 100. Fewer results may be returned.",
        minimum: 10,
        maximum: 100,
        default: 10,
      }),
    ),
  },
  { additionalProperties: false },
);

export function createMrScraperWebSearchTool(api: OpenClawPluginApi) {
  return {
    name: "mrscraper_web_search",
    label: "MrScraper Web Search",
    description:
      "Search the web and return ranked results with titles, URLs, descriptions, and sources.",
    parameters: MrScraperWebSearchToolSchema,
    execute: async (
      _toolCallId: string,
      rawParams: Record<string, unknown>,
      signal?: AbortSignal,
    ) =>
      jsonResult(
        await runMrScraperWebSearch({
          cfg: api.config,
          query: readStringParam(rawParams, "query", { required: true }),
          country: readStringParam(rawParams, "country"),
          numResults: readNumberParam(rawParams, "numResults", { integer: true }),
          signal,
        }),
      ),
  };
}
