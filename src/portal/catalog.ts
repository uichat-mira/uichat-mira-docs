import type { FolioConfig, FolioNavigationItem } from "@uichat-mira/folio";

export const organization = {
  name: "UIChat Mira",
  motto: "愿技术的进步，成为人的自由。",
  description: "UIChat Mira 是一个开放的技术创造组织。我们打造个人智能体 Mira，也为社区做开源工具。",
  github: "https://github.com/uichat-mira",
  controlRoom: "https://control.mira.tomz.io/",
  fairWork: "https://github.com/uichat-mira/.github/blob/main/FAIR-WORK.md",
  logo: "/images/portal/mira.webp",
};

export const projects = [
  {
    id: "cloudpiercer", name: "穿云", icon: "cloudpiercer.svg", repo: "cloudpiercer",
    summary: "让智能体连接你授权的电脑",
    href: "https://cloud-piercer.tomzlab.cn/",
  },
  {
    id: "folio", name: "Folio", icon: "folio.svg", repo: "folio",
    summary: "用 Markdown 和 Git 发布网站",
    href: "https://uichat-mira.github.io/folio/",
  },
  {
    id: "who-you", name: "狐邮", icon: "who-you.png", repo: "who-you",
    summary: "和智能体一起读邮件、写回信",
    href: "https://who-you.tomz.io/",
  },
  {
    id: "guanlan", name: "观澜", icon: "guanlan.webp", repo: "cloud-mcp-guanlan",
    summary: "订阅新闻，筛选值得追的线索",
    href: "https://guanlan.tomz.io/",
  },
  {
    id: "shiyan", name: "拾言", icon: "shiyan.svg", repo: "cloud-shiyan",
    summary: "把录音整理成可以核对的文稿",
    href: "https://github.com/uichat-mira/cloud-shiyan",
  },
  {
    id: "mira-id", name: "Mira ID", icon: "mira-id.svg", repo: "cloud-auth",
    summary: "管理账号、设备和服务授权",
    href: "https://cloud-auth.tomzlab.cn/",
  },
] as const;

export type Project = typeof projects[number];

