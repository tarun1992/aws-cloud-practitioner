import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import { useCert } from "./cert";
import { byId, isCorrect, makeExamForms } from "./data/bank";
import type { Question } from "./data/schema";
import { paths } from "./paths";
import { makeAttempt, type MockResult, type Session } from "./progress";
import { useProgress } from "./store";
import { Empty, Go, PageTitle, Tags } from "./ui";

export function QuestionCard({
  question,
  selected,
  onChange,
  checked = false,
}: {
  question: Question;
  selected: number[];
  onChange?: (selected: number[]) => void;
  checked?: boolean;
}) {
  const multi = question.correct.length > 1;
  return (
    <section className="panel question-card">
      <Tags
        labels={[
          `Domain ${question.domain}`,
          `Task ${question.task}`,
          question.difficulty,
          multi ? `Select ${question.correct.length}` : "Single answer",
        ]}
      />
      <fieldset>
        <legend>{question.prompt}</legend>
        {question.options.map(({ label }, i) => (
          <label
            key={label}
            className={`answer ${selected.includes(i) ? "selected" : ""}`}
          >
            <input
              type={multi ? "checkbox" : "radio"}
              name={`question-${question.id}`}
              checked={selected.includes(i)}
              disabled={checked}
              onChange={() =>
                onChange?.(
                  multi
                    ? selected.includes(i)
                      ? selected.filter((item) => item !== i)
                      : [...selected, i]
                    : [i],
                )
              }
            />
            <span className="letter" aria-hidden="true">
              {String.fromCharCode(65 + i)}
            </span>
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {checked && <Feedback question={question} selected={selected} />}
    </section>
  );
}

function Feedback({
  question,
  selected,
}: {
  question: Question;
  selected: number[];
}) {
  const ok = isCorrect(question, selected);
  const { cert } = useCert();
  return (
    <div className="feedback stack" aria-live="polite">
      <Alert severity={ok ? "success" : "warning"}>
        {ok
          ? "Correct!"
          : selected.length
            ? "Not quite. Compare the options below."
            : "Unanswered."}
      </Alert>
      <div className="rationales">
        {question.options.map(({ label, why }, i) => (
          <div key={label}>
            <strong>
              {question.correct.includes(i) ? "Correct" : "Incorrect"}: {label}
            </strong>
            <p>{why}</p>
          </div>
        ))}
      </div>
      <p>
        <strong>Clue words:</strong> {question.clues.join(", ")}
        <br />
        <strong>Memory cue:</strong> {question.mnemonic}
        <br />
        <strong>Revise:</strong>{" "}
        <a href={cert.taskUrl(question.task)} target="_blank" rel="noreferrer">
          {question.topic} / task {question.task} ↗
        </a>
      </p>
      <div className="actions">
        {question.related
          .filter((id) => byId.has(id))
          .map((id) => (
            <Link key={id} to={paths.entry(id)}>
              {byId.get(id)?.name}
            </Link>
          ))}
      </div>
    </div>
  );
}

export function Practice() {
  const [params, setParams] = useSearchParams();
  const { progress, update } = useProgress();
  const { cert, to } = useCert();
  const domain = params.get("domain") ?? "";
  const set = params.get("set");
  const target = params.get("question");
  const missesOnly = params.has("incorrect");
  const [snapshot] = useState(
    () => new Map(progress.attempts.map((a) => [a.id, a.ok])),
  );
  const eligible = cert.questions.filter(
    (q) =>
      (!domain || String(q.domain) === domain) &&
      (!set || q.id.startsWith(`${set}-`)) &&
      (!missesOnly || snapshot.get(q.id) === false),
  );
  const index = Math.max(
    0,
    eligible.findIndex((q) => q.id === target),
  );
  const current = eligible[index];
  const [choice, setChoice] = useState<{
    id: string;
    selected: number[];
    checked: boolean;
  }>({ id: "", selected: [], checked: false });
  const selected = choice.id === current?.id ? choice.selected : [];
  const checked = choice.id === current?.id && choice.checked;
  function navigate(i: number) {
    if (!eligible[i]) return;
    setChoice({ id: "", selected: [], checked: false });
    setParams(
      { ...Object.fromEntries(params), question: eligible[i].id },
      { replace: true },
    );
  }
  return (
    <div className="stack">
      <PageTitle
        eyebrow="Active recall / Practice"
        title={missesOnly ? "Previously incorrect" : "Practice Questions"}
        lead={`${eligible.length} questions in this view. Answer first, then study the reasoning behind every option.`}
        action={
          set || missesOnly ? <Go to={to("practice")}>All questions</Go> : undefined
        }
      />
      {!set && !missesOnly && (
        <TextField
          className="domain-filter"
          size="small"
          select
          label="Domain"
          value={domain}
          onChange={(e) => {
            setChoice({ id: "", selected: [], checked: false });
            setParams(e.target.value ? { domain: e.target.value } : {}, {
              replace: true,
            });
          }}
        >
          <MenuItem value="">All domains</MenuItem>
          {cert.domains.map((d) => (
            <MenuItem key={d.id} value={d.id}>
              {d.title}
            </MenuItem>
          ))}
        </TextField>
      )}
      {current ? (
        <>
          <div className="inline spread">
            <strong>
              Question {index + 1} of {eligible.length}
            </strong>
            <span className="muted">{current.topic}</span>
          </div>
          <QuestionCard
            question={current}
            selected={selected}
            checked={checked}
            onChange={(value) =>
              setChoice({ id: current.id, selected: value, checked: false })
            }
          />
          <div className="actions">
            <Button disabled={!index} onClick={() => navigate(index - 1)}>
              Previous
            </Button>
            <Button
              variant="contained"
              disabled={!selected.length || checked}
              onClick={() => {
                setChoice({ id: current.id, selected, checked: true });
                update((p) => ({
                  ...p,
                  attempts: [
                    ...p.attempts,
                    makeAttempt(
                      current,
                      isCorrect(current, selected),
                      "practice",
                    ),
                  ],
                }));
              }}
            >
              Check answer
            </Button>
            <Button
              variant="outlined"
              disabled={index + 1 >= eligible.length}
              onClick={() => navigate(index + 1)}
            >
              Next question
            </Button>
          </div>
        </>
      ) : (
        <Empty>No questions in this view yet.</Empty>
      )}
    </div>
  );
}

export function Mocks() {
  const { cert, to } = useCert();
  const { mock } = cert;
  const total = mock.scored + mock.unscored;
  const forms = useMemo(() => makeExamForms(cert.questions, mock), [cert.questions, mock]);
  const { progress, update } = useProgress();
  const { session } = progress;
  const [review, setReview] = useState<MockResult | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [reviewIndex, setReviewIndex] = useState(0);
  const formItems = session ? forms[session.form] : [];
  const current = session ? formItems[session.index]?.question : undefined;
  const seconds = session
    ? Math.max(0, Math.ceil((session.endsAt - now) / 1000))
    : 0;
  const answered = session
    ? formItems.filter(({ question }) => session.answers[question.id]?.length)
        .length
    : 0;
  useEffect(() => {
    if (!session) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [session]);
  function finish(active: Session, at: number) {
    const items = forms[active.form].filter((item) => item.scored);
    const reports: MockResult["domains"] = Object.fromEntries(
      cert.domains.map((d) => [d.id, { correct: 0, total: 0 }]),
    );
    const attempts = items.map(({ question }) => {
      const selected = active.answers[question.id] ?? [];
      const correct = isCorrect(question, selected);
      reports[question.domain].total++;
      if (correct) reports[question.domain].correct++;
      return makeAttempt(question, correct, "mock", at);
    });
    const result = {
      form: active.form,
      at,
      score: attempts.filter((a) => a.ok).length,
      answers: active.answers,
      domains: reports,
      flags: active.flags,
    };
    update((p) => ({
      ...p,
      session: null,
      mocks: [...p.mocks, result],
      attempts: [...p.attempts, ...attempts],
    }));
    setReviewIndex(0);
    setReview(result);
    setConfirm(false);
  }
  useEffect(() => {
    if (session && seconds === 0) finish(session, now);
    // The absolute deadline also covers refreshes and time away from the tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, seconds]);
  function change(action: (active: Session) => Session) {
    update((p) =>
      p.session && p.session.endsAt > Date.now()
        ? { ...p, session: action(p.session) }
        : p,
    );
  }
  if (session && current)
    return (
      <div className="stack">
        <PageTitle
          eyebrow={`Mock exam ${session.form + 1} / ${cert.code}`}
          title={`Question ${session.index + 1} of ${total}`}
          lead={`${answered} answered · ${session.flags.length} flagged`}
          action={
            <output className="timer-display" aria-label="Time remaining">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </output>
          }
        />
        <QuestionCard
          question={current}
          selected={session.answers[current.id] ?? []}
          onChange={(selected) =>
            change((s) => ({
              ...s,
              answers: { ...s.answers, [current.id]: selected },
            }))
          }
        />
        <div className="actions">
          <Button
            disabled={session.index === 0}
            onClick={() => change((s) => ({ ...s, index: s.index - 1 }))}
          >
            Previous
          </Button>
          <Button
            disabled={session.index === total - 1}
            onClick={() => change((s) => ({ ...s, index: s.index + 1 }))}
          >
            Next question
          </Button>
          <Button
            aria-pressed={session.flags.includes(current.id)}
            onClick={() =>
              change((s) => ({
                ...s,
                flags: s.flags.includes(current.id)
                  ? s.flags.filter((id) => id !== current.id)
                  : [...s.flags, current.id],
              }))
            }
          >
            {session.flags.includes(current.id)
              ? "Remove flag"
              : "Flag for review"}
          </Button>
          <Button variant="contained" onClick={() => setConfirm(true)}>
            Submit mock
          </Button>
        </div>
        <nav className="panel status-nav" aria-label="Mock question navigator">
          {formItems.map(({ question }, i) => {
            const status = `${session.answers[question.id]?.length ? "Answered" : "Unanswered"}${session.flags.includes(question.id) ? ", flagged" : ""}`;
            return (
              <button
                key={question.id}
                className={
                  session.answers[question.id]?.length ? "answered" : ""
                }
                aria-current={session.index === i ? "step" : undefined}
                aria-label={`Question ${i + 1}: ${status}`}
                onClick={() => change((s) => ({ ...s, index: i }))}
              >
                {i + 1}
                {session.flags.includes(question.id) ? "*" : ""}
              </button>
            );
          })}
        </nav>
        <Dialog open={confirm} onClose={() => setConfirm(false)}>
          <DialogTitle>Submit this mock?</DialogTitle>
          <DialogContent>
            {total - answered} unanswered. Unanswered scored items are marked
            incorrect.
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirm(false)}>Keep working</Button>
            <Button onClick={() => finish(session, Date.now())} autoFocus>
              Confirm submission
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    );
  if (review) {
    const items = forms[review.form];
    const item = items[reviewIndex];
    const weakest = [...cert.domains].sort(
      (a, b) =>
        review.domains[a.id].correct / review.domains[a.id].total -
        review.domains[b.id].correct / review.domains[b.id].total,
    )[0];
    return (
      <div className="stack">
        <PageTitle
          eyebrow={`Mock exam ${review.form + 1} / Review`}
          title={`${review.score} of ${mock.scored} scored correct`}
          lead={`${Math.round((review.score / mock.scored) * 100)}% raw practice score. AWS's official scaled score is calculated differently.`}
          action={
            <Button variant="outlined" onClick={() => setReview(null)}>
              Back to mock exams
            </Button>
          }
        />
        <div className="card-grid">
          {cert.domains.map((d) => (
            <article className="panel" key={d.id}>
              <h2>{d.title}</h2>
              <p>
                {review.domains[d.id].correct} / {review.domains[d.id].total}
              </p>
            </article>
          ))}
        </div>
        <div className="panel inline spread">
          <strong>Start revising: {weakest.title}</strong>
          <Go to={to(`practice?domain=${weakest.id}`)}>Practice weak domain</Go>
        </div>
        <TextField
          className="domain-filter"
          select
          label="Review question"
          size="small"
          value={reviewIndex}
          onChange={(e) => setReviewIndex(Number(e.target.value))}
        >
          {items.map(({ question, scored }, i) => (
            <MenuItem key={question.id} value={i}>
              {i + 1}. {scored ? "Scored" : "Unscored"} ·{" "}
              {isCorrect(question, review.answers[question.id] ?? [])
                ? "Correct"
                : "Missed"}{" "}
              · {question.topic}
            </MenuItem>
          ))}
        </TextField>
        <QuestionCard
          question={item.question}
          selected={review.answers[item.question.id] ?? []}
          checked
        />
      </div>
    );
  }
  return (
    <div className="stack">
      <PageTitle
        eyebrow={`${cert.code} / Timed practice`}
        title="Mock Examinations"
        lead={`${mock.forms} distinct forms. Each has ${total} questions, ${mock.minutes} minutes and ${mock.scored} scored items weighted to the exam guide.`}
      />
      <div className="card-grid">
        {forms.map((_, i) => (
          <article className="panel stack" key={i}>
            <h2>Mock exam {i + 1}</h2>
            <p className="muted">
              {cert.domains.map((d) => `${mock.quota[d.id]} ${d.title.toLowerCase()}`).join(" / ")}, plus{" "}
              {mock.unscored} mixed unscored items.
            </p>
            <Button
              variant="contained"
              onClick={() => {
                const at = Date.now();
                setNow(at);
                update((p) => ({
                  ...p,
                  session: {
                    form: i,
                    endsAt: at + mock.minutes * 60_000,
                    index: 0,
                    answers: {},
                    flags: [],
                  },
                }));
              }}
            >
              Start mock {i + 1}
            </Button>
          </article>
        ))}
      </div>
      <section className="panel stack">
        <h2>Mock history</h2>
        {progress.mocks.length ? (
          [...progress.mocks].reverse().map((result) => (
            <div key={`${result.form}-${result.at}`} className="inline spread">
              <span>
                Mock {result.form + 1} ·{" "}
                {new Date(result.at).toLocaleDateString()} · {result.score}/{mock.scored}
              </span>
              <Button
                onClick={() => {
                  setReviewIndex(0);
                  setReview(result);
                }}
              >
                Review results
              </Button>
            </div>
          ))
        ) : (
          <p className="muted">Your completed mock exams will appear here.</p>
        )}
      </section>
    </div>
  );
}
