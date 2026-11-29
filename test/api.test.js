import test from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.js";
import { createNet } from "../src/net.js";
import { buildSources, stubFetch, CASES, PRE, POST } from "./fixtures.js";

const net = () => createNet({ fetchImpl: stubFetch(buildSources()), limits: { retryDelayMs: 1 } });
const get = (path) => handleApi(new URL("https://fiqhreference.org" + path), net());

test("/api/search all four madhhabs", async () => {
  const { status, body } = await get("/api/search?q=" + encodeURIComponent("لمس المرأة") + "&madhhab=all");
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body.results), ["hanafi", "maliki", "shafii", "hanbali"]);
  assert.equal(body.results.shafii.matches[0].entry_id, CASES.shafii.entry);
});

test("/api/search one madhhab", async () => {
  const { status, body } = await get("/api/search?q=" + encodeURIComponent("مس الذكر") + "&madhhab=hanafi");
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body.results), ["hanafi"]);
});

test("/api/search further sections: schools already fully searched report exhausted", async () => {
  const { status, body } = await get("/api/search?q=" + encodeURIComponent("لمس") + "&madhhab=all&start=3&count=4");
  assert.equal(status, 200);
  for (const s of Object.keys(body.results)) assert.equal(body.results[s].exhausted, true);
});

test("/api/passage returns Arabic text", async () => {
  const c = CASES.hanbali;
  const { status, body } = await get(`/api/passage?madhhab=hanbali&shard=1&entry=${c.entry}`);
  assert.equal(status, 200);
  assert.equal(body.arabic, PRE + c.quote + POST);
});

test("API rejects bad input with 400 and a clear message", async () => {
  for (const path of [
    "/api/search?q=&madhhab=all",
    "/api/search?q=" + encodeURIComponent("لمس") + "&madhhab=zahiri",
    "/api/search?q=" + encodeURIComponent("لمس") + "&count=99",
    "/api/search?q=" + encodeURIComponent("لمس") + "&start=-1",
    "/api/passage?madhhab=hanafi&shard=1&entry=../../etc",
    "/api/passage?madhhab=hanafi&shard=abc&entry=b1_r1",
    "/api/search?q=" + "ا".repeat(201),
  ]) {
    const { status, body } = await get(path);
    assert.equal(status, 400, path);
    assert.ok(body.message, path);
  }
});
