import { Check } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import type { Project } from "./model";
import { projectQuestions } from "./project-questions";

export type ApplyStep = 1 | 2 | 3;
const steps = ["CV", "Mój projekt", "Wyślij"];

export function ApplySteps({
  current,
  disabled,
  onSelect,
}: {
  current: ApplyStep;
  disabled: boolean;
  onSelect: (step: ApplyStep) => void;
}) {
  return (
    <ol className="apply-steps" aria-label="Etapy aplikacji">
      {steps.map((label, index) => {
        const step = (index + 1) as ApplyStep;
        const done = step < current;
        const content = (
          <>
            <span className="apply-step-mark">{done ? <Check aria-hidden="true" /> : step}</span>
            {label}
          </>
        );
        return (
          <li
            key={label}
            aria-current={step === current ? "step" : undefined}
            data-done={done || undefined}
          >
            {done ? (
              <button
                type="button"
                disabled={disabled}
                aria-label={`Wróć do etapu ${label}`}
                onClick={() => onSelect(step)}
              >
                {content}
              </button>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function ProjectFields({
  project,
  attempted,
  disabled,
  onChange,
}: {
  project: Project;
  attempted: boolean;
  disabled: boolean;
  onChange: (project: Project) => void;
}) {
  return (
    <section className="application-form-section project-fields" aria-label="Opis projektu">
      <label className="application-consent">
        <Checkbox
          disabled={disabled}
          checked={project.confidential}
          onCheckedChange={(confidential) => onChange({ ...project, confidential })}
          aria-label="Nie mogę pokazać danych klienta"
        />
        <span>Nie mogę pokazać danych klienta</span>
      </label>
      {projectQuestions.map(({ field, label, hint, confidentialHint }) => {
        const invalid = attempted && !project[field].trim();
        return (
          <div key={field} className="field project-field">
            <label htmlFor={`project-${field}`}>{label}</label>
            <p id={`project-${field}-hint`} className="application-help">
              {project.confidential ? confidentialHint : hint}
            </p>
            <Textarea
              id={`project-${field}`}
              disabled={disabled}
              maxLength={12000}
              value={project[field]}
              aria-invalid={invalid || undefined}
              aria-describedby={`project-${field}-hint${invalid ? ` project-${field}-error` : ""}`}
              onChange={(event) => onChange({ ...project, [field]: event.target.value })}
            />
            {invalid && (
              <p id={`project-${field}-error`} className="error-message" role="alert">
                Uzupełnij to pole albo pomiń cały opis projektu.
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}

export function ProjectAnswers({ project }: { project: Project }) {
  return (
    <dl className="project-answers">
      {projectQuestions.map(({ field, label }) => (
        <div key={field}>
          <dt>{label}</dt>
          <dd>{project[field]}</dd>
        </div>
      ))}
    </dl>
  );
}
