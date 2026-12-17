import test from "node:test";
import assert from "node:assert/strict";
import { excuses, getExcuse } from "../src/excuse.js";

test("返回第一条借口", () => {
  assert.equal(getExcuse(0), "我的猫咬断了网线");
});

test("返回最后一条借口", () => {
  assert.equal(getExcuse(excuses.length - 1), "我的 CI/CD 流水线吃掉了我的作业");
});

test("越界时返回兜底文案，而不是 undefined", () => {
  assert.equal(getExcuse(999), "没有借口了，只能老实上班");
});

test("借口库至少有 3 条，按钮点了才有变化", () => {
  assert.ok(excuses.length >= 3);
});
