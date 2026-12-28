export interface SocialLink {
  name: string;
  url: string;
  icon: "github" | "mail" | "globe" | "rss";
}

export interface ProjectItem {
  name: string;
  description: string;
  tags: string[];
  repoUrl: string;
  demoUrl?: string;
  status: "Active" | "Building" | "Archived";
  accentHue: number;
}

export interface PresetHue {
  name: string;
  hue: number;
}

export interface CategoryConfig {
  name: string;
  description: string;
  icon: "sparkles" | "book" | "bug" | "feather";
  /** 是否为首页优先展示的「精选技术专栏」 */
  featured?: boolean;
  /** 排序权重：数值越大越靠前 */
  priority: number;
}

export interface AppShowcaseItem {
  /** 对应 projects 中的项目名 */
  project: string;
  tagline: string;
  highlights: string[];
  /**
   * App 截图路径（放在 public/images/screens/ 下，如 '/images/screens/sunny-1.jpg'）。
   * 留空时会显示内置的示意界面。
   */
  screenshots: string[];
  mock: "tronclass" | "sunnyweather";
}

export type RoadmapStatus = "done" | "doing" | "todo";

export interface RoadmapStage {
  title: string;
  status: RoadmapStatus;
  period?: string;
  items: string[];
}

export interface RoadmapTrack {
  id: string;
  name: string;
  subtitle: string;
  icon: "android" | "agent";
  accentHue: number;
  stages: RoadmapStage[];
}

