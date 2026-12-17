import MobileLandingPage from "../pages/MobileLandingPage";
import AboutLandingPage from "../pages/AboutLandingPage";
import { mobileLandingMeta } from "../content/mobile-landing";
import { CreatePage } from "./Create";
import { Mira } from "./Mira";
import { EngineeringPage } from "./Engineering";
import { EcosystemPage } from "./Ecosystem";

// Both the Folio static build and React Router consume the same view and metadata.
export const portalPages = [
  {
    path: "/mira", title: "Mira · 一个 Mira，多种形态", Page: Mira,
    description: "从聊天出发，最终回到『接住你』。下载 Mira Desktop 和 Mira Mobile，了解未来的 Oh My Mira!。",
  },
  {
    path: "/ecosystem", title: "开放生态", Page: EcosystemPage,
    description: "发现 UIChat Mira 开发的独立项目。穿云、Folio、狐邮、观澜、拾言与 Mira ID 的使用场景、当前状态和访问入口。",
  },
  {
    path: "/engineering", title: "工程体系", Page: EngineeringPage,
    description: "跟着 Mira Mobile 的一次真实交付认识牛马、审查员、中央厂务室、号脉、烤派，以及 UIChat Mira 的工程规范。",
  },
  {
    path: "/create", title: "创造", Page: CreatePage,
    description: "从实验室与技术原型到研究、开源技能和工程笔记。探索 UIChat Mira 成员的独立作品。",
  },
  {
    path: "/about", title: "关于我们", Page: AboutLandingPage,
    description: "UIChat Mira 的理念、人类维护者与 AI 协作者、实际贡献和公平劳动声明。",
  },
  { ...mobileLandingMeta, Page: MobileLandingPage },
];
