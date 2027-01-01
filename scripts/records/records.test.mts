import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { test } from "node:test";
import { MACHINES } from "../../components/records/cloud";
import { LOTS, tally } from "../../components/records/lots";
import { SECTORS } from "../../lib/content/sectors";

test("every machine has its baked sheets and a still for browsers without WebGL", () => {
  for (const machine of MACHINES) {
    assert.equal(statSync(`public/records/${machine}.bin`).size, 100_000, machine);
    assert.ok(existsSync(`public/records/${machine}.webp`), machine);
  }
  for (const sector of SECTORS) assert.ok(MACHINES.includes(sector.machine), sector.slug);
});

test("the example register adds up to the 300 lots it claims", () => {
  assert.equal(LOTS.length, 300);
  assert.equal(new Set(LOTS.map(lot => lot.id)).size, 300);
  assert.equal(tally("clear", "match", "retest", "missing", "conflict"), 300);
  assert.equal(tally("match", "retest"), 14);
  assert.equal(tally("retest"), 5);
  assert.equal(tally("missing"), 12);
  assert.equal(tally("conflict"), 6);
});
