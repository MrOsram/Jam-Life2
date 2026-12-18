import { test } from "node:test";
import assert from "node:assert/strict";
import { ApiError, apiFetch } from "../lib/api.ts";

test("HTML gateway errors are replaced with a safe API message", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("<!doctype html><html><body>Not Found</body></html>", {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });

  try {
    await assert.rejects(apiFetch("/subscriptions/products/", { auth: false }), (error: unknown) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 404);
      assert.equal(error.message, "درخواست به سرور ناموفق بود.");
      assert.doesNotMatch(error.message, /html|Not Found/i);
      assert.equal(error.data, null);
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("structured API error details remain visible and bounded", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ detail: "محصول پیدا نشد.", code: "not_found" }), {
    status: 404,
    headers: { "Content-Type": "application/json" },
  });

  try {
    await assert.rejects(apiFetch("/subscriptions/products/", { auth: false }), (error: unknown) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 404);
      assert.equal(error.message, "محصول پیدا نشد.");
      assert.equal(error.code, "not_found");
      return true;
    });

    globalThis.fetch = async () => new Response(JSON.stringify({ detail: "x".repeat(1000) }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
    await assert.rejects(apiFetch("/subscriptions/products/", { auth: false }), (error: unknown) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.message.length, 500);
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("malformed JSON error responses use a safe status message", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("{not-json", {
    status: 502,
    headers: { "Content-Type": "application/json" },
  });

  try {
    await assert.rejects(apiFetch("/subscriptions/products/", { auth: false }), (error: unknown) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 502);
      assert.equal(error.message, "درخواست به سرور ناموفق بود.");
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
