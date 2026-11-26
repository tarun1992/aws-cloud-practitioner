import { useEffect, useMemo, useState } from "react";
import { Alert, Button, MenuItem, TextField } from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import {
  byId,
  scenarioFor,
  shuffled,
} from "./data/bank";
import { useCert } from "./cert";
import type { Entry, Question } from "./data/schema";
import { paths } from "./paths";
import { EntryArt } from "./Learn";
import {
  isMastered,
  makeAttempt,
  rateCard,
  stats,
  weaknesses,
  type Rating,
} from "./progress";
import { useProgress } from "./store";
import { Empty, Go, PageTitle, Tags } from "./ui";

const modes = [
  "Service → definition",
  "Definition → service",
  "Icon → service",
  "Scenario → service",
] as const;
export function Flashcards() {
  const { progress, update } = useProgress();
  const { cert } = useCert();
  const [params, setParams] = useSearchParams();
  const targeted = params.get("card");
  const [domain, setDomain] = useState("");
  const [category, setCategory] = useState("");
  const [mode, setMode] = useState<(typeof modes)[number]>(modes[0]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [dueOnly, setDueOnly] = useState(true);
  const [seed, setSeed] = useState(0);
  const [skip, setSkip] = useState<string[]>([]);
  const [face, setFace] = useState<{ id: string; revealed: boolean } | null>(
    null,
  );
  const [now, setNow] = useState(Date.now);
  const weak = weaknesses(progress.attempts).map((w) => w.task);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const eligible = (mode === modes[2] ? cert.entries.filter((e) => e.kind === "service") : cert.entries).filter(
    (entry) =>
      (!domain || String(entry.domain) === domain) &&
      (!category || entry.category === category) &&
      (!savedOnly || progress.bookmarks.includes(entry.id)) &&
      !skip.includes(entry.id),
  );
  const due = eligible.filter(
    (entry) => !progress.cards[entry.id] || progress.cards[entry.id].due <= now,
  );
  function priority(entry: Entry) {
    const card = progress.cards[entry.id];
    if (card && card.due > now) return 7;
    return (
      (card?.rating === "again"
        ? 0
        : card?.rating === "unsure"
          ? 1
          : !card
            ? 3
            : isMastered(card)
              ? 6
              : 5) - (weak.includes(entry.task) ? 1 : 0)
    );
  }
  const queue = shuffled(dueOnly ? due : eligible, seed).sort(
    (a, b) => priority(a) - priority(b),
  );
  const entry = (targeted && (cert.entries.find((e) => e.id === targeted) ?? byId.get(targeted))) || queue[0];
  const revealed = !!entry && face?.id === entry.id && face.revealed;
  const bookmark = !!entry && progress.bookmarks.includes(entry.id);
  const cap =
    mode === modes[2]
      ? [...new Set(cert.entries.filter((e) => e.kind === "service").map((e) => e.category))].sort()
      : [...new Set(cert.entries.map((e) => e.category))].sort();
  function reset() {
    setSkip([]);
    setFace(null);
    setParams({});
    setNow(Date.now());
  }
  function rate(rating: Rating) {
    if (!entry || !revealed) return;
    const at = Date.now();
    update((p) => ({
      ...p,
      cards: {
        ...p.cards,
        [entry.id]: rateCard(p.cards[entry.id], rating, p.examDate, at),
      },
    }));
    setNow(at);
    setSkip((s) => [...s, entry.id]);
    setFace(null);
    if (targeted) setParams({});
  }
  return (
    <div className="stack">
      <PageTitle
        eyebrow="Spaced repetition / Practice"
        title="Flashcards"
        lead="Struggling cards come first. Reveal the answer, then rate how well you recalled it."
      />
      <div className="panel filters">
        <TextField
          size="small"
          select
          label="Recall mode"
          value={mode}
          onChange={(e) => {
            const selected = modes.find((m) => m === e.target.value);
            if (selected) {
              setMode(selected);
              setCategory("");
              reset();
            }
          }}
        >
          {modes.map((item) => (
            <MenuItem key={item} value={item}>
              {item}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          select
          label="Domain"
          value={domain}
          onChange={(e) => {
            setDomain(e.target.value);
            reset();
          }}
        >
          <MenuItem value="">All domains</MenuItem>
          {cert.domains.map((d) => (
            <MenuItem key={d.id} value={d.id}>
              {d.title}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          select
          label="Category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            reset();
          }}
        >
          <MenuItem value="">All categories</MenuItem>
          {cap.map((name) => (
            <MenuItem key={name} value={name}>
              {name}
            </MenuItem>
          ))}
        </TextField>
        <Button
          aria-pressed={savedOnly}
          variant={savedOnly ? "contained" : "outlined"}
          onClick={() => {
            setSavedOnly(!savedOnly);
            reset();
          }}
        >
          Bookmarks only
        </Button>
        <Button
          aria-pressed={dueOnly}
          variant={dueOnly ? "contained" : "outlined"}
          onClick={() => {
            setDueOnly(!dueOnly);
            reset();
          }}
        >
          Due and new only
        </Button>
        <Button
          onClick={() => {
            setSeed(Math.floor(Math.random() * 2 ** 32));
            setFace(null);
            if (targeted) setParams({});
          }}
        >
          Shuffle
        </Button>
      </div>
      <p className="muted" aria-live="polite">
        {queue.length} in queue ·{" "}
        {Object.values(progress.cards).filter(isMastered).length} mastered
      </p>
      {entry ? (
        <>
          <button
            type="button"
            className={`panel flash-card ${revealed ? "revealed" : ""}`}
            onClick={() => setFace({ id: entry.id, revealed: !revealed })}
            aria-pressed={revealed}
          >
            <span className="eyebrow">{revealed ? "Answer" : mode}</span>
            {!revealed && mode === modes[2] ? (
              <EntryArt entry={entry} large />
            ) : (
              <strong>
                {revealed
                  ? mode === modes[0]
                    ? entry.definition
                    : entry.name
                  : mode === modes[0]
                    ? entry.name
                    : mode === modes[1]
                      ? entry.definition
                      : entry.scenario}
              </strong>
            )}
            {revealed && <span>{entry.mnemonic}</span>}
            <small>{revealed ? "Click to hide" : "Click to reveal"}</small>
          </button>
          <div className="actions">
            <Button
              disabled={!revealed}
              variant="contained"
              onClick={() => rate("know")}
            >
              Know it
            </Button>
            <Button
              disabled={!revealed}
              variant="outlined"
              onClick={() => rate("unsure")}
            >
              Unsure
            </Button>
            <Button
              disabled={!revealed}
              variant="outlined"
              onClick={() => rate("again")}
            >
              Don’t know
            </Button>
            <Button
              aria-pressed={bookmark}
              onClick={() =>
                update((p) => ({
                  ...p,
                  bookmarks: bookmark
                    ? p.bookmarks.filter((id) => id !== entry.id)
                    : [...p.bookmarks, entry.id],
                }))
              }
            >
              {bookmark ? "Remove bookmark" : "Bookmark card"}
            </Button>
            {revealed && <Go to={paths.entry(entry.id)}>Open lesson</Go>}
          </div>
        </>
      ) : (
        <Empty>
          No matching cards left in this session. Try another filter, return
          when reviews are due, or add future cards by turning off the due-only
          filter.
        </Empty>
      )}
    </div>
  );
}

const gameModes = [
  ["guess", "Guess the AWS service", "Name a service from its memory cue."],
  [
    "icons",
    "Match icons to definitions",
    "Choose what the illustrated service does.",
  ],
  [
    "scenario",
    "Match service to scenario",
    "Pick the service that fits a developer’s requirement.",
  ],
  ["fill", "Fill in the missing service", "Type the missing service name."],
  [
    "true",
    "True or false",
    "Decide whether a service and use case belong together.",
  ],
  [
    "eliminate",
    "Service elimination challenge",
    "Rule out every wrong option.",
  ],
  ["timer", "Beat the timer", "Try an eight-question speed round."],
  [
    "responsibility",
    "Security responsibility challenge",
    "Decide what AWS manages and what stays with you.",
  ],
  [
    "build",
    "Build an AWS architecture",
    "Complete the nodes in a motorcycle marketplace.",
  ],
  [
    "wrong",
    "Identify the incorrect service",
    "Spot the service that breaks the design.",
  ],
] as const;
type GameMode = (typeof gameModes)[number][0];
type Round = { question: Question; art?: Entry; valid?: string[] };
const normalized = (label: string) =>
  label
    .toLowerCase()
    .replace(/^(aws|amazon)\s+/, "")
    .replace(/[^a-z0-9]/g, "");
const builds = [
  [
    "route-53",
    "A rider enters the marketplace domain. Which service should resolve the domain name?",
    ["cloudfront", "api-gateway", "s3"],
  ],
  [
    "cloudfront",
    "The rider opens a high-resolution motorcycle photo. Which service can cache it near the rider?",
    ["route-53", "api-gateway", "rds"],
  ],
  [
    "cognito",
    "The rider decides to save the listing. Which service provides customer sign-in?",
    ["iam", "ses", "cloudwatch"],
  ],
  [
    "sqs",
    "A burst of uploads arrives. Which service can hold resize jobs until workers are ready?",
    ["eventbridge", "sns", "rds"],
  ],
  [
    "rds",
    "A buyer places an order. Which service can host the existing MySQL schema as a managed database?",
    ["s3", "sns", "efs"],
  ],
] as const;
const responsibility = [
  [
    "ec2",
    "Patching a standard EC2 Linux guest operating system",
    false,
    "With EC2, the customer manages the guest operating system.",
  ],
  [
    "rds",
    "Maintaining the underlying host operating system for standard RDS (not RDS Custom)",
    true,
    "AWS manages the underlying host for standard Amazon RDS.",
  ],
  [
    "lambda",
    "Choosing the permissions of a Lambda function execution role",
    false,
    "The customer controls what a function can access via its execution role.",
  ],
  [
    "s3",
    "Maintaining the physical infrastructure that stores S3 objects",
    true,
    "AWS is responsible for the physical infrastructure and managed storage platform.",
  ],
] as const;

function exercises(mode: GameMode, seed: number, pool: readonly Entry[]): Round[] {
  const services = pool.filter((entry) => entry.kind === "service");
  const find = (id: string) => pool.find((entry) => entry.id === id) ?? byId.get(id);
  function build(
    entry: Entry,
    prompt: string,
    names: readonly string[],
    target: string,
    index: number,
    explanation?: string,
  ): Question {
    const source = scenarioFor(entry, pool);
    const choices = shuffled(names, seed + index);
    return {
      ...source,
      id: `game-${mode}-${entry.id}`,
      prompt,
      options: choices.map((name) => ({
        label: name,
        why:
          name === target && explanation
            ? explanation
            : (pool.find((other) => other.name === name)?.definition ??
              `The requirement matches ${target}.`),
      })),
      correct: [choices.indexOf(target)],
    };
  }
  if (mode === "build")
    return builds.flatMap(([id, prompt, others], i) => {
      const entry = find(id);
      return entry
        ? [
            {
              question: build(
                entry,
                prompt,
                [
                  entry.name,
                  ...others.flatMap((id) => byId.get(id)?.name ?? []),
                ],
                entry.name,
                i,
              ),
            },
          ]
        : [];
    });
  if (mode === "responsibility")
    return responsibility.flatMap(([id, prompt, aws, why], i) => {
      const entry = find(id);
      if (!entry) return [];
      const question = build(
        entry,
        `Who is responsible for ${prompt.toLowerCase().replace("ec2", "EC2").replaceAll("rds", "RDS").replace("lambda", "Lambda").replace("s3", "S3")}?`,
        ["AWS", "Customer"],
        aws ? "AWS" : "Customer",
        i,
        why,
      );
      return [
        {
          question: {
            ...question,
            task: "2.1",
            domain: 2,
            topic: "Shared responsibility",
          },
        },
      ];
    });
  const featured =
    mode === "wrong" || mode === "icons"
      ? services.filter((entry) =>
          [
            "ec2",
            "lambda",
            "rds",
            "s3",
            "ebs",
            "cloudwatch",
            "cloudtrail",
            "waf",
            "guardduty",
            "sqs",
            "sns",
            "dynamodb",
            "route-53",
            "cloudfront",
          ].includes(entry.id),
        )
      : services;
  return shuffled(featured.length >= 8 ? featured : services, seed)
    .slice(0, 8)
    .map((entry, i) => {
      const source = scenarioFor(entry, pool);
      const id = `game-${mode}-${entry.id}`;
      if (mode === "guess")
        return {
          question: {
            ...source,
            id,
            prompt: `${entry.analogy} Which service does this describe?`,
          },
        };
      if (mode === "fill")
        return {
          question: { ...source, id },
          valid: [entry.name, entry.expansion, entry.id]
            .filter(Boolean)
            .map(normalized),
        };
      if (mode === "icons")
        return {
          art: entry,
          question: {
            ...source,
            id,
            prompt: "What does the illustrated service do?",
            options: source.options.map((option) => ({
              label:
                pool.find((other) => other.name === option.label)
                  ?.definition ?? option.label,
              why: `${option.label}: ${option.why}`,
            })),
          },
        };
      if (mode === "true" || mode === "wrong") {
        const truth = mode === "true" && (seed + i) % 2 === 0;
        const claim = truth
          ? entry.name
          : source.options.find((_, at) => !source.correct.includes(at))!.label;
        const question = build(
          entry,
          mode === "true"
            ? `True or false: ${claim} is the best match. Requirement: ${entry.scenario}`
            : `A diagram uses ${claim} here: ${entry.scenario} Which correction should you make?`,
          mode === "true"
            ? ["True", "False"]
            : [
                entry.name,
                ...source.options
                  .filter(
                    (option) =>
                      option.label !== claim && option.label !== entry.name,
                  )
                  .map((option) => option.label),
                "Keep the proposed service",
              ],
          mode === "true" ? (truth ? "True" : "False") : entry.name,
          i,
          `${entry.name}: ${entry.definition} ${entry.detail}`,
        );
        return { question };
      }
      return { question: { ...source, id } };
    });
}

export function Games() {
  const { cert, to } = useCert();
  const [params, setParams] = useSearchParams();
  const modesForCert = gameModes.filter(([mode]) => !cert.excludedGames?.includes(mode));
  const active = modesForCert.find(([mode]) => mode === params.get("mode"));
  const { progress } = useProgress();
  const s = stats(progress.attempts.filter((a) => a.source === "game"));
  return active ? (
    <Game key={active[0]} active={active} />
  ) : (
    <div className="stack">
      <PageTitle
        eyebrow="Challenge arcade / Practice"
        title="Learning Games"
        lead="Earn experience by answering correctly, not by opening pages."
        action={
          <Tags
            labels={[
              `${s.xp} XP`,
              `${s.accuracy ?? 0}% accuracy`,
              `${s.streak} streak`,
            ]}
          />
        }
      />
      <div className="card-grid">
        {modesForCert.map(([id, title, lead]) => (
          <Link
            className="panel entry-card"
            key={id}
            to={to(`games?mode=${id}`)}
            onClick={(event) => {
              if (
                !event.ctrlKey &&
                !event.metaKey &&
                !event.shiftKey &&
                !event.altKey
              ) {
                event.preventDefault();
                setParams({ mode: id });
              }
            }}
          >
            <h3>{title}</h3>
            <p className="muted">{lead}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Game({ active }: { active: (typeof gameModes)[number] }) {
  const { update } = useProgress();
  const { cert, to } = useCert();
  const [mode, title, lead] = active;
  const [seed, setSeed] = useState(() => Date.now() >>> 0);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number[]>([]);
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const [hits, setHits] = useState(0);
  const [endAt, setEndAt] = useState(0);
  const [tick, setTick] = useState(0);
  const rounds = useMemo(() => exercises(mode, seed, cert.entries), [mode, seed, cert.entries]);
  const round = rounds[index];
  const timed = mode === "timer";
  const remaining = Math.max(0, Math.ceil((endAt - tick) / 1000));
  useEffect(() => {
    if (!endAt) return;
    const timer = window.setInterval(() => setTick(Date.now()), 200);
    return () => clearInterval(timer);
  }, [endAt]);
  function start() {
    const now = Date.now();
    setTick(now);
    setEndAt(now + 60_000);
  }
  function reset() {
    setSeed((s) => s + 1);
    setIndex(0);
    setChecked(null);
    setHits(0);
    setChosen([]);
    setText("");
    if (timed) start();
  }
  function submit() {
    if (checked !== null || !round || (timed && endAt <= Date.now())) return;
    const { question } = round;
    const ok =
      mode === "fill"
        ? !!round.valid?.includes(normalized(text))
        : mode === "eliminate"
          ? chosen.length === question.options.length - 1 &&
            !chosen.some((i) => question.correct.includes(i))
          : question.correct.includes(chosen[0]);
    setChecked(ok);
    if (ok) setHits((h) => h + 1);
    update((p) => ({
      ...p,
      attempts: [...p.attempts, makeAttempt(question, ok, "game")],
    }));
  }
  return (
    <div className="stack">
      <PageTitle
        eyebrow="Challenge arcade"
        title={title}
        lead={lead}
        action={<Go to={to("games")}>All games</Go>}
      />
      {timed && !endAt ? (
        <div className="panel">
          <Button variant="contained" onClick={start}>
            Start 60-second round
          </Button>
        </div>
      ) : !round || (timed && !remaining) ? (
        <div className="panel stack">
          <h2>{timed && !remaining ? "Time’s up" : "Round complete"}</h2>
          <p>
            {hits} of {rounds.length} correct.
          </p>
          <div>
            <Button variant="contained" onClick={reset}>
              Play again
            </Button>
          </div>
        </div>
      ) : (
        <section className="panel stack">
          <div className="inline spread">
            <Tags
              labels={[`${index + 1} / ${rounds.length}`, `${hits} correct`]}
            />
            {timed && (
              <output aria-label="Seconds remaining">{remaining}s</output>
            )}
          </div>
          {mode === "build" && (
            <p className="muted">
              Marketplace path: DNS → content → sign-in → workers → orders
            </p>
          )}
          {round.art && <EntryArt entry={round.art} large />}
          <h2>{round.question.prompt}</h2>
          {mode === "fill" ? (
            <TextField
              label="Service name"
              value={text}
              disabled={checked !== null}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && text.trim()) submit();
              }}
            />
          ) : (
            <div className="stack">
              {round.question.options.map(({ label }, i) => (
                <Button
                  key={label}
                  disabled={checked !== null}
                  variant={chosen.includes(i) ? "contained" : "outlined"}
                  aria-pressed={chosen.includes(i)}
                  onClick={() =>
                    setChosen(
                      mode === "eliminate"
                        ? chosen.includes(i)
                          ? chosen.filter((value) => value !== i)
                          : [...chosen, i]
                        : [i],
                    )
                  }
                >
                  {label}
                </Button>
              ))}
            </div>
          )}
          {checked === null ? (
            <div>
              <Button
                variant="contained"
                disabled={
                  mode === "fill"
                    ? !text.trim()
                    : mode === "eliminate"
                      ? chosen.length !== round.question.options.length - 1
                      : !chosen.length
                }
                onClick={submit}
              >
                {mode === "eliminate" ? "Check eliminations" : "Check answer"}
              </Button>
            </div>
          ) : (
            <>
              <Alert severity={checked ? "success" : "warning"}>
                {checked ? "Correct!" : "Not quite."}{" "}
                {round.question.options[round.question.correct[0]].why}
              </Alert>
              <div className="actions">
                {round.question.related
                  .filter((id) => byId.has(id))
                  .map((id) => (
                    <Go key={id} to={paths.entry(id)}>
                      Review {byId.get(id)?.name}
                    </Go>
                  ))}
                <Button
                  variant="contained"
                  onClick={() => {
                    setIndex(index + 1);
                    setChecked(null);
                    setChosen([]);
                    setText("");
                  }}
                >
                  Next round
                </Button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
