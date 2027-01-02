import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { MACHINES, PARTS, unpack } from "../../components/records/holo";
import { RECORDS } from "../../components/records/labels";
import { LOTS, tally } from "../../components/records/lots";
import { SECTORS } from "../../lib/content/sectors";

test("every machine unpacks into named parts, each with a record, and has a still for browsers without WebGL", () => {
  for (const machine of MACHINES) {
    const file = readFileSync(`public/records/${machine}.bin`), model = unpack(new Uint8Array(file).buffer);
    assert.ok(file.length < 400_000, `${machine} is ${file.length} bytes`);
    assert.ok([...model.hub, ...model.drift].length === 6 && [...model.hub, ...model.drift].every(Number.isFinite), `${machine} needs a hub and a drift`);
    assert.ok(model.index.length > 0 && model.lines.byteLength > 0, machine);
    assert.deepEqual([...model.parts].sort(), Object.keys(RECORDS[machine]).sort(), machine);
    assert.ok(model.parts.length <= PARTS, `${machine} has more parts than the shaders hold`);
    const sampled = new Set(Array.from({ length: model.samples.length / 8 }, (_, i) => model.samples[i * 8 + 6]));
    assert.equal(sampled.size, model.parts.length, `${machine} has a part no record can fly to`);
    for (const still of [machine, `${machine}-menu`]) assert.ok(existsSync(`public/records/${still}.webp`), still);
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
