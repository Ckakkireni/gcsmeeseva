const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function IconMenu() {
  return (
    <svg {...iconProps}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function IconOverview() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function IconChevron({ open }) {
  return (
    <svg
      {...iconProps}
      width={14}
      height={14}
      className={`nav-chevron-svg${open ? " open" : ""}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function paths(d) {
  return (
    <svg {...iconProps}>
      <path d={d} />
    </svg>
  );
}

const GROUP_ICONS = {
  "pan-services": (
    <svg {...iconProps}>
      <path d="M4 7h16M4 12h10M4 17h14" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </svg>
  ),
  "tax-registration": paths("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6"),
  "pan-find": (
    <svg {...iconProps}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3-3" />
    </svg>
  ),
  "document-services": paths("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8M8 17h6"),
  recharge: (
    <svg {...iconProps}>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M11 18h2" />
    </svg>
  ),
  verification: paths("M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7z"),
  utilities: (
    <svg {...iconProps}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4z" />
    </svg>
  ),
};

export function GroupIcon({ groupId }) {
  return GROUP_ICONS[groupId] ?? GROUP_ICONS["document-services"];
}