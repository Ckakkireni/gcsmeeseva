import { Link } from "react-router-dom";
import { COMPANY } from "../data/company";
import { ASSETS } from "../data/assets";

export default function Logo({ linked = true, theme = "light", compact = false }) {
  const mark = (
    <span
      className={`brand-lockup${theme === "dark" ? " brand-lockup--dark" : ""}${compact ? " brand-lockup--compact" : ""}`}
      title={COMPANY.name}
    >
      <img className="brand-logo" src={ASSETS.logo} width={52} height={52} alt={`${COMPANY.shortName} logo`} />
      <span className="brand-text">
        <strong>{COMPANY.name}</strong>
        <small>{COMPANY.tagline}</small>
      </span>
    </span>
  );
  return linked ? (
    <Link to="/" className="brand-link">
      {mark}
    </Link>
  ) : (
    mark
  );
}