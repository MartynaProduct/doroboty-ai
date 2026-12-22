import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormSelect } from "@/components/ui/form-select";
import { track } from "@/lib/analytics";
import { MatchScore } from "./match-score";
import { currentPerson, nextStages, stageLabels, type Application } from "./model";
import { ProjectEvidence } from "./project-evidence";
import { projectQuestions } from "./project-questions";
import { Empty, PageTitle } from "./shell";
import { usePrototype } from "./store";

export function CandidateViews() {
  return (
    <nav className="record-tabs candidate-views" aria-label="Widok kandydatów">
      <NavLink end to="/app/kandydaci" className="record-tab">
        Lista kandydatów
      </NavLink>
      <NavLink to="/app/kandydaci/porownaj" className="record-tab">
        Porównaj projekty
      </NavLink>
    </nav>
  );
}

export function ProjectComparison() {
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const [params, setParams] = useSearchParams();
  const [specificOnly, setSpecificOnly] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const table = useRef<HTMLTableElement>(null);
  const focusAfter = useRef<string | null>(null);
  const own = state.applications.filter((x) => x.companyId === person.companyId);
  const jobs = state.jobs.filter((job) => own.some((x) => x.jobId === job.id));
  const job =
    jobs.find((x) => x.id === params.get("oferta")) ??
    jobs.find((x) => own.some((a) => a.jobId === x.id && a.project !== undefined)) ??
    jobs[0];
  // Order of arrival on purpose: this view must not rank candidates.
  const applications = own
    .filter((x) => x.jobId === job?.id)
    .sort((a, b) => a.events[0].at.localeCompare(b.events[0].at));
  const visible = applications.filter((x) => !specificOnly || x.projectEvidence === "specific");

  const viewedJob = useRef<string | null>(null);
  const jobId = job?.id;
  const total = applications.length;
  const withProject = applications.filter((x) => x.project).length;
  useEffect(() => {
    if (!jobId || viewedJob.current === jobId) return;
    viewedJob.current = jobId;
    track("comparison_viewed", { applications: total, with_project: withProject });
  }, [jobId, total, withProject]);

  useLayoutEffect(() => {
    if (!focusAfter.current) return;
    table.current?.querySelector<HTMLElement>(`[data-status="${focusAfter.current}"]`)?.focus();
    focusAfter.current = null;
  }, [state.applications]);

  function decide(application: Application, invite: boolean) {
    const done = invite
      ? run({ type: "invite", applicationId: application.id })
      : run({ type: "stage", applicationId: application.id, stage: "rejected", note: "" });
    if (!done) return;
    track("candidate_stage_changed", {
      stage: invite ? "interview_invited" : "rejected",
      source: "comparison",
      has_project: !!application.project,
    });
    focusAfter.current = application.id;
    setAnnouncement(
      `${application.candidateName}: ${stageLabels[invite ? "interview_invited" : "rejected"]}.`,
    );
  }

  return (
    <>
      <PageTitle>Kandydaci</PageTitle>
      <CandidateViews />
      {!job ? (
        <Empty>Nie masz jeszcze aplikacji do porównania.</Empty>
      ) : (
        <>
          <div className="comparison-context">
            {jobs.length > 1 ? (
              <FormSelect
                ariaLabel="Oferta"
                value={job.id}
                options={jobs.map(({ id, title }) => ({ value: id, label: title }))}
                onValueChange={(oferta) => setParams({ oferta }, { replace: true })}
              />
            ) : (
              <h2>{job.title}</h2>
            )}
            <p className="record-caption">Liczba aplikacji: {applications.length}</p>
          </div>
          <div className="comparison-bar">
            <label className="comparison-filter">
              <Checkbox
                checked={specificOnly}
                onCheckedChange={(checked) => {
                  setSpecificOnly(checked);
                  track("comparison_filter_changed", { specific_only: checked });
                }}
                aria-label="Pokaż tylko odpowiedzi z konkretem"
              />
              <span>Pokaż tylko odpowiedzi z konkretem</span>
            </label>
            <p className="record-caption">
              Etykiety ustawia zespół DoRoboty.ai. Kolejność według daty aplikacji.
            </p>
          </div>
          {visible.length ? (
            <div
              className="comparison-scroll"
              role="region"
              aria-label="Porównanie projektów kandydatów"
              tabIndex={0}
            >
              <table className="comparison-table" ref={table}>
                <thead>
                  <tr>
                    <td />
                    {visible.map((x) => (
                      <th key={x.id} scope="col">
                        <Link to={`/app/kandydaci/${x.id}`}>{x.candidateName}</Link>
                        <MatchScore score={x.score} quiet />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {projectQuestions.map(({ field, label }) => (
                    <tr key={field}>
                      <th scope="row">{label.replace("/-", "/\u2060-\u2060")}</th>
                      {visible.map((x) => (
                        <td key={x.id}>
                          {field === "worked" && <ProjectEvidence application={x} />}
                          {x.project ? (
                            <p>{x.project[field]}</p>
                          ) : (
                            field !== "worked" && (
                              <p className="comparison-empty">Brak odpowiedzi</p>
                            )
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Decyzja</th>
                    {visible.map((x) => (
                      <td key={x.id}>
                        {["submitted", "reviewed"].includes(x.stage) ? (
                          <div className="comparison-actions">
                            <Button
                              size="sm"
                              aria-label={`Zaproś na rozmowę: ${x.candidateName}`}
                              onClick={() => decide(x, true)}
                            >
                              Zaproś na rozmowę
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              aria-label={`Odrzuć: ${x.candidateName}`}
                              onClick={() => decide(x, false)}
                            >
                              Odrzuć
                            </Button>
                          </div>
                        ) : (
                          <>
                            <span className="record-stage" tabIndex={-1} data-status={x.id}>
                              {stageLabels[x.stage]}
                            </span>
                            {nextStages[x.stage].length > 0 && (
                              <p className="record-caption comparison-next">
                                Dalsze kroki w szczegółach aplikacji.
                              </p>
                            )}
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>Żadna odpowiedź nie ma jeszcze etykiety „podano liczbę lub skalę”.</Empty>
          )}
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </>
      )}
    </>
  );
}
