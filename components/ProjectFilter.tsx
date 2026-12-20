"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Project } from "@/lib/content";

export const fields = [
  { name: "All", lanes: [] },
  { name: "AI / ML", lanes: ["ai-ml"] },
  { name: "Backend", lanes: ["backend"] },
  { name: "Systems", lanes: ["low-level", "devops"] },
  { name: "Security", lanes: ["security"] },
];

type Field = (typeof fields)[number];
const FilterContext = createContext<{
  field: Field;
  setField: (next: Field) => void;
  studyFromIndex: boolean;
  setStudyFromIndex: (fromIndex: boolean) => void;
} | null>(null);

export function matchesField(project: Project, field: Field) {
  return !field.lanes.length || field.lanes.some(lane => project.lanes.includes(lane));
}

// The shared layout stays mounted while a reader opens a project and comes back.
export function ProjectFilter({ children }: { children: ReactNode }) {
  const [field, setField] = useState(fields[0]);
  const [studyFromIndex, setStudyFromIndex] = useState(false);
  return (
    <FilterContext value={{ field, setField, studyFromIndex, setStudyFromIndex }}>
      {children}
    </FilterContext>
  );
}

export function useProjectFilter() {
  const selection = useContext(FilterContext);
  if (!selection) throw new Error("Project index requires the ProjectFilter layout");
  return selection;
}
