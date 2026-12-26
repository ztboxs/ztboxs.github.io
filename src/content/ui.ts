// 按钮、提示和给读屏软件的说明。英文版在 en/ 里，两边的结构必须一样。

export const ui = {
  lang: "zh-CN",
  // 换到另一种语言。
  other: { label: "English", lang: "en", home: "/en/" },

  comma: "，",
  and: "、",
  // 两句话之间。
  gap: "",

  start: "开始游戏",
  leave: "离开",
  read: "阅读模式",
  readAll: "直接阅读全文",
  fold: "收起，看全景",
  hint: "拖动环顾，滚轮或双指缩放，点击发光的灯笼开门",
  loading: (percent: number) => `城堡正在走过来，${percent}%`,
  toIsland: "回到岛上",
  // 电脑上看不到小岛和游戏时，说明原因。
  noIsland:
    "这个浏览器没有开启 3D 画面，所以看不到小岛，也玩不了游戏。请在浏览器设置里搜索「图形加速」或「硬件加速」，打开后重启浏览器再来。",
  brokenIsland: "小岛没能打开，可能是网络中断。刷新页面可以再试一次。",
  toTop: "回到开头",
  sections: "栏目",
  where: "去哪里",
  castleDoor: "城堡之门",
  door: (name: string, label: string) => `${name}之门，前往${label}`,
  shutDoor: "关上这扇门，回到岛上",
  otherDoors: "别的门",
  space: "空格",

  period: "时间",
  role: "角色",
  stage: "实际阶段",
  glance: "项目速览",
  unfold: "读完整经过",
  foldUp: "收起",
  methods: "工作方式",
  together: "协作方式",

  // 装了访客统计才显示。
  counted:
    "本站用 Umami 统计访问来源、设备和点击，不用 Cookie，也不记录姓名、联系方式和输入的内容。",

  direct: "直接联系",
  wechat: (id: string) => `微信 ${id}，点一下复制`,
  copied: (id: string) => `已复制 ${id}`,

  material: {
    close: "关上",
    play: (name: string, length: string) => `播放 ${name} 的视频，${length}`,
    enlarge: "放大看",
    shrink: "缩小",
    chapters: "视频章节",
    elsewhere: "在 YouTube 中观看",
    blocked: "视频放在 YouTube 上，有些网络打不开。",
  },
}

// 网页标题，和发到聊天软件里时显示的几行字。
export const head = {
  title: "艾伦 · 技术负责人",
  description:
    "艾伦，上海。技术负责人、全栈开发与 AI 产品实践，做过独立产品与早期创业团队的研发。",
  shareTitle: "艾伦，技术负责人",
  shareText:
    "从产品想法，到真实可用的系统。技术负责人、全栈开发与 AI 产品实践，目前在上海。",
  shareAlt: "湖心小岛上，一座会走路的城堡。",
  locale: "zh_CN",
}
