import { Link } from "react-router-dom";
import type { SiteArea } from "./site-documents";

export function AreaLinks({ area }: { area: SiteArea }) {
  return (
    <div className="area-directory-groups">
      {area.tree.roots.map((group) => (
        <section key={group.path} className="area-directory-group">
          <h2>{group.title}</h2>
          <ol>
            {group.children.map((item) => (
              <li key={item.path}>
                <Link to={item.path}>
                  {item.title}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
