import { Link } from "react-router-dom";
import { isExternalMenuItem } from "../../data/memberMenu";

/**
 * Sidebar tiles and nav: internal routes vs official external tools in a new tab.
 */
export default function DashboardServiceLink({ item, className, onNavigate, children }) {
  if (isExternalMenuItem(item)) {
    return (
      <a
        href={item.href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={`/dashboard/m/${item.slug}`} className={className} onClick={onNavigate}>
      {children}
    </Link>
  );
}