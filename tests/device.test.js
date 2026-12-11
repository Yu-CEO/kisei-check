/**
 * device.test.js：機種ごとの案内の出し分け（device_pick.js）。AC-3。
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("./helpers");
const Device = load("device_pick.js");
const Flow = load("check_flow.js");
const Items = load("check_items.js");

const settingItems = Items.ITEMS.filter((item) => item.kind === "setting");

test("AC-3 iPhone を選ぶと iPhone の案内だけ", () => {
  settingItems.forEach((item) => {
    const guides = Device.guidesFor(item, "ios");
    assert.strictEqual(guides.length, 1);
    assert.strictEqual(guides[0].text, item.ios);
    assert.strictEqual(guides[0].showLabel, false);
  });
});

test("AC-3 Android を選ぶと Android の案内だけ", () => {
  settingItems.forEach((item) => {
    const guides = Device.guidesFor(item, "android");
    assert.strictEqual(guides.length, 1);
    assert.strictEqual(guides[0].text, item.android);
  });
});

test("AC-3 わからないを選ぶと両方の案内が、札つきで出る", () => {
  settingItems.forEach((item) => {
    const guides = Device.guidesFor(item, "unknown");
    assert.deepStrictEqual(guides.map((g) => g.os), ["ios", "android"]);
    assert.ok(guides.every((g) => g.showLabel));
  });
});

test("AC-3 途中で機種を変えると、同じ項目の案内がその場で変わる", () => {
  const flow = Flow.createFlow(Items.ITEMS.length);
  Flow.begin(flow);
  const item = Items.ITEMS[flow.index];
  Flow.setDevice(flow, "ios");
  assert.strictEqual(Device.guidesFor(item, flow.device)[0].os, "ios");
  Flow.setDevice(flow, "android");
  assert.strictEqual(Device.guidesFor(item, flow.device)[0].os, "android");
  assert.strictEqual(flow.index, 0);
  assert.strictEqual(Flow.setDevice(flow, "windows"), false);
});

test("AC-3 最初の機種は「わからない」（両方の案内）", () => {
  assert.strictEqual(Flow.createFlow(7).device, "unknown");
});
