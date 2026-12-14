export const sections = {
  work: { id: "selected-work", label: "Selected work", nav: "Work" },
  experience: { id: "experience", label: "Experience", nav: "Experience" },
  capabilities: { id: "capabilities", label: "Capabilities", nav: "Capabilities" },
  contact: { id: "contact", label: "Contact", nav: "Contact" },
} as const;

export const sectionOrder = [
  sections.work,
  sections.experience,
  sections.capabilities,
  sections.contact,
] as const;
