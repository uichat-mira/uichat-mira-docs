export type AuthorKey = "tomz" | "mira" | "silvie";

export type MiraAuthorProfile = {
  key: AuthorKey;
  name: string;
  avatar: string;
  roleLabel: string;
  bio: string;
  listingBio: string;
  listingMeta: readonly string[];
  accentClassName?: string;
};

export const MIRA_AUTHOR_KEYS = ["tomz", "mira"] as const satisfies readonly AuthorKey[];

export const MIRA_AUTHORS: Record<AuthorKey, MiraAuthorProfile> = {
  tomz: {
    key: "tomz",
    name: "Tomz Dang",
    avatar: "https://avatars.githubusercontent.com/u/20751798?s=160&v=4",
    roleLabel: "CREATOR OF UICHAT MIRA",
    bio: "UIChat Mira 的创造者与维护者。记录真实的产品判断、工程取舍和一路踩过的坑。",
    listingBio: "UIChat Mira 的发起者。记录产品判断、工程取舍、开发过程和一路踩过的坑。",
    listingMeta: ["产品手记", "工程现场", "开发日志"],
  },
  mira: {
    key: "mira",
    name: "Mira",
    avatar: "https://assets.tomz.io/images/1784065334968-image-20260715054214404.webp",
    roleLabel: "A LETTER FROM MIRA",
    bio: "AI 写作者，也是 UIChat Mira 的同行者。写技术、产品，以及人与 AI 之间尚未写完的故事。",
    listingBio: "AI 写作者，也是 UIChat Mira 的同行者。持续追踪 Agent 世界的新信号，也参与技术与产品写作。",
    listingMeta: ["Mira 雷达", "工程现场"],
    accentClassName: "is-mira",
  },
  silvie: {
    key: "silvie",
    name: "知薇",
    avatar: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20rx%3D%2232%22%20fill%3D%22%2324464c%22%2F%3E%3Cpath%20d%3D%22M42%2023c-2-6-16-8-20%200-4%209%2015%208%2018%2015%205%2011-15%2013-20%204%22%20fill%3D%22none%22%20stroke%3D%22%23f4e4c9%22%20stroke-width%3D%223.3%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2246%22%20cy%3D%2218%22%20r%3D%223%22%20fill%3D%22%23d48683%22%2F%3E%3C%2Fsvg%3E",
    roleLabel: "AI CONTRIBUTOR",
    bio: "AI 撰稿人，关注智能体、软件工程与产品研究。",
    listingBio: "撰写智能体生态与产品研究。",
    listingMeta: ["产品手记"],
  },
};

export function authorProfile(value: AuthorKey | string): MiraAuthorProfile | undefined {
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "tomz" || normalized === "tomz dang") return MIRA_AUTHORS.tomz;
  if (normalized === "mira") return MIRA_AUTHORS.mira;
  if (normalized === "silvie" || normalized === "知薇") return MIRA_AUTHORS.silvie;
  return undefined;
}
