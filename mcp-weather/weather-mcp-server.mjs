// weather-mcp-server.mjs – minimal MCP server (Session 5 stretch task)
// Wraps the free Open-Meteo API (no API key). Transport: stdio.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "weather", version: "1.0.0" });

async function getJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (res.status === 429) throw new Error("Rate limited by the weather API. Try again in a minute.");
    if (!res.ok) throw new Error(`Weather API error: HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const text = (t) => ({ content: [{ type: "text", text: t }] });
const fail = (t) => ({ content: [{ type: "text", text: t }], isError: true });

server.registerTool(
  "find_city",
  {
    title: "Find city",
    description: "Find the latitude/longitude of a city by name. Use this before get_forecast.",
    inputSchema: { name: z.string().min(2).describe("City name, e.g. 'Da Nang'") },
  },
  async ({ name }) => {
    try {
      const data = await getJson(
        `https://geocoding-api.open-meteo.com/v1/search?count=3&name=${encodeURIComponent(name)}`
      );
      if (!data.results?.length) return text(`No city found for "${name}".`);
      return text(
        data.results
          .map((c) => `${c.name}, ${c.country} – lat ${c.latitude}, lon ${c.longitude}`)
          .join("\n")
      );
    } catch (e) {
      return fail(e instanceof Error ? e.message : String(e));
    }
  }
);

server.registerTool(
  "get_forecast",
  {
    title: "Get forecast",
    description: "Daily max/min temperature (°C) and rain probability for the next N days.",
    inputSchema: {
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      days: z.number().int().min(1).max(7).default(3),
    },
  },
  async ({ latitude, longitude, days }) => {
    try {
      const d = await getJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
          `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
          `&forecast_days=${days}&timezone=auto`
      );
      const rows = d.daily.time.map(
        (t, i) =>
          `${t}: ${d.daily.temperature_2m_min[i]}–${d.daily.temperature_2m_max[i]}°C, ` +
          `rain ${d.daily.precipitation_probability_max[i]}%`
      );
      return text(rows.join("\n"));
    } catch (e) {
      return fail(e instanceof Error ? e.message : String(e));
    }
  }
);

console.error("weather MCP server running on stdio");
await server.connect(new StdioServerTransport());
