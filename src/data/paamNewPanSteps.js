/** Step layout for Apply New PAN (PAAM), aligned with NSDL PAAM wizard flow. */
export const PAAM_NEW_PAN_STEPS = [
  {
    id: "personal",
    title: "Personal Details",
    sections: [
      {
        title: "Personal information",
        hint: "Category: Individual · Application date is filled automatically on preview.",
        fields: [
          "nameOnCard",
          "firstName",
          "middleName",
          "surname",
          "dob",
          "gender",
          "aadhaar",
          "nameOnAadhaar",
        ],
      },
      {
        title: "Parent information",
        hint: "Father name is printed on the PAN card unless you choose mother.",
        fields: [
          "parentSingle",
          "parentOnCard",
          "fatherFirst",
          "fatherMiddle",
          "fatherLast",
          "motherFirst",
          "motherMiddle",
          "motherLast",
        ],
      },
    ],
  },
  {
    id: "contact",
    title: "Contact & Address",
    sections: [
      {
        title: "Contact details",
        fields: ["email", "mobile"],
      },
      {
        title: "Applicant address",
        fields: [
          "addressLine1",
          "addressLine2",
          "addressLine3",
          "addressLine4",
          "city",
          "state",
          "country",
          "pincode",
        ],
      },
      {
        title: "Proof documents (description)",
        fields: ["proofIdentity", "proofAddress", "proofDob", "remarks"],
      },
    ],
  },
  {
    id: "documents",
    title: "Documents & Proof",
    uploadLayout: true,
  },
  {
    id: "review",
    title: "Review & Submit",
    review: true,
  },
];