import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useHref } from "react-router-dom";

type Source = readonly [label: string, href: string];

export function Links({ items }: { items: readonly Source[] }) {
  return (
    <div className="channel-links">
      {items.map(([label, href]) => href.startsWith("/")
        ? <Link key={href} to={href}>{label} <ArrowRight /></Link>
        : <a key={href} href={href}>{label} <ArrowUpRight /></a>)}
    </div>
  );
}

export function Topic({ id, title, subtitle, children, links }: {
  id: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  links: readonly Source[];
}) {
  return (
    <section className="channel-row" id={id}>
      <div><h2>{title}</h2><p>{subtitle}</p></div>
      <div>
        {children}
        <Links items={links} />
      </div>
    </section>
  );
}

export function ChannelArt({ name }: { name: "delivery" | "craft" }) {
  const path = useHref("/images/portal/" + name);
  return (
    <img
      className="portal-art"
      src={path + "-540.webp"}
      srcSet={path + "-540.webp 540w, " + path + "-1080.webp 1080w"}
      sizes="(max-width: 760px) 86vw, (max-width: 1320px) 40vw, 540px"
      width="1080" height="720"
      alt={name === "delivery" ? "纸飞机从折叠图纸上飞起，旁边是系好绳结的包裹。" : "摊开的手稿上有树叶素描和拼贴的落日，旁边放着钢笔与印章。"}
    />
  );
}
