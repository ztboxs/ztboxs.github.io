// 统计后台（Umami）里显示的名字，只有艾伦自己看，所以两种语言共用这一份。
import type { DoorId } from "./site"

export const tally = {
  door: {
    harbor: "看栏目：精选项目",
    meadow: "看栏目：其他经历",
    hearth: "看栏目：关于我",
    night: "看栏目：经历与联系",
  } satisfies Record<DoorId, string>,
  // 按项目的 id。
  open: (id: string) => `打开素材：${id}`,
  play: (id: string) => `播放视频：${id}`,
  mail: "点了邮箱",
  wechat: "复制了微信",
  link: (host: string) => `点了外链：${host}`,

  game: "进入游戏",
  // 按章节的 id。
  chapter: (id: string) => `玩到：${chapters[id] ?? id}`,
  ending: "玩到：结局",

  noIsland: "没有小岛：图形加速没开",
  brokenIsland: "没有小岛：加载失败",
}

const chapters: Record<string, string> = {
  prologue: "序章",
  listen: "第一章",
  see: "第二章",
  wind: "第三章",
  hill: "第四章",
  fire: "第五章",
}