export const SITE_CONFIG = {
  title: "Jumao's Space",
  subtitle: "在代码与光影之间，记录值得回味的思考与作品",
  author: "Jumao",
  handle: "@jumao555",
  bio: "目前是一名大二学生，主攻 Android 客户端开发，同时持续探索 AI Agent 的设计与实践。",
  location: "China",
  statusText: "正在打磨新想法 ✨",
  avatar: "/images/avatar.jpg",
  defaultHue: 210,
  startYear: 2026,
  /** 建站时间，用于页脚「本站已运行」 */
  launchDate: "2026-11-24T15:30:00+08:00",
  /** 首页打字机轮播标语 */
  typingPhrases: [
    "在代码与光影之间，记录值得回味的思考与作品",
    "主攻 Android 客户端，用 Kotlin 打磨每一处细节",
    "正在学习 AI Agent，让工具学会自己思考",
    "记录踩过的坑，也记录成长的每一步",
  ],
  /**
   * Giscus 评论配置（基于 GitHub Discussions）。
   * repoId / categoryId 可在 https://giscus.app/zh-CN 生成，留空则不显示评论区。
   */
  giscus: {
    repo: "jumao555/jumao555.github.io",
    repoId: "R_kgDOQMhgmw",
    category: "Announcements",
    categoryId: "DIC_kwDOQMhgm84DNcsv",
  },
  githubUsername: "jumao555",
  email: "2124166371@qq.com",
  socials: [
    {
      name: "GitHub",
      url: "https://github.com/jumao555",
      icon: "github",
    },
    {
      name: "Email",
      url: "mailto:2124166371@qq.com",
      icon: "mail",
    },
    {
      name: "Site",
      url: "https://jumao555.github.io",
      icon: "globe",
    },
    {
      name: "RSS",
      url: "/rss.xml",
      icon: "rss",
    },
  ] as SocialLink[],

  presetHues: [
    { name: "晴空蓝", hue: 210 },
    { name: "翡翠青", hue: 172 },
    { name: "樱花粉", hue: 336 },
    { name: "暮光紫", hue: 262 },
    { name: "琥珀橙", hue: 28 },
  ] as PresetHue[],

  /** 博客固定文章大版块（修改此处可全站同步：首页、侧边栏、归档页） */
  categories: [
    {
      name: "技术专栏",
      description: "成体系的原理剖析、架构实践、性能调优与项目复盘",
      icon: "sparkles",
      featured: true,
      priority: 100,
    },
    {
      name: "学习笔记",
      description: "系统记录 Android 客户端与 AI Agent 的知识积累",
      icon: "book",
      priority: 0,
    },
    {
      name: "踩坑实录",
      description: "真实报错现场、排查思路与根因总结",
      icon: "bug",
      priority: 0,
    },
    {
      name: "成长随笔",
      description: "阶段复盘、学习方法与个人思考感悟",
      icon: "feather",
      priority: 0,
    },
  ] as CategoryConfig[],

  projects: [
    {
      name: "TronClass-Plus",
      description:
        "基于 Flutter 改造的 TronClass 校园客户端（重庆邮电大学适配版），完成重邮 CAS 统一身份认证与门户会话适配，修复登录页生命周期问题并加入手机端扫码诊断与异常记录。",
      tags: ["Flutter", "Dart", "Android", "CAS Auth"],
      repoUrl: "https://github.com/jumao555/TronClass-Plus",
      demoUrl: "https://github.com/jumao555/TronClass-Plus/releases",
      status: "Active",
      accentHue: 210,
    },
    {
      name: "StudyAgent",
      description:
        "基于 Python 与 OpenAI Function Calling 打造的学习笔记检索 Agent，支持目录浏览、多关键词评分检索与按行读取上下文，并基于 SQLite 实现多轮对话状态持久化。",
      tags: ["Python", "AI Agent", "Tool Use", "SQLite"],
      repoUrl: "https://github.com/jumao555/StudyAgent",
      status: "Building",
      accentHue: 172,
    },
    {
      name: "SunnyWeather",
      description:
        "《第一行代码》Android 实战天气应用，基于 Kotlin 与 MVVM 架构，结合 Retrofit、ViewModel、LiveData 与协程实现城市搜索及实时、多日天气预报展示。",
      tags: ["Kotlin", "Android", "MVVM", "Retrofit"],
      repoUrl: "https://github.com/jumao555/SunnyWeather",
      status: "Active",
      accentHue: 28,
    },
    {
      name: "Jumao's Space",
      description:
        "采用通透毛玻璃美学与动态色相系统打造的个人博客，基于 Vite + React 19 + TypeScript + Tailwind CSS v4 构建，通过 GitHub Actions 自动部署于 GitHub Pages。",
      tags: ["React 19", "TypeScript", "Tailwind v4", "GitHub Pages"],
      repoUrl: "https://github.com/jumao555/jumao555.github.io",
      demoUrl: "https://jumao555.github.io",
      status: "Active",
      accentHue: 262,
    },
  ] as ProjectItem[],

  appShowcase: [
    {
      project: "TronClass-Plus",
      tagline: "重邮同学的课堂签到好帮手",
      highlights: [
        "CAS 统一身份认证适配",
        "二维码 / 数字 / 雷达签到",
        "手机端错误诊断与脱敏",
      ],
      screenshots: [],
      mock: "tronclass",
    },
    {
      project: "SunnyWeather",
      tagline: "极简而清爽的 MVVM 天气应用",
      highlights: [
        "城市搜索与地点记忆",
        "实时天气 + 未来多日预报",
        "Retrofit + 协程 + LiveData",
      ],
      screenshots: [],
      mock: "sunnyweather",
    },
  ] as AppShowcaseItem[],

  roadmap: [
    {
      id: "android",
      name: "Android 客户端",
      subtitle: "主方向 · 从入门到能独立交付一个完整 App",
      icon: "android",
      accentHue: 140,
      stages: [
        {
          title: "Kotlin 与 Android 基础",
          status: "done",
          items: [
            "Kotlin 语法与函数式编程",
            "四大组件与生命周期",
            "《第一行代码》通读",
          ],
        },
        {
          title: "Jetpack 与 MVVM 架构",
          status: "done",
          items: [
            "ViewModel / LiveData",
            "Retrofit + Gson 网络请求",
            "Kotlin 协程异步处理",
            "实战：SunnyWeather",
          ],
        },
        {
          title: "跨平台与真实项目",
          status: "done",
          items: [
            "Flutter / Dart 开发",
            "CAS 登录与 Cookie 会话",
            "实战：TronClass-Plus",
          ],
        },
        {
          title: "Jetpack Compose 声明式 UI",
          status: "doing",
          items: [
            "Compose 布局与状态管理",
            "Flow / StateFlow",
            "Material 3 设计规范",
          ],
        },
        {
          title: "工程化与性能优化",
          status: "todo",
          items: [
            "Hilt 依赖注入",
            "Room 本地数据库",
            "启动 / 内存 / 卡顿优化",
            "模块化与组件化",
          ],
        },
        {
          title: "深入 Framework",
          status: "todo",
          items: [
            "Handler 消息机制",
            "View 绘制与事件分发",
            "Binder 与 AMS 原理",
          ],
        },
      ],
    },
    {
      id: "agent",
      name: "AI Agent",
      subtitle: "次方向 · 让大模型学会使用工具、完成任务",
      icon: "agent",
      accentHue: 262,
      stages: [
        {
          title: "Python 基础",
          status: "done",
          items: ["语法、异常与数据处理", "文件与 JSON 操作", "SQLite 持久化"],
        },
        {
          title: "LLM API 与工具调用",
          status: "done",
          items: [
            "Chat Completions 接口",
            "Function Calling 设计",
            "工具参数校验与错误处理",
          ],
        },
        {
          title: "Agent Loop 与状态管理",
          status: "done",
          items: [
            "多轮推理循环与终止条件",
            "会话状态持久化",
            "实战：StudyAgent",
          ],
        },
        {
          title: "RAG 检索增强",
          status: "doing",
          items: [
            "关键词与向量检索",
            "文本分块与引用溯源",
            "Embedding 与向量数据库",
          ],
        },
        {
          title: "MCP 与多 Agent 协作",
          status: "todo",
          items: [
            "MCP 协议与工具生态",
            "规划 / 执行 / 反思模式",
            "多 Agent 分工协作",
          ],
        },
        {
          title: "端侧 AI × Android",
          status: "todo",
          items: [
            "在 App 中接入 Agent 能力",
            "端侧小模型推理",
            "让两个方向融合落地",
          ],
        },
      ],
    },
  ] as RoadmapTrack[],

  techStack: [
    "Kotlin",
    "Java",
    "Jetpack Compose",
    "Android SDK",
    "Coroutines & Flow",
    "Retrofit & OkHttp",
    "MVVM & Jetpack",
    "Git & Gradle",
  ],

  timeline: [
    {
      date: "2026.11",
      title: "个人数字花园正式启航",
      detail:
        "搭建通透毛玻璃风格的个人博客，配齐 Markdown 解析、GitHub Actions 自动部署与全站主题色相系统。",
    },
    {
      date: "2026.12",
      title: "沉淀 Kotlin 与 Android 核心学习笔记",
      detail:
        "上线四大文章版块、Giscus 评论、Mermaid 架构图渲染，并完成 6 篇 Kotlin 系统学习系列笔记与 Room 数据库笔记。",
    },
    {
      date: "持续更新",
      title: "深耕 Android 客户端与 AI Agent 实践",
      detail:
        "持续把学习笔记、踩坑实录和项目实战复盘打磨成高质量技术文章，保持好奇心与长期主义。",
    },
  ],
};
