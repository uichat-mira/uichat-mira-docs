export const blogCategories = [
  { label: "Mira 雷达", directory: "radar" },
  { label: "工程现场", directory: "engineering" },
  { label: "造物实验室", directory: "makers-lab" },
  { label: "产品手记", directory: "product-journal" },
  { label: "开发日志", directory: "dev-log" },
] as const;

export type BlogCategory = (typeof blogCategories)[number];

const categoryByLabel = new Map<string, BlogCategory>(
  blogCategories.map((category) => [category.label, category]),
);
const categoryRank = new Map<string, number>(
  blogCategories.map((category, index) => [category.label, index]),
);

export function getBlogCategory(label: string): BlogCategory | undefined {
  return categoryByLabel.get(label);
}

export function orderBlogCategories(groups: Iterable<string>): string[] {
  return [...new Set(groups)]
    .filter(Boolean)
    .sort((left, right) => {
      const leftRank = categoryRank.get(left) ?? Number.MAX_SAFE_INTEGER;
      const rightRank = categoryRank.get(right) ?? Number.MAX_SAFE_INTEGER;
      return leftRank - rightRank || left.localeCompare(right, "zh-CN");
    });
}
