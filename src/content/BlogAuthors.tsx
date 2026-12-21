import { MIRA_AUTHORS, MIRA_AUTHOR_KEYS, resolveAuthorAvatar, type AuthorKey } from "./authors";
import type { Doc } from "./site-documents";

export function AuthorAvatar({ author, base }: { author: AuthorKey; base: string }) {
  const profile = MIRA_AUTHORS[author];
  return (
    <img
      alt=""
      src={resolveAuthorAvatar(profile.avatar, base)}
      loading="lazy"
      onError={({ currentTarget }) => {
        if (author === "silvie" || currentTarget.dataset.fallback) {
          currentTarget.hidden = true;
          return;
        }
        currentTarget.dataset.fallback = "true";
        currentTarget.src = resolveAuthorAvatar(author + "-avatar.png", base);
      }}
    />
  );
}

export function ArticleByline({ doc, base }: { doc: Doc; base: string }) {
  return (
    <div className="folio-doc-meta mira-article-byline" role="group" aria-label="文章信息">
      {doc.authors.map((key) => {
        const author = MIRA_AUTHORS[key];
        return (
          <span className="folio-doc-meta__author" key={key}>
            <span className="folio-doc-meta__avatar" aria-hidden="true">
              {author.name.slice(0, 1)}
              <AuthorAvatar author={key} base={base} />
            </span>
            <span className="folio-doc-meta__name">{author.name}</span>
          </span>
        );
      })}
      {[doc.date, doc.readTime, doc.group].map((detail) => detail && (
        <span className="folio-doc-meta__detail" key={detail}>
          <span className="folio-doc-meta__separator" aria-hidden="true">/</span>
          <span>{detail}</span>
        </span>
      ))}
    </div>
  );
}

export function SiteAuthors({ base }: { base: string }) {
  return (
    <section className="mira-site-authors" aria-labelledby="mira-site-authors-title">
      <div className="mira-site-authors__heading">
        <span>AUTHORS</span>
        <h2 id="mira-site-authors-title">本站作者</h2>
      </div>
      <div className="mira-site-authors__grid">
        {MIRA_AUTHOR_KEYS.map((key) => {
          const author = MIRA_AUTHORS[key];
          return (
            <article className="mira-site-author" key={key}>
              <span className="folio-doc-meta__avatar mira-site-author__avatar" aria-hidden="true">
                {author.name.slice(0, 1)}
                <AuthorAvatar author={key} base={base} />
              </span>
              <div>
                <div className="mira-site-author__role">{author.roleLabel}</div>
                <h3>{author.name}</h3>
                <p>{author.bio}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