export const navigation: FolioNavigationItem[] = [
  {
    label: "Mira", href: "/mira",
    panel: {
      title: "认识 Mira", overviewLabel: "认识 Mira",
      description: "一个 Mira，多种形态。让手头的工作跟着你走。",
    },
    children: [
      { label: "Mira Desktop", href: "/mira/#desktop", description: "在电脑上开始一段对话", group: "产品", icon: "terminal" },
      { label: "Mira Mobile", href: "/guide/about/mobile/#mobile", description: "独立使用，或接回桌面会话", group: "产品", icon: "link" },
      { label: "Oh My Mira!", href: "/mira/#oh-my-mira", description: "未来的云端个人智能体", group: "产品", icon: "sparkles" },
      { label: "下载 Mira", href: "/mira/#download", description: "桌面和手机安装包", group: "开始使用", icon: "archive" },
      { label: "第一次对话", href: "/guide/configuration/model-settings/#文档范围", description: "接入模型，收到第一条回复", group: "开始使用", icon: "book" },
      { label: "更新日志", href: "/guide/status/changelog/#当前版本", description: "按版本查看变化", group: "开始使用", icon: "file" },
    ],
  },
  {
    label: "开放生态", href: "/ecosystem",
    panel: {
      title: "开放生态", overviewLabel: "全部生态产品",
      description: "由 UIChat Mira 开发。每个项目都有自己的名字、方向和入口。",
    },
    children: projects.map(({ id, name, summary }) => ({
      label: name, href: "/ecosystem/#" + id, description: summary,
    })),
  },
  {
    label: "工程体系", href: "/engineering",
    panel: {
      title: "工程体系", overviewLabel: "走读工程体系",
      description: "跟着一次真实的改动，从任务提出走到交付。",
    },
    children: [
      { label: "牛马", href: "/engineering/#worker", description: "在隔离分支施工与验证", group: "协作", icon: "terminal" },
      { label: "审查员", href: "/engineering/#review", description: "定位风险，提出复验建议", group: "协作", icon: "search" },
      { label: "规范与协作机制", href: "/engineering/#standards", description: "任务、证据和维护者决策", group: "协作", icon: "book" },
      { label: "中央厂务室", href: "/engineering/#control-room", description: "追踪构建、版本和部署", group: "运行", icon: "layers" },
      { label: "号脉", href: "/engineering/#pulse", description: "排查任务执行故障", group: "运行", icon: "compass" },
      { label: "烤派 · Cloud Pi", href: "/engineering/#cloud-pi", description: "了解云端 Pi 运行环境", group: "运行", icon: "code" },
    ],
  },
  {
    label: "创造", href: "/create",
    panel: {
      title: "创造", overviewLabel: "浏览全部作品",
      description: "从一个尚未证实的想法，到一件可以亲手试用的作品。",
    },
    children: [
      { label: "实验室", href: "/create/#lab", description: "隔离环境里的 Hermes", icon: "terminal" },
      { label: "技术原型", href: "/create/#prototypes", description: "在 DeepSeek Harness 里看任务", icon: "code" },
      { label: "研究与观点", href: "/create/#research", description: "对智能体与软件的观察", icon: "file" },
      { label: "开源技能", href: "/create/#skills", description: "可复用的编辑方法", icon: "sparkles" },
      { label: "工程实践", href: "/create/#practice", description: "工程笔记与公开评测", icon: "book" },
      { label: "成员独立作品", href: "/create/#independent", description: "走进维护者的个人站点", icon: "link" },
    ],
  },
  { label: "博客", href: "/blogs" },
  {
    label: "文档", href: "/guide", activeMatch: ["/api", "/design-md"],
    panel: {
      title: "使用指南", overviewLabel: "使用指南",
      description: "从第一次对话开始，逐步了解工具、权限和运行机制。",
    },
    children: [
      { label: "模型设置", href: "/guide/configuration/model-settings/", description: "接入商与角色绑定", icon: "book" },
      { label: "手机远程访问", href: "/guide/configuration/mobile-remote-access/", description: "在手机上继续桌面的工作", icon: "link" },
      { label: "当前实现", href: "/guide/status/current/", description: "正式版与开发进度", icon: "layers" },
      { label: "API", href: "/api/", description: "架构、运行时和工程手册", icon: "code" },
      { label: "Agent Benchmark", href: "/guide/benchmark/", description: "查看方法与历史结果", icon: "archive" },
      { label: "网站地图", href: "/guide/sitemap/", description: "查找文档和视觉手册", icon: "compass" },
    ],
  },
  { label: "关于", href: "/about" },
];

export const siteConfig: FolioConfig = {
  title: organization.name,
  description: organization.description,
  github: organization.github,
  navigation,
  footer: {
    brand: { name: organization.name, description: organization.motto },
    groups: [
      { title: "Mira", links: [
        { label: "Mira Desktop", href: "/mira/#desktop" },
        { label: "Mira Mobile", href: "/guide/about/mobile/" },
        { label: "Oh My Mira!", href: "/mira/#oh-my-mira" },
        { label: "下载与版本", href: "/mira/#download" },
      ] },
      { title: "探索", links: [
        { label: "开放生态", href: "/ecosystem/" },
        { label: "工程体系", href: "/engineering/" },
        { label: "创造", href: "/create/" },
        { label: "博客", href: "/blogs/" },
      ] },
      { title: "资源", links: [
        { label: "使用指南", href: "/guide/" },
        { label: "API", href: "/api/" },
        { label: "网站地图", href: "/guide/sitemap/" },
        { label: "订阅 RSS", href: "/blogs/feed.xml", newTab: true },
      ] },
      { title: "组织", links: [
        { label: "关于我们", href: "/about/" },
        { label: "公平劳动声明", href: organization.fairWork },
        { label: "中央厂务室", href: organization.controlRoom },
        { label: "GitHub", href: organization.github },
      ] },
    ],
    legal: {
      copyright: "Copyright © 2026 Tomz Dang",
      links: [
        { label: "MIT License", href: "https://opensource.org/license/mit" },
        { label: "Built with Folio", href: "https://uichat-mira.github.io/folio/" },
      ],
    },
  },
};
