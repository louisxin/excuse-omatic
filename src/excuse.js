// 业务核心：借口库与取值函数（纯函数，前后端无关，方便单元测试）
export const excuses = [
  "我的猫咬断了网线",
  "我的键盘正在罢工",
  "咖啡正在调试中",
  "我的 CI/CD 流水线吃掉了我的作业",
];

/**
 * 按索引取一条借口。
 * 越界（或非法值）时返回兜底文案，而不是 undefined。
 */
export function getExcuse(index) {
  return excuses[index] ?? "没有借口了，只能老实上班";
}
