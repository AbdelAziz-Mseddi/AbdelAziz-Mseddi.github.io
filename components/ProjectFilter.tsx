"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export const fields = [
  { name: "All", lanes: [] },
  { name: "AI / ML", lanes: ["ai-ml"] },
  { name: "Backend", lanes: ["backend"] },
  { name: "Systems", lanes: ["low-level", "devops"] },
  { name: "Security", lanes: ["security"] },
];

type Field = (typeof fields)[number];
const FilterContext = createContext<[Field, (next: Field) => void] | null>(null);

// The shared layout stays mounted while a reader opens a project and comes back.
export function ProjectFilter({ children }: { children: ReactNode }) {
  const selection = useState<Field>(fields[0]);
  return <FilterContext value={selection}>{children}</FilterContext>;
}

export function useProjectFilter() {
  const selection = useContext(FilterContext);
  if (!selection) throw new Error("Project index requires the ProjectFilter layout");
  return selection;
}
