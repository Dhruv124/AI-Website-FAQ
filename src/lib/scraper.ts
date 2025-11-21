import axios from "axios";
import * as cheerio from "cheerio";

export async function scrapeWebsite(url: string) {
  if (!url) {
    throw new Error("URL is required");
  }

  const response = await axios.get(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
    timeout: 15000,
  });

  const $ = cheerio.load(response.data);
  $("script, style, noscript").remove();

  const text = $("body")
    .text()
    .replace(/\s+/g, " ")
    .replace(/\n+/g, " ")
    .trim();

  if (!text) {
    throw new Error("No text content found on the page");
  }

  return text;
}

