export function parseResumeText(rawText) {
  const knownHeadings = [
    "Summary",
    "Professional Summary",
    "Experience",
    "Work Experience",
    "Education",
    "Skills",
    "Projects",
    "Certifications",
    "Awards",
  ];

  const text = rawText.replace(/\r/g, "");
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const sections = [];
  let current = null;

  for (const line of lines) {
    const isHeading = knownHeadings.some(
      (h) => line.toLowerCase() === h.toLowerCase()
    );

    if (isHeading) {
      if (current) sections.push(current);

      current = {
        id: crypto.randomUUID(),
        name: line,
        selected: true,
        blocks: [],
      };
    } else if (current) {
      current.blocks.push({
        id: crypto.randomUUID(),
        content: line,
        selected: true,
      });
    }
  }

  if (current) sections.push(current);

  // fallback if nothing parsed
  if (sections.length === 0) {
    return [
      {
        id: crypto.randomUUID(),
        name: "Full Text",
        selected: true,
        blocks: [
          {
            id: crypto.randomUUID(),
            content: rawText,
            selected: true,
          },
        ],
      },
    ];
  }

  return sections;
}
