import type { Project } from "./model";

export type ProjectField = Exclude<keyof Project, "confidential">;

/** One source for the candidate form, the employer comparison and the submitted record. */
export const projectQuestions: {
  field: ProjectField;
  label: string;
  hint: string;
  confidentialHint: string;
}[] = [
  {
    field: "part",
    label: "Moja część pracy",
    hint: "Opisz projekt jednym zdaniem i wskaż, co zrobiłeś/-aś sam/-a, a co zespół.",
    confidentialHint:
      "Opisz projekt jednym zdaniem i wskaż, co zrobiłeś/-aś sam/-a, a co zespół. Pomiń nazwę klienta lub dane wrażliwe.",
  },
  {
    field: "worked",
    label: "Skąd wiem, że działało",
    hint: "Co świadczyło o sukcesie projektu?",
    confidentialHint: "Co świadczyło o sukcesie projektu? Nie dodawaj wartości bezwzględnych.",
  },
  {
    field: "improved",
    label: "Co poprawiłem/-am po drodze",
    hint: "Opisz przykład iteracji. Co nie działało na początku, a zadziałało po wprowadzonej zmianie?",
    confidentialHint:
      "Opisz przykład iteracji. Co nie działało na początku, a zadziałało po wprowadzonej zmianie? Opisz rodzaj problemu, bez danych klienta.",
  },
];
export const emptyProject: Project = { part: "", worked: "", improved: "", confidential: false };
export function projectStarted(project: Project) {
  return project.confidential || projectQuestions.some(({ field }) => project[field].trim());
}
