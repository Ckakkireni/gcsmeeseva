/** Info pages with custom copy and quick links (not “limited list” placeholders). */
export const MEMBER_INFO_OVERRIDES = {
  "pan-card-assist": {
    badge: "PAN Services",
    subtitle: "New PAN, correction, duplicate or lost card — we assist via UTI, NSDL e-KYC and PAAM flows.",
    limited: false,
    heading: "PAN card assistance",
    lead:
      "Choose the application type below or contact us on WhatsApp with applicant name and Aadhaar. We support new PAN, correction and reprint / lost cases.",
    links: [
      { to: "/dashboard/m/paam-new-pan", label: "New PAN (NSDL PAAM)" },
      { to: "/dashboard/m/paam-correction-pan", label: "PAN correction (PAAM)" },
      { to: "/dashboard/m/nsdl-ekyc-pan", label: "NSDL e-KYC PAN (Rs. 299)" },
      {
        href: "https://tin.tin.proteantech.in/tan2/servlet/PanStatusTrack",
        label: "Track PAN status",
        external: true,
      },
    ],
  },
};

export function getMemberInfoOverride(slug) {
  return MEMBER_INFO_OVERRIDES[slug] ?? null;
}