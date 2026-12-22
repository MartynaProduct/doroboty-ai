import { Check } from "lucide-react";
import type { Application } from "./model";

/** Displays the label the team set by hand; it never judges the answer itself. */
export function ProjectEvidence({
  application,
}: {
  application: Pick<Application, "project" | "projectEvidence">;
}) {
  if (application.project === undefined)
    return <span className="project-tag">aplikacja sprzed tej sekcji</span>;
  if (application.project === null)
    return <span className="project-tag">kandydat pominął sekcję</span>;
  if (application.projectEvidence === "specific")
    return (
      <span className="project-tag" data-evidence="specific">
        <Check aria-hidden="true" />
        podano liczbę lub skalę
      </span>
    );
  if (application.projectEvidence === "vague")
    return (
      <span className="project-tag" data-evidence="vague">
        bez konkretu
      </span>
    );
  return <span className="project-tag">czeka na etykietę</span>;
}
