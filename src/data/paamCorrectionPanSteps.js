export const CORRECTION_FIELD_OPTIONS = [
  { id: "name", label: "Name" },
  { id: "father", label: "Father's name" },
  { id: "dob", label: "Date of birth" },
  { id: "gender", label: "Gender" },
  { id: "address", label: "Address" },
  { id: "mobile", label: "Mobile / Email" },
  { id: "photo", label: "Photo" },
  { id: "signature", label: "Signature" },
];

export const PAAM_CORRECTION_PAN_STEPS = [
  {
    id: "personal",
    title: "Personal Details",
    sections: [
      {
        title: "Existing PAN & corrections",
        hint: "Select every detail that needs to be updated on your PAN card.",
        fields: ["agentMobile", "existingPan"],
        custom: "correction-toggles",
      },
      {
        title: "Applicant details",
        fields: [
          "nameOnCard",
          "firstName",
          "middleName",
          "lastName",
          "dob",
          "gender",
          "aadhaar",
          "nameOnAadhaar",
        ],
      },
    ],
  },
  {
    id: "contact",
    title: "Contact & Address",
    sections: [
      { title: "Contact details", fields: ["email", "mobile"] },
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