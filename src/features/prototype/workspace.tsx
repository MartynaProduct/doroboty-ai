import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { CheckCircle2, FileText } from "lucide-react";
import { ConfettiBurst, type ConfettiOrigin } from "@/components/confetti-burst";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { JobCard } from "@/features/jobs/job-card";
import { ApplicationOfferPreview } from "@/features/jobs/application-offer-preview";
import { track } from "@/lib/analytics";
import { usePrototype } from "./store";
import { CandidateViews } from "./project-comparison";
import { emptyProject, projectQuestions, projectStarted } from "./project-questions";
import { ApplySteps, ProjectAnswers, ProjectFields, type ApplyStep } from "./project-step";
import { currentPerson, publishedJobs, stageLabels, MIN_APPLICATION_ANSWER_LENGTH } from "./model";
import { PageTitle, Empty, NotFound, Notice } from "./shell";
import { CvAttachment } from "./cv-attachment";
import { MatchScore } from "./match-score";
import { RecruitingApplication } from "./recruiting-application";
import { CandidateApplication } from "./candidate-application";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function PersonPicker() {
  const { state, run } = usePrototype();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const audience = params.get("audience");
  const people = state.people.filter(
    (person) =>
      !person.scenarioOnly &&
      ((audience !== "candidate" && audience !== "employer") || person.role === audience),
  );
  const safeNext = next && /^\/(?!\/)/.test(next) && !next.startsWith("/auth") ? next : null;
  return (
    <section className="prototype-section max-w-4xl">
      <h1>Wybierz osobę</h1>
      <p className="mt-4 mb-8 text-muted-foreground">
        Wybierz profil, z którego chcesz korzystać w prototypie. Hasło nie jest potrzebne.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        {people.map((person) => (
          <article key={person.id} className="prototype-panel">
            <h2 className="text-xl">{person.name}</h2>
            <p className="my-4 text-muted-foreground">{person.headline}</p>
            <Button
              variant="outline"
              onClick={() => {
                if (run({ type: "select_person", id: person.id }))
                  track("person_selected", { role: person.role });
                navigate(
                  person.role === "candidate"
                    ? (safeNext ?? "/app")
                    : person.role === "employer"
                      ? "/app/oferty"
                      : "/app/case",
                );
              }}
            >
              Wejdź jako {person.name}
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
export function RequireRole({
  role,
  children,
}: {
  role?: "candidate" | "employer" | "operator";
  children: ReactNode;
}) {
  const { state } = usePrototype();
  const person = currentPerson(state);
  if (!person) return <PersonPicker />;
  if (role && person.role !== role)
    return (
      <Empty>
        <p className="mb-4">
          Ten widok jest dostępny dla{" "}
          {role === "candidate" ? "kandydata" : role === "employer" ? "pracodawcy" : "prowadzącego"}
          .
        </p>
        <Link className={buttonVariants({ variant: "outline" })} to="/auth/sign-in">
          Zmień osobę
        </Link>
      </Empty>
    );
  return children;
}
export function WorkspaceHome() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  if (person.role === "operator") return <Navigate to="/app/case" replace />;
  const candidate = person.role === "candidate";
  const applications = state.applications.filter((a) =>
    candidate ? a.candidateId === person.id : a.companyId === person.companyId,
  );
  return (
    <>
      <PageTitle>Witaj, {person.name.split(" ")[0]}</PageTitle>
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          ["Aplikacje", applications.length],
          [
            candidate ? "Zapisane oferty" : "Twoje oferty",
            candidate
              ? state.saved.filter((x) => x.candidateId === person.id).length
              : state.jobs.filter((x) => x.companyId === person.companyId).length,
          ],
          [
            "W trakcie procesu",
            applications.filter((x) => !["rejected", "withdrawn", "hired"].includes(x.stage))
              .length,
          ],
        ].map(([label, value]) => (
          <div className="prototype-panel" key={label}>
            <p className="text-muted-foreground">{label}</p>
            <strong className="mt-3 block text-3xl">{value}</strong>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className={buttonVariants()} to={candidate ? "/oferty" : "/app/kandydaci"}>
          {candidate ? "Przeglądaj oferty" : "Przejrzyj kandydatów"}
        </Link>
        <Link
          className={buttonVariants({ variant: "outline" })}
          to={candidate ? "/app/profil" : "/app/oferty"}
        >
          {candidate ? "Edytuj profil" : "Zarządzaj ofertami"}
        </Link>
      </div>
    </>
  );
}
export function ProfilePage({ preview = false }: { preview?: boolean }) {
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const [message, setMessage] = useState("");
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (
      run({
        type: "profile",
        value: {
          name: String(data.get("name")),
          headline: String(data.get("headline")),
          bio: String(data.get("bio")),
          location: String(data.get("location")),
        },
      })
    )
      setMessage("Profil został zapisany.");
  }
  return (
    <>
      <PageTitle
        action={
          <Link
            to={preview ? "/app/profil" : "/app/profil/podglad"}
            className={buttonVariants({ variant: "outline" })}
          >
            {preview ? "Edytuj profil" : "Podgląd profilu"}
          </Link>
        }
      >
        {preview ? person.name : "Twój profil"}
      </PageTitle>
      {preview ? (
        <div className="prototype-panel space-y-4">
          <h2>{person.headline}</h2>
          <p>{person.location}</p>
          <p>{person.bio}</p>
        </div>
      ) : (
        <form onSubmit={save} className="prototype-panel prototype-form">
          <Field label="Imię i nazwisko">
            <Input name="name" required maxLength={200} defaultValue={person.name} />
          </Field>
          <Field label="Nagłówek zawodowy">
            <Input name="headline" required maxLength={200} defaultValue={person.headline} />
          </Field>
          <Field label="Lokalizacja">
            <Input name="location" required maxLength={200} defaultValue={person.location} />
          </Field>
          <Field label="O mnie">
            <Textarea name="bio" maxLength={12000} defaultValue={person.bio} />
          </Field>
          <Button type="submit">Zapisz profil</Button>
          {message && <p role="status">{message}</p>}
        </form>
      )}
      <section className="prototype-panel mt-6">
        <h2 className="mb-4 flex items-center gap-2">
          <FileText className="size-5" />
          CV
        </h2>
        <CvAttachment candidateId={person.id} fallbackText={person.cv} />
      </section>
    </>
  );
}
export function SavedPage() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const jobs = publishedJobs(state).filter((job) =>
    state.saved.some((x) => x.candidateId === person.id && x.jobId === job.id),
  );
  return (
    <>
      <PageTitle>Zapisane oferty</PageTitle>
      {jobs.length ? (
        jobs.map((job) => <JobCard key={job.id} job={job} saved />)
      ) : (
        <Empty>
          <p className="mb-4">Nie masz jeszcze zapisanych ofert.</p>
          <Link className={buttonVariants({ variant: "outline" })} to="/oferty">
            Przeglądaj oferty
          </Link>
        </Empty>
      )}
    </>
  );
}
export function ApplyPage() {
  const { slug } = useParams();
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const navigate = useNavigate();
  const job = publishedJobs(state).find((x) => x.slug === slug);
  const draft = state.drafts.find((x) => x.jobId === job?.id && x.candidateId === person.id);
  const notes = draft?.notes ?? "";
  const generated = draft?.generated ?? "";
  const [answer, setAnswer] = useState(draft?.answer ?? "");
  const [project, setProject] = useState(draft?.project ?? emptyProject);
  const [projectAttempted, setProjectAttempted] = useState(false);
  const [step, setStep] = useState<ApplyStep>(1);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef<ApplyStep>(1);
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [attempted, setAttempted] = useState(false);
  const answerInput = useRef<HTMLTextAreaElement>(null);
  const submittedOnce = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [confettiOrigin, setConfettiOrigin] = useState<ConfettiOrigin | null>(null);
  useEffect(() => {
    if (!submitted) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    const timeout = window.setTimeout(() => navigate("/app/aplikacje?wyslano=1"), delay);
    return () => window.clearTimeout(timeout);
  }, [submitted, navigate]);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    stepHeading.current?.focus();
  }, [step]);
  const startTracked = useRef(false);
  const canApply =
    !!job && !state.applications.some((x) => x.jobId === job.id && x.candidateId === person.id);
  useEffect(() => {
    if (!canApply || startTracked.current) return;
    startTracked.current = true;
    track("application_started", {});
  }, [canApply]);
  const answerLength = answer.trim().length;
  const answerInvalid = attempted && answerLength < MIN_APPLICATION_ANSWER_LENGTH;
  const consentInvalid = attempted && !consent;
  if (!job) return <NotFound />;
  const existing = state.applications.find(
    (x) => x.jobId === job.id && x.candidateId === person.id,
  );
  if (existing && !submitted)
    return (
      <section className="prototype-section">
        <Notice>Aplikacja na tę ofertę została już wysłana.</Notice>
        <Link to={`/app/aplikacje/${existing.id}`} className={buttonVariants()}>
          Zobacz aplikację
        </Link>
      </section>
    );
  function goTo(next: ApplyStep) {
    setMessage("");
    setStep(next);
  }
  /** CV, answer and consent are approved on the first step, so both send actions can rely on it. */
  function firstStepReady() {
    setAttempted(true);
    if (answerLength < MIN_APPLICATION_ANSWER_LENGTH) {
      answerInput.current?.focus();
      return false;
    }
    if (!consent) {
      document.getElementById("application-consent")?.focus();
      return false;
    }
    return true;
  }
  function send(withProject: boolean) {
    if (submittedOnce.current) return;
    const button = document.activeElement;
    if (
      run({
        type: "submit",
        jobId: job!.id,
        notes,
        generated,
        answer,
        project: withProject ? project : null,
        consent,
      })
    ) {
      submittedOnce.current = true;
      track("application_submitted", { project_included: withProject });
      setSubmitted(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const rect = (button instanceof HTMLButtonElement ? button : null)?.getBoundingClientRect();
        if (rect)
          setConfettiOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (submittedOnce.current) return;
    if (step === 1) {
      if (firstStepReady()) {
        goTo(2);
        track("project_step_viewed", {});
      }
    } else if (step === 2) {
      setProjectAttempted(true);
      const missing = projectQuestions.find(({ field }) => !project[field].trim());
      if (missing) document.getElementById(`project-${missing.field}`)?.focus();
      else {
        goTo(3);
        track("project_step_completed", { confidential: project.confidential });
      }
    } else send(true);
  }
  const saveDraft = (
    <Button
      type="button"
      disabled={submitted}
      variant="outline"
      onClick={() => {
        if (
          run({
            type: "draft",
            jobId: job.id,
            notes,
            generated,
            answer,
            ...(projectStarted(project) ? { project } : {}),
          })
        )
          setMessage("Szkic został zapisany.");
      }}
    >
      Zapisz szkic
    </Button>
  );
  return (
    <section className="pp-container application-page">
      <BackLink to={`/oferty/${job.slug}`}>Wróć do oferty</BackLink>
      <header className="application-header">
        <h1>Aplikuj na ofertę</h1>
        <p>Aplikuj na to stanowisko i opisz jeden projekt.</p>
      </header>
      <div className="application-layout">
        <ApplicationOfferPreview job={job} />
        <form
          noValidate
          onSubmit={submit}
          className="record-sheet application-form"
          aria-label="Twoja aplikacja"
        >
          <ApplySteps current={step} disabled={submitted} onSelect={goTo} />
          {step === 1 && (
            <>
              <header className="application-form-intro">
                <h2 ref={stepHeading} tabIndex={-1}>
                  Twoja aplikacja
                </h2>
                <p>
                  Aplikujesz jako <strong>{person.name}</strong>.
                </p>
              </header>
              <section className="application-form-section" aria-labelledby="application-cv-title">
                <h3 id="application-cv-title">Twoje CV</h3>
                <p className="application-help">Do aplikacji dołączymy CV z Twojego profilu.</p>
                <CvAttachment
                  candidateId={person.id}
                  fallbackText={person.cv}
                  layout="row"
                  contextLabel="CV z Twojego profilu"
                />
              </section>
              <section
                className="application-form-section application-answer"
                aria-label="Odpowiedź do aplikacji"
              >
                <Field label="Dlaczego pasujesz do tej roli?">
                  <Textarea
                    ref={answerInput}
                    required
                    minLength={MIN_APPLICATION_ANSWER_LENGTH}
                    maxLength={12000}
                    aria-invalid={answerInvalid || undefined}
                    aria-describedby="application-answer-help"
                    value={answer}
                    onChange={(e) => {
                      setAnswer(e.target.value);
                      setConsent(false);
                    }}
                  />
                </Field>
                <p
                  id="application-answer-help"
                  role={answerInvalid ? "alert" : undefined}
                  className={answerInvalid ? "error-message" : "text-sm text-muted-foreground"}
                >
                  {answerInvalid
                    ? `Odpowiedź jest za krótka. Wpisz co najmniej ${MIN_APPLICATION_ANSWER_LENGTH} znaków (obecnie: ${answerLength}).`
                    : `Minimum ${MIN_APPLICATION_ANSWER_LENGTH} znaków. Obecnie: ${answerLength}.`}
                </p>
              </section>
            </>
          )}
          {step === 2 && (
            <>
              <header className="application-form-intro">
                <h2 ref={stepHeading} tabIndex={-1}>
                  Opisz jeden projekt z wykorzystaniem AI, który zrobiłeś/-aś
                </h2>
                <p>
                  Rekruter zobaczy go przed decyzją o rozmowie. Wystarczy kilka zdań w każdym polu.
                </p>
              </header>
              <ProjectFields
                project={project}
                attempted={projectAttempted}
                disabled={submitted}
                onChange={setProject}
              />
            </>
          )}
          {step === 3 && (
            <>
              <header className="application-form-intro">
                <h2 ref={stepHeading} tabIndex={-1}>
                  Sprawdź i wyślij
                </h2>
                <p>Tak rekruter zobaczy opis Twojego projektu. Dołączymy też CV i odpowiedź.</p>
              </header>
              <section className="application-form-section" aria-label="Podgląd projektu">
                <ProjectAnswers project={project} />
              </section>
            </>
          )}
          <div className="application-form-section application-submit">
            {step === 1 && (
              <>
                <label className="application-consent">
                  <Checkbox
                    id="application-consent"
                    checked={consent}
                    onCheckedChange={(v) => setConsent(v)}
                    aria-invalid={consentInvalid || undefined}
                    aria-describedby={consentInvalid ? "application-consent-error" : undefined}
                    aria-label="Zatwierdzam treść i przesłanie aplikacji"
                  />
                  <span>
                    Zatwierdzam treść aplikacji i przesłanie profilu oraz przykładowego CV
                    pracodawcy.
                  </span>
                </label>
                {consentInvalid && (
                  <p id="application-consent-error" className="error-message" role="alert">
                    Zatwierdź treść aplikacji i jej przesłanie pracodawcy.
                  </p>
                )}
              </>
            )}
            <div className="application-actions">
              {step === 3 ? (
                <Button type="submit" disabled={submitted} className="application-send">
                  {submitted && <CheckCircle2 aria-hidden="true" />}
                  {submitted ? "Wysłano!" : "Wyślij aplikację"}
                </Button>
              ) : (
                !(step === 2 && submitted) && <Button type="submit">Dalej</Button>
              )}
              {step === 2 ? (
                <Button
                  type="button"
                  variant={submitted ? "default" : "outline"}
                  disabled={submitted}
                  className={submitted ? "application-send" : undefined}
                  onClick={() => send(false)}
                >
                  {submitted && <CheckCircle2 aria-hidden="true" />}
                  {submitted ? "Wysłano!" : "Pomiń i wyślij aplikację"}
                </Button>
              ) : (
                saveDraft
              )}
            </div>
            <p
              role="status"
              className={submitted || !message ? "sr-only" : "application-save-status"}
            >
              {submitted ? "Wysłano aplikację. Otwieramy listę Twoich aplikacji." : message}
            </p>
            <p className="application-help">
              Prototyp: aplikacja zostaje w tym przeglądarkowym scenariuszu.
            </p>
          </div>
        </form>
      </div>
      <ConfettiBurst origin={confettiOrigin} />
    </section>
  );
}
export function ApplicationsPage({ employer = false }: { employer?: boolean }) {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const [query, setQuery] = useState("");
  const [params] = useSearchParams();
  const applications = state.applications.filter(
    (x) =>
      (employer ? x.companyId === person.companyId : x.candidateId === person.id) &&
      `${x.candidateName} ${x.jobTitle}`
        .toLocaleLowerCase("pl")
        .includes(query.toLocaleLowerCase("pl")),
  );
  return (
    <>
      <PageTitle>{employer ? "Kandydaci" : "Moje aplikacje"}</PageTitle>
      {employer && <CandidateViews />}
      {params.has("wyslano") && (
        <Notice>
          <CheckCircle2 className="inline size-5" /> Aplikacja została wysłana.
        </Notice>
      )}
      <Field label={employer ? "Szukaj kandydata lub oferty" : "Szukaj oferty"}>
        <Input value={query} onChange={(e) => setQuery(e.target.value)} />
      </Field>
      <div className="mt-6 space-y-4">
        {applications.length ? (
          applications.map((a) => (
            <article className="prototype-panel" key={a.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Link
                    className="text-xl font-semibold text-[var(--gui-link)]"
                    to={`${employer ? "/app/kandydaci" : "/app/aplikacje"}/${a.id}`}
                  >
                    {employer ? a.candidateName : a.jobTitle}
                  </Link>
                  <p className="my-3 text-muted-foreground">
                    {employer
                      ? a.jobTitle
                      : state.companies.find((x) => x.id === a.companyId)?.name}
                  </p>
                  <p>{stageLabels[a.stage]}</p>
                </div>
                <MatchScore score={a.score} />
              </div>
              {employer && <p className="mt-4 text-muted-foreground">{a.summary}</p>}
            </article>
          ))
        ) : (
          <Empty>Brak aplikacji spełniających kryteria.</Empty>
        )}
      </div>
    </>
  );
}
export function ApplicationDetail({ employer = false }: { employer?: boolean }) {
  const { id } = useParams();
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const application = state.applications.find(
    (x) =>
      x.id === id && (employer ? x.companyId === person.companyId : x.candidateId === person.id),
  );
  if (!application) return <NotFound />;
  if (employer) return <RecruitingApplication key={application.id} application={application} />;
  return <CandidateApplication key={application.id} application={application} />;
}
