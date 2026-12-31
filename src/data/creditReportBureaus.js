/** Bureau cards and service charges. */
export const CREDIT_BUREAUS = [
  {
    id: "equifax",
    name: "Equifax",
    description: "PDF and score by name, PAN/Aadhaar, mobile and gender.",
    amount: 149,
  },
  {
    id: "experian",
    name: "Experian",
    description: "PDF and score by name, PAN and mobile.",
    amount: 149,
  },
  {
    id: "crif",
    name: "CRIF High Mark",
    description: "PDF and score by name, mobile and PAN/Aadhaar.",
    amount: 179,
  },
  {
    id: "cibil",
    name: "CIBIL TransUnion",
    description: "PDF and score by name, PAN, mobile and gender.",
    amount: 299,
  },
];

export function bureauById(id) {
  return CREDIT_BUREAUS.find((b) => b.id === id) ?? CREDIT_BUREAUS[0];
}

export function formatInr(amount) {
  return `Rs. ${Number(amount).toFixed(2)}`;
}