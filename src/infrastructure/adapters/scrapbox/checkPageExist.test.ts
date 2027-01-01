import { assertEquals, assertRejects } from "std/assert/mod.ts";
import { checkPageExist } from "./checkPageExist.ts";

const withFetchStatus = async (
  status: number,
  run: (requestedUrls: string[]) => Promise<void>,
): Promise<void> => {
  const originalFetch = globalThis.fetch;
  const requestedUrls: string[] = [];
  globalThis.fetch = (input) => {
    requestedUrls.push(String(input));
    return Promise.resolve(new Response("body", { status }));
  };
  try {
    await run(requestedUrls);
  } finally {
    globalThis.fetch = originalFetch;
  }
};

Deno.test("checkPageExist returns true for an existing page, asking the /text endpoint", async () => {
  await withFetchStatus(200, async (requestedUrls) => {
    assertEquals(
      await checkPageExist("katayama8000", "Page Count 2026-12"),
      true,
    );
    assertEquals(requestedUrls, [
      "https://scrapbox.io/api/pages/katayama8000/Page%20Count%202026-12/text",
    ]);
  });
});

Deno.test("checkPageExist returns false when the page is not found", async () => {
  await withFetchStatus(404, async () => {
    assertEquals(await checkPageExist("katayama8000", "missing"), false);
  });
});

Deno.test("checkPageExist throws on any other status", async () => {
  await withFetchStatus(503, async () => {
    await assertRejects(
      () => checkPageExist("katayama8000", "Page Count 2026-12"),
      Error,
      "HTTP 503",
    );
  });
});
