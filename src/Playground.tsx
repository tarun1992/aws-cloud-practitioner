import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Chip, FormControlLabel, Slider, Switch } from '@mui/material';
import { Go, Icon, PageTitle } from './ui';
import { paths } from './paths';
import './Playground.css';

const labs = [
  { id: 'responsibility', title: 'Shared responsibility', icon: 'shield', topic: 'Security' },
  { id: 'autoscaling', title: 'Traffic & autoscaling', icon: 'cpu', topic: 'Compute' },
  { id: 'availability', title: 'Availability Zone failure', icon: 'cloud', topic: 'Resilience' },
  { id: 'storage', title: 'Storage scenario game', icon: 'storage', topic: 'Storage' },
  { id: 'iam', title: 'IAM identity game', icon: 'shield', topic: 'Identity' },
  { id: 'messaging', title: 'Queues, topics & buses', icon: 'send', topic: 'Integration' },
  { id: 'vpc', title: 'Trace a VPC packet', icon: 'network', topic: 'Networking' },
  { id: 'cost', title: 'Compute cost simulator', icon: 'chart', topic: 'Billing' },
  { id: 'cdn', title: 'CDN cache hit & miss', icon: 'bolt', topic: 'Edge' },
] as const;

function Lab({ index, intro, children }: { index: number; intro: string; children: ReactNode }) {
  const { id, title, icon, topic } = labs[index];
  return <section className="panel pg-lab" id={id} aria-labelledby={`${id}-title`} tabIndex={-1}>
    <header className="pg-lab-heading">
      <span className="pg-emblem"><Icon name={icon} /></span>
      <div>
        <p className="eyebrow">{String(index + 1).padStart(2, '0')} / {topic}</p>
        <h2 id={`${id}-title`}>{title}</h2>
        <p className="muted">{intro}</p>
      </div>
    </header>
    <div className="pg-body">{children}</div>
  </section>;
}

type Choice<T extends string> = { value: T; label: string };

function Choices<T extends string>({ label, options, value, onChange, disabled = false }: {
  label: string; options: readonly Choice<T>[]; value: T | undefined; onChange: (value: T) => void; disabled?: boolean;
}) {
  return <div className="pg-choices" role="group" aria-label={label}>
    {options.map((option) => <Button key={option.value} type="button" size="small"
      variant={value === option.value ? 'contained' : 'outlined'} aria-pressed={value === option.value}
      disabled={disabled} onClick={() => onChange(option.value)}>{option.label}</Button>)}
  </div>;
}

function Range({ label, value, onChange, min = 0, max, step = 1, unit }: {
  label: string; value: number; onChange: (value: number) => void; min?: number; max: number; step?: number; unit: string;
}) {
  return <div className="pg-range">
    <div><strong>{label}</strong><span>{value.toLocaleString('en-IN')} {unit}</span></div>
    <Slider aria-label={label} getAriaValueText={(amount) => `${amount} ${unit}`}
      min={min} max={max} step={step} value={value}
      onChange={(_, amount) => { if (typeof amount === 'number') onChange(amount); }} />
  </div>;
}

type Tone = 'live' | 'good' | 'warn' | 'bad' | 'idle';
type NodeInfo = { name: string; detail: string; icon?: string; tone?: Tone };

function Flow({ label, nodes }: { label: string; nodes: readonly NodeInfo[] }) {
  return <ol className="pg-flow" aria-label={label}>
    {nodes.map(({ name, detail, icon = 'network', tone }, index) => <li key={name}>
      {index > 0 && <span className="pg-connector"><Icon name="arrow" size={16} /></span>}
      <div className="pg-node" data-tone={tone}>
        <Icon name={icon} size={19} />
        <strong>{name}</strong><small>{detail}</small>
      </div>
    </li>)}
  </ol>;
}

function Metrics({ items }: { items: ReadonlyArray<readonly [string, string | number]> }) {
  return <dl className="pg-metrics">
    {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}

function Note({ children, tone }: { children: ReactNode; tone?: Tone }) {
  return <p className="pg-note" data-tone={tone}>{children}</p>;
}

type Owner = 'aws' | 'customer';
type Responsibility = { task: string; owner: Owner; why: string };
const owners = [{ value: 'aws', label: 'AWS' }, { value: 'customer', label: 'Customer' }] as const;
const responsibility: Record<string, Responsibility[]> = {
  EC2: [
    { task: 'Secure the physical server and hypervisor', owner: 'aws', why: 'AWS protects the facilities, hardware and virtualization layer.' },
    { task: 'Patch the guest operating system', owner: 'customer', why: 'You maintain the OS inside an EC2 instance.' },
    { task: 'Set the instance security group rules', owner: 'customer', why: 'You decide which traffic can reach your workload.' },
    { task: 'Maintain the underlying physical network', owner: 'aws', why: 'The physical AWS network is infrastructure of the cloud.' },
  ],
  RDS: [
    { task: 'Apply database engine maintenance updates', owner: 'aws', why: 'RDS performs managed updates; you manage settings such as the maintenance window and eligible auto-upgrade preferences.' },
    { task: 'Define database users and privileges', owner: 'customer', why: 'You control who can read or change your database content.' },
    { task: 'Patch the underlying host operating system', owner: 'aws', why: 'RDS manages the infrastructure and host OS.' },
    { task: 'Select the backup retention period', owner: 'customer', why: 'RDS runs automated backups when enabled; you choose the retention settings.' },
  ],
  Lambda: [
    { task: 'Patch the underlying execution host', owner: 'aws', why: 'AWS maintains the execution infrastructure.' },
    { task: 'Update libraries bundled with the function', owner: 'customer', why: 'Your code and packaged dependencies are yours to maintain.' },
    { task: 'Maintain the isolation between execution environments', owner: 'aws', why: 'AWS is responsible for isolation in the managed runtime infrastructure.' },
    { task: 'Grant permissions to the execution role', owner: 'customer', why: 'You decide which API calls your function can make.' },
  ],
  S3: [
    { task: 'Operate the object storage infrastructure', owner: 'aws', why: 'AWS runs the servers and the managed storage service.' },
    { task: 'Decide who is allowed to read the objects', owner: 'customer', why: 'You configure access with policies and public access controls.' },
    { task: 'Replace failed storage hardware', owner: 'aws', why: 'Physical device maintenance is an AWS responsibility.' },
    { task: 'Classify sensitive objects and set their retention', owner: 'customer', why: 'You know your data and set the appropriate lifecycle and protection rules.' },
  ],
};

const emptyAssignment: { answers: Partial<Record<number, Owner>>; checked: boolean } = { answers: {}, checked: false };

function ResponsibilityLab() {
  const [service, setService] = useState('EC2');
  const [rounds, setRounds] = useState<Record<string, typeof emptyAssignment>>({});
  const tasks = responsibility[service];
  const { answers, checked } = rounds[service] ?? emptyAssignment;
  const assigned = Object.keys(answers).length;
  const correct = tasks.filter((task, i) => task.owner === answers[i]).length;

  return <Lab index={0} intro="AWS secures the cloud; customers secure what they put in it. The exact division depends on the service.">
    <Choices label="AWS service" options={Object.keys(responsibility).map((value) => ({ value, label: value }))} value={service} onChange={setService} />
    <ol className="pg-task-list" aria-label={`${service} responsibilities`}>
      {tasks.map(({ task, owner, why }, i) => <li key={task}>
        <div className="pg-task">
          <strong>{task}</strong>
          <Choices label={`Owner: ${task}`} options={owners} value={answers[i]} onChange={(value) =>
            setRounds({ ...rounds, [service]: { answers: { ...answers, [i]: value }, checked: false } })} />
        </div>
        {checked && <p className="pg-feedback" data-tone={owner === answers[i] ? 'good' : 'warn'}>
          {owner === answers[i] ? 'Correct' : 'Not quite'} — {owner === 'aws' ? 'AWS' : 'Customer'}. {why}
        </p>}
      </li>)}
    </ol>
    <div className="pg-actions">
      <Button variant="contained" disabled={assigned !== tasks.length} onClick={() =>
        setRounds({ ...rounds, [service]: { answers, checked: true } })}>Check assignments</Button>
      <Button disabled={!assigned} onClick={() => setRounds({ ...rounds, [service]: emptyAssignment })}>Reset {service}</Button>
      <span role="status">{checked ? `${correct} of ${tasks.length} correct for ${service}` : `${assigned} of ${tasks.length} assigned`}</span>
    </div>
  </Lab>;
}

const targetPerInstance = 80;
const capacityPerInstance = 100;
const maxInstances = 8;

function ScalingLab() {
  const [traffic, setTraffic] = useState(160);
  const instances = Math.min(maxInstances, Math.max(2, Math.ceil(traffic / targetPerInstance)));
  const served = Math.min(traffic, instances * capacityPerInstance);
  const shortfall = traffic - served;
  const perInstance = (served / instances).toLocaleString('en-IN', { maximumFractionDigits: 1 });

  return <Lab index={1} intro="Turn up requests and watch an Auto Scaling group add EC2 capacity while an Application Load Balancer spreads traffic across healthy targets.">
    <Range label="Incoming traffic" value={traffic} onChange={setTraffic} max={1000} step={20} unit="req/s" />
    <Flow label="Traffic through the application load balancer" nodes={[
      { name: 'Clients', detail: `${traffic} req/s offered`, icon: 'send' },
      { name: 'Application Load Balancer', detail: 'Routes to healthy targets', icon: 'network', tone: 'live' },
      { name: 'EC2 Auto Scaling group', detail: `${instances} healthy instances`, icon: 'cpu', tone: 'good' },
    ]} />
    <ul className="pg-instances" aria-label="Requests served by each healthy instance">
      {Array.from({ length: instances }, (_, i) => <li key={i}>
        <Icon name="cpu" size={17} /> EC2 {i + 1}<small>≈ {perInstance} req/s</small>
      </li>)}
    </ul>
    <div aria-live="polite">
      <Metrics items={[['Healthy instances', `${instances} / ${maxInstances}`], ['Served', `${served} req/s`], ['Unserved', `${shortfall} req/s`]]} />
      {shortfall > 0 && <Note tone="warn">The group is at its maximum; some requests exceed total capacity.</Note>}
    </div>
    <Note>Steady-state model: 2–{maxInstances} instances, an 80 req/s target and a 100 req/s capacity per instance. Launch time, health checks and scale-in cooldowns are omitted.</Note>
  </Lab>;
}

const zones = ['AZ A', 'AZ B'] as const;

function AvailabilityLab() {
  const [failedZones, setFailedZones] = useState<string[]>([]);
  const demand = 300;
  const healthyZones = zones.length - failedZones.length;
  const served = Math.min(demand, healthyZones * 2 * capacityPerInstance);

  function toggleZone(zone: string) {
    setFailedZones((failed) => failed.includes(zone) ? failed.filter((item) => item !== zone) : [...failed, zone]);
  }

  return <Lab index={2} intro="Take one or both zones offline to see what the load balancer can still serve. Each zone starts with two EC2 targets.">
    <div className="pg-actions">
      {zones.map((zone) => <FormControlLabel key={zone}
        control={<Switch checked={failedZones.includes(zone)} onChange={() => toggleZone(zone)} />} label={`Fail ${zone}`} />)}
      <Button disabled={failedZones.length === 0} onClick={() => setFailedZones([])}>Restore all zones</Button>
    </div>
    <Flow label="Clients route to the healthy zones shown below" nodes={[
      { name: 'Clients', detail: `${demand} req/s offered`, icon: 'send' },
      { name: 'Multi-AZ load balancer', detail: `${healthyZones} of 2 zones have healthy targets`, tone: healthyZones ? 'live' : 'bad' },
    ]} />
    <ul className="pg-branches" aria-label="Load balancer target zones">
      {zones.map((zone) => {
        const offline = failedZones.includes(zone);
        const zoneTraffic = offline ? 0 : served / healthyZones;
        return <li key={zone} className="pg-node" data-tone={offline ? 'bad' : 'good'}>
          <Icon name="cpu" size={19} />
          <strong>{zone}: {offline ? 'Offline' : 'Healthy'}</strong>
          <small>{offline ? 'No healthy targets' : '2 healthy EC2 targets'} · {zoneTraffic} req/s served</small>
        </li>;
      })}
    </ul>
    <div aria-live="polite">
      <Metrics items={[['Healthy zones', healthyZones], ['Served', `${served} req/s`], ['Unserved', `${demand - served} req/s`]]} />
      <Note tone={served < demand ? 'warn' : 'good'}>{healthyZones === 2 ? 'Traffic is shared across both zones.' :
        healthyZones === 1 ? 'The load balancer sends traffic to the surviving zone, but it does not have enough spare capacity for every request.' :
          'No healthy zone remains in this model, so the workload cannot serve requests.'}</Note>
    </div>
    <p className="muted">This is the outcome after health detection. Recovery and replacement capacity are not instantaneous.</p>
  </Lab>;
}

type Question<T extends string> = { prompt: string; answer: T; why: string };

function ScenarioGame<T extends string>({ label, questions, options }: {
  label: string; questions: readonly Question<T>[]; options: readonly Choice<T>[];
}) {
  const [answers, setAnswers] = useState<T[]>([]);
  const [selected, setSelected] = useState<T>();
  const [review, setReview] = useState(false);
  const finished = answers.length === questions.length && !review;
  const position = answers.length - Number(review);
  const question = questions[position];
  const score = answers.filter((answer, i) => answer === questions[i].answer).length;

  return <div className="pg-quiz">
    <div className="pg-quiz-head">
      <Chip size="small" variant="outlined" label={finished ? 'Game complete' : `Scenario ${position + 1} of ${questions.length}`} />
      <span role="status">Score: {score} / {answers.length} checked</span>
    </div>
    {finished ? <Note tone="good">Final score: {score} out of {questions.length}. Replay to practice the scenarios again.</Note> : <>
      <p className="pg-prompt">{question.prompt}</p>
      <Choices label={label} options={options} value={selected} onChange={setSelected} disabled={review} />
      <div role="status">
        {review && <Note tone={selected === question.answer ? 'good' : 'warn'}>
          <strong>{selected === question.answer ? 'Correct.' : 'Not quite.'}</strong>{' '}{question.why}
        </Note>}
      </div>
    </>}
    <div className="pg-actions">
      {!finished && (review ? <Button variant="contained" onClick={() => { setSelected(undefined); setReview(false); }}>
        {answers.length === questions.length ? 'See results' : 'Next scenario'}
      </Button> : <Button variant="contained" disabled={selected === undefined} onClick={() => {
        if (selected !== undefined) { setAnswers([...answers, selected]); setReview(true); }
      }}>Check answer</Button>)}
      <Button disabled={!answers.length && selected === undefined}
        onClick={() => { setAnswers([]); setSelected(undefined); setReview(false); }}>{finished ? 'Play again' : 'Restart'}</Button>
    </div>
  </div>;
}

const storageOptions = [
  { value: 's3', label: 'S3 Standard' }, { value: 'ebs', label: 'EBS' }, { value: 'efs', label: 'EFS' },
  { value: 'glacier', label: 'S3 Glacier Deep Archive' },
] as const;
const storageQuestions: Question<typeof storageOptions[number]['value']>[] = [
  { prompt: 'A marketplace stores listing photos as objects that buyers see throughout the day. What should hold the originals?', answer: 's3', why: 'S3 Standard is object storage designed for frequently accessed data. Use a private bucket and serve public photos through a CDN.' },
  { prompt: 'A database on one EC2 instance needs a persistent disk it can format and write to in blocks.', answer: 'ebs', why: 'EBS provides persistent block storage. The volume and its attached instance must be in the same Availability Zone.' },
  { prompt: 'Linux app servers in several zones must mount the same shared directory over NFS.', answer: 'efs', why: 'A Regional EFS file system supplies shared NFS access across Availability Zones.' },
  { prompt: 'Compliance records are retained for seven years. Restores are very rare, and a wait of up to 48 hours is acceptable.', answer: 'glacier', why: 'S3 Glacier Deep Archive fits long-term object retention with infrequent, slow retrieval. Minimum storage duration and retrieval charges apply.' },
];
const iamOptions = [
  { value: 'user', label: 'User' }, { value: 'group', label: 'Group' },
  { value: 'role', label: 'Role' }, { value: 'policy', label: 'Policy' },
] as const;
const iamQuestions: Question<typeof iamOptions[number]['value']>[] = [
  { prompt: 'EC2 needs temporary credentials to upload objects to a single bucket without a long-lived access key. What should the instance use?', answer: 'role', why: 'Use an IAM role via an instance profile. EC2 provides temporary credentials to the application.' },
  { prompt: 'In an account with existing IAM users, three help-desk users should inherit the same permissions as a collection.', answer: 'group', why: 'Attach permissions to an IAM group and add the three IAM users to it. A group is not an assumable identity.' },
  { prompt: 'You need a JSON document that allows only s3:GetObject on a specific bucket prefix.', answer: 'policy', why: 'A policy describes permissions. Grant only the actions and resources required, following least privilege.' },
  { prompt: 'In a legacy IAM setup, what represents a named identity in one account that can have its own credentials?', answer: 'user', why: 'That is an IAM user. Prefer federation or IAM Identity Center for human access rather than issuing long-lived IAM credentials.' },
];

function StorageLab() {
  return <Lab index={3} intro="Match the workload to object, block, file or archival storage.">
    <ScenarioGame label="Storage choices" questions={storageQuestions} options={storageOptions} />
  </Lab>;
}

function IamLab() {
  return <Lab index={4} intro="Choose the IAM building block that fits each permissions problem.">
    <ScenarioGame label="IAM building blocks" questions={iamQuestions} options={iamOptions} />
  </Lab>;
}

function usePlayback(length: number) {
  const [step, setStep] = useState(0);
  const playing = length > 0 && step < length;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setStep((current) => current === step ? current + 1 : current), 650);
    return () => window.clearTimeout(timer);
  }, [playing, step]);
  return { step, playing, start: () => setStep(0), finish: () => setStep(length) };
}

function Playback({ label, steps, step }: { label: string; steps: readonly NodeInfo[]; step: number }) {
  return <Flow label={label} nodes={steps.map((node, i) => ({
    ...node, tone: i === step ? 'live' : i < step ? node.tone ?? 'good' : 'idle',
  }))} />;
}

const messagingModes = [
  { value: 'sqs', label: 'SQS queue' }, { value: 'sns', label: 'SNS topic' }, { value: 'eventbridge', label: 'EventBridge bus' },
] as const;
type MessagingMode = typeof messagingModes[number]['value'];
const events = [
  { value: 'listed', label: 'Listing created' }, { value: 'sold', label: 'Motorcycle sold' },
  { value: 'edited', label: 'Draft edited' },
] as const;
const eventTargets = { listed: ['Search index'], sold: ['Sales analytics', 'Payout queue'], edited: [] };
type MessageRun = { steps: NodeInfo[]; result: string; targets?: string[]; queueChange?: number };
const messagingLesson = {
  sqs: 'SQS buffers work. A worker polls, processes a message and deletes it on success. A standard queue can redeliver and does not guarantee order.',
  sns: 'SNS pushes a copy to each matching subscription. Both subscriptions in this example are unfiltered.',
  eventbridge: 'EventBridge matches event fields against rules. Different events can reach different targets, or none.',
};

function MessagingDemo({ mode }: { mode: MessagingMode }) {
  const [run, setRun] = useState<MessageRun>();
  const [queued, setQueued] = useState(0);
  const [event, setEvent] = useState<typeof events[number]['value']>('listed');
  const { step, playing, start, finish } = usePlayback(run?.steps.length ?? 0);
  const queueChange = !playing ? run?.queueChange ?? 0 : 0;
  const messageCount = queued + queueChange;

  function play(next: MessageRun) {
    setQueued(messageCount);
    setRun(next);
    start();
  }

  function send() {
    if (mode === 'sqs') {
      play({
        steps: [{ name: 'Listing API', detail: 'Sends a thumbnail job', icon: 'send' }, { name: 'SQS queue', detail: 'Holds the job for a worker', icon: 'storage' }],
        result: 'Job queued. It waits until a worker polls.', queueChange: 1,
      });
    } else if (mode === 'sns') {
      play({
        steps: [{ name: 'Listing API', detail: 'Publishes a listing alert', icon: 'send' }, { name: 'SNS topic', detail: 'Fans out to both subscriptions', icon: 'network' }],
        result: 'The email subscription and the SQS subscription each received a copy.', targets: ['Seller email', 'Audit queue'],
      });
    } else {
      const targets = eventTargets[event];
      play({
        steps: [
          { name: 'Listing API', detail: events.find((item) => item.value === event)?.label ?? '', icon: 'send' },
          { name: 'EventBridge bus', detail: 'Receives a structured event', icon: 'network' },
          { name: 'Rules', detail: targets.length ? 'Matches the event type' : 'No rule matches this type', icon: 'settings', tone: targets.length ? 'good' : 'warn' },
        ],
        result: targets.length ? `Matching rules routed the event to: ${targets.join(', ')}.` : 'No rules matched. This event was not delivered to any target.',
        targets,
      });
    }
  }

  function poll() {
    play({
      steps: [
        { name: 'SQS queue', detail: 'Returns a message to the polling worker', icon: 'storage' },
        { name: 'Thumbnail worker', detail: 'Processes it while it is hidden from other workers', icon: 'cpu' },
        { name: 'Delete message', detail: 'Worker acknowledges successful processing', icon: 'check' },
      ],
      result: 'One job processed and deleted.', queueChange: -1,
    });
  }

  return <>
    <Note>{messagingLesson[mode]}</Note>
    {mode === 'eventbridge' && <Choices label="Event to publish" options={events} value={event} onChange={setEvent} disabled={playing} />}
    <div className="pg-actions">
      <Button variant="contained" disabled={playing} onClick={send}>{mode === 'sqs' ? 'Enqueue job' : mode === 'sns' ? 'Publish notification' : 'Publish event'}</Button>
      {mode === 'sqs' && <Button variant="outlined" disabled={playing || messageCount === 0} onClick={poll}>Poll and process one</Button>}
      {playing && <Button onClick={finish}>Skip animation</Button>}
    </div>
    {run && <Playback label="Message delivery path" steps={run.steps} step={step} />}
    {run?.targets && run.targets.length > 0 && <ul className="pg-branches" aria-label="Message destinations">
      {run.targets.map((target) => <li key={target} className="pg-node" data-tone={playing ? 'idle' : 'good'}>
        <Icon name="send" size={19} /><strong>{target}</strong><small>{playing ? 'Waiting for delivery' : 'Received a copy'}</small>
      </li>)}
    </ul>}
    <div role="status">
      {mode === 'sqs' && <Metrics items={[[playing && run?.queueChange === -1 ? 'Pending, including in flight' : 'Jobs waiting', messageCount]]} />}
      {run && <Note tone={playing ? 'live' : run.targets?.length === 0 ? 'warn' : 'good'}>{playing ? `${run.steps[step].name}: ${run.steps[step].detail}` : run.result}</Note>}
    </div>
  </>;
}

function MessagingLab() {
  const [mode, setMode] = useState<MessagingMode>('sqs');
  return <Lab index={5} intro="Run the same marketplace through three messaging patterns: pull from a queue, push from a topic, or route by event rules. Switching services resets the demo.">
    <Choices label="Messaging service" options={messagingModes} value={mode} onChange={setMode} />
    <MessagingDemo key={mode} mode={mode} />
  </Lab>;
}

const packetPaths = [
  { value: 'public', label: 'Internet → public EC2' },
  { value: 'outbound', label: 'Private EC2 → internet' },
  { value: 'private', label: 'Internet → private EC2' },
] as const;
type PacketPath = typeof packetPaths[number]['value'];
type PacketCheck = NodeInfo & { pass: boolean };
type VpcOptions = {
  publicRoute: boolean; publicIp: boolean; inboundSg: boolean; publicReturnAcl: boolean;
  natRoute: boolean; outboundSg: boolean; privateReturnAcl: boolean;
};
const vpcDefaults: VpcOptions = {
  publicRoute: true, publicIp: true, inboundSg: true, publicReturnAcl: true,
  natRoute: true, outboundSg: true, privateReturnAcl: true,
};

function packetChecks(path: PacketPath, config: VpcOptions): PacketCheck[] {
  if (path === 'private') return [
    { name: 'Internet client', detail: 'Initiates a new IPv4 HTTPS connection.', icon: 'send', pass: true },
    { name: 'Private EC2', detail: 'There is no public IP or public entry point for this instance. A NAT gateway only returns traffic for connections initiated from inside.', icon: 'cpu', pass: false },
  ];
  if (path === 'public') return [
    { name: 'Internet client', detail: 'Sends HTTPS to the instance’s public IPv4 address, if assigned.', icon: 'send', pass: true },
    { name: 'Internet gateway (IGW)', detail: config.publicIp ? 'Maps the public IPv4 address to the instance’s private IPv4 address.' : 'The instance has no public IPv4 address to map.', pass: config.publicIp },
    { name: 'Public subnet route', detail: config.publicRoute ? 'The default route to the IGW makes this a public subnet and provides a path back to the client.' : 'No default route points to the IGW. The subnet is not public and the instance does not have two-way internet connectivity.', pass: config.publicRoute },
    { name: 'Public subnet ACL', detail: 'The inbound rule allows TCP 443 to the subnet.', icon: 'shield', pass: true },
    { name: 'EC2 security group', detail: config.inboundSg ? 'The inbound rule allows HTTPS from this client.' : 'No inbound rule allows this client to connect on TCP 443.', icon: 'shield', pass: config.inboundSg },
    { name: 'HTTPS response', detail: 'The stateful security group allows return traffic without an outbound response rule.', icon: 'cpu', pass: true },
    { name: 'Outbound subnet ACL', detail: config.publicReturnAcl ? 'The stateless ACL allows the response to the client’s ephemeral port.' : 'The outbound ACL blocks the response to the client’s ephemeral port.', icon: 'shield', pass: config.publicReturnAcl },
    { name: 'Client receives response', detail: 'The reply travels via the IGW back to the client.', icon: 'check', pass: true },
  ];
  return [
    { name: 'Private EC2', detail: 'Initiates outbound IPv4 HTTPS without a public IP.', icon: 'cpu', pass: true },
    { name: 'EC2 security group', detail: config.outboundSg ? 'Outbound TCP 443 is allowed.' : 'The security group does not allow outbound TCP 443.', icon: 'shield', pass: config.outboundSg },
    { name: 'Private subnet ACL', detail: 'The outbound rule allows TCP 443.', icon: 'shield', pass: true },
    { name: 'Private default route', detail: config.natRoute ? 'The route table sends 0.0.0.0/0 to the public NAT gateway.' : 'There is no default route to the NAT gateway.', pass: config.natRoute },
    { name: 'Public NAT gateway', detail: 'Translates the source and tracks the connection. A NAT gateway does not have a security group.', pass: true },
    { name: 'Internet gateway (IGW)', detail: config.publicRoute ? 'The NAT subnet routes to the IGW, which maps the source to the NAT gateway’s Elastic IP.' : 'The NAT gateway’s subnet lacks its default route to the IGW.', pass: config.publicRoute },
    { name: 'Return through NAT', detail: 'The internet server replies through the IGW. The NAT gateway reverses the translation.', pass: true },
    { name: 'Inbound subnet ACL', detail: config.privateReturnAcl ? 'The stateless ACL allows the response to the private client’s ephemeral port.' : 'The private subnet ACL blocks the reply to the client’s ephemeral port.', icon: 'shield', pass: config.privateReturnAcl },
    { name: 'EC2 receives response', detail: 'The stateful security group admits the response without an inbound rule for it.', icon: 'check', pass: true },
  ];
}

function VpcLab() {
  const [path, setPath] = useState<PacketPath>('public');
  const [config, setConfig] = useState(vpcDefaults);
  const [traced, setTraced] = useState(false);
  const checks = packetChecks(path, config);
  const firstBlock = checks.findIndex((check) => !check.pass);
  const controls: { name: keyof VpcOptions; label: string }[] = path === 'private' ? [] : [
    { name: 'publicRoute', label: 'Public subnet has 0.0.0.0/0 → IGW' },
    ...(path === 'public' ? [
      { name: 'publicIp', label: 'Public EC2 has a public IPv4 address' },
      { name: 'inboundSg', label: 'EC2 security group allows inbound HTTPS' },
    ] as const : [
      { name: 'natRoute', label: 'Private subnet has 0.0.0.0/0 → NAT gateway' },
      { name: 'outboundSg', label: 'EC2 security group allows outbound HTTPS' },
    ] as const),
    { name: path === 'public' ? 'publicReturnAcl' : 'privateReturnAcl', label: `${path === 'public' ? 'Public' : 'Private'} subnet ACL allows return traffic to ephemeral ports` },
  ];

  return <Lab index={6} intro="Choose an IPv4 connection, change a route or filter, and trace the HTTPS request and reply.">
    <Choices label="Packet path" options={packetPaths} value={path} onChange={(value) => { setPath(value); setTraced(false); }} />
    {controls.length > 0 && <fieldset className="pg-controls">
      <legend>Packet path settings</legend>
      {controls.map(({ name, label }) => <FormControlLabel key={name}
        control={<Switch checked={config[name]} onChange={(_, checked) => {
          setConfig((current) => ({ ...current, [name]: checked }));
          setTraced(false);
        }} />} label={label} />)}
    </fieldset>}
    <div className="pg-actions">
      <Button variant="contained" onClick={() => setTraced(true)}>Trace packet</Button>
      <Button onClick={() => { setConfig(vpcDefaults); setTraced(false); }}>Reset rules</Button>
    </div>
    <div role="status">
      {traced && <Note tone={firstBlock === -1 ? 'good' : 'warn'}>{firstBlock === -1 ? 'Connection succeeds: both the request and response can pass.' : `Connection blocked at ${checks[firstBlock].name}. ${checks[firstBlock].detail}`}</Note>}
    </div>
    <ol className="pg-trace" aria-label="Packet trace steps in order">
      {checks.map(({ name, detail, icon = 'network' }, index) => {
        const status = !traced ? 'Ready' : firstBlock === index ? 'Blocked' : firstBlock >= 0 && index > firstBlock ? 'Not reached' : 'Passed';
        const tone = status === 'Blocked' ? 'bad' : status === 'Passed' ? 'good' : 'idle';
        return <li key={name} data-tone={tone}>
          <span className="pg-emblem"><Icon name={icon} size={16} /></span>
          <div><strong>{name}</strong><p>{status === 'Not reached' || !traced ? '' : detail}</p></div>
          <span className="pg-trace-status">{status}</span>
        </li>;
      })}
    </ol>
    <Note>Route tables select a path. Security groups are stateful allow rules at network interfaces; subnet network ACLs are stateless and evaluate both directions. The IGW is attached. For outbound traffic, the NAT gateway sits in the public subnet and its subnet ACL permits both directions. This trace models connectivity, not literal inspection order.</Note>
  </Lab>;
}

const monthlyHours = 730;
const purchasingModels = [
  { value: 'on-demand', label: 'On-Demand', cents: 10, committed: false, note: 'Pay for active instance-hours with no term commitment.' },
  { value: 'savings-plan', label: 'Compute Savings Plan', cents: 7, committed: true, note: 'Commit to eligible compute spend in USD per hour for a 1- or 3-year term. In this example the whole hourly commitment applies to this workload.' },
  { value: 'reserved', label: 'Standard Reserved Instance', cents: 6, committed: true, note: 'A billing discount for matching EC2 usage over a 1- or 3-year term. The effective hourly rate includes any upfront cost. Regional RIs do not reserve capacity; zonal RIs do.' },
  { value: 'spot', label: 'Spot', cents: 3, committed: false, note: 'Use spare EC2 capacity at a variable price. AWS can interrupt the instance; the example rate assumes capacity is available throughout.' },
] as const;
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function CostLab() {
  const [hours, setHours] = useState(360);
  const [instances, setInstances] = useState(2);
  const [model, setModel] = useState<typeof purchasingModels[number]['value']>('on-demand');
  const selected = purchasingModels.find((item) => item.value === model) ?? purchasingModels[0];
  const billedHours = (selected.committed ? monthlyHours : hours) * instances;
  const total = billedHours * selected.cents / 100;
  const onDemand = hours * instances * purchasingModels[0].cents / 100;
  const difference = Math.round((total - onDemand) * 100) / 100;

  return <Lab index={7} intro="Compare illustrative EC2 purchasing models. Change utilization to see when paying for a full-month commitment costs more than paying as you go.">
    <div className="pg-ranges">
      <Range label="Runtime per instance" value={hours} onChange={setHours} max={monthlyHours} step={10} unit="h/month" />
      <Range label="Identical instances" value={instances} onChange={setInstances} min={1} max={10} unit="instances" />
    </div>
    <Choices label="Purchasing model" options={purchasingModels} value={model} onChange={setModel} />
    <div aria-live="polite">
      <Metrics items={[
        ['Billed instance-hours', billedHours.toLocaleString('en-IN')],
        ['Monthly compute', usd.format(total)],
        ['Compared with On-Demand', difference === 0 ? 'Same' : `${usd.format(Math.abs(difference))} ${difference < 0 ? 'less' : 'more'}`],
      ]} />
      <Note tone={model === 'spot' ? 'warn' : undefined}>{selected.label}: {selected.note}</Note>
    </div>
    <div className="pg-table-wrap">
      <table className="pg-table">
        <caption>Compare this workload across all purchasing models</caption>
        <thead><tr><th scope="col">Model</th><th scope="col">Example rate / hour</th><th scope="col">Monthly total (USD)</th></tr></thead>
        <tbody>{purchasingModels.map((item) => <tr key={item.value} data-selected={model === item.value}>
          <th scope="row">{item.label}{model === item.value && ' (selected)'}</th>
          <td>{usd.format(item.cents / 100)}</td><td>{usd.format((item.committed ? monthlyHours : hours) * instances * item.cents / 100)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="muted">Fixed example rates, not AWS quotes. A commitment covers all 730 hours per instance in this simplified month. Storage, network transfer, taxes and other charges are excluded.</p>
  </Lab>;
}

const viewerLocations = [
  { value: 'mumbai', label: 'Mumbai', edge: 'Mumbai edge cache', hitMs: 18, missMs: 185 },
  { value: 'chennai', label: 'Chennai', edge: 'Chennai edge cache', hitMs: 24, missMs: 205 },
] as const;
const cacheObjects = [
  { value: 'photo', label: 'Listing photo' }, { value: 'catalog', label: 'Bike catalog' },
] as const;
type CdnRun = { hit: boolean; latency: number; steps: NodeInfo[] };

function CdnLab() {
  const [city, setCity] = useState<typeof viewerLocations[number]['value']>('mumbai');
  const [object, setObject] = useState<typeof cacheObjects[number]['value']>('photo');
  const [cache, setCache] = useState<Record<string, boolean>>({});
  const [run, setRun] = useState<CdnRun>();
  const { step, playing, start, finish } = usePlayback(run?.steps.length ?? 0);
  const viewer = viewerLocations.find((item) => item.value === city) ?? viewerLocations[0];
  const cacheKey = `${city}/${object}`;
  const cached = Boolean(cache[cacheKey]);

  function requestObject() {
    const steps: NodeInfo[] = [
      { name: `${viewer.label} viewer`, detail: 'Requests the selected object', icon: 'send' },
      { name: viewer.edge, detail: cached ? 'HIT: finds a fresh cached copy' : 'MISS: no fresh cached copy', icon: 'bolt', tone: cached ? 'good' : 'warn' },
    ];
    if (!cached) steps.push(
      { name: 'S3 origin in Frankfurt', detail: 'Returns the object to CloudFront', icon: 'storage' },
      { name: 'CloudFront fills the cache', detail: 'Stores a fresh copy at the simulated edge', icon: 'bolt' },
    );
    steps.push({ name: 'Response to viewer', detail: cached ? 'CloudFront serves the cached object without contacting the origin' : 'CloudFront forwards the origin’s response', icon: 'check' });
    setRun({ hit: cached, latency: cached ? viewer.hitMs : viewer.missMs, steps });
    if (!cached) setCache((previous) => ({ ...previous, [cacheKey]: true }));
    start();
  }

  function expire() {
    setCache((previous) => ({ ...previous, [cacheKey]: false }));
    setRun(undefined);
  }

  return <Lab index={8} intro="Request an object from India. The first request to an empty CloudFront edge cache goes to the origin; a repeat request can stay at the edge.">
    <Choices label="Viewer location in India" options={viewerLocations} value={city} disabled={playing}
      onChange={(value) => { if (value !== city) { setCity(value); setRun(undefined); } }} />
    <Choices label="Object to request" options={cacheObjects} value={object} disabled={playing}
      onChange={(value) => { if (value !== object) { setObject(value); setRun(undefined); } }} />
    <div className="pg-actions">
      <Button variant="contained" disabled={playing} onClick={requestObject}>Request object</Button>
      <Button variant="outlined" disabled={playing || !cached} onClick={expire}>Expire this cached object</Button>
      {playing && <Button onClick={finish}>Skip animation</Button>}
    </div>
    {run && <Playback label="CloudFront request and response path" steps={run.steps} step={step} />}
    <div role="status">
      {playing && run && <Note tone="live">{run.steps[step].name}: {run.steps[step].detail}.</Note>}
      {!playing && <Metrics items={[
        ['Selected edge cache', cached ? 'Fresh copy' : 'No fresh copy'],
        ['Latest request', run ? run.hit ? 'HIT' : 'MISS' : 'Not run'],
        ['Illustrative latency', run ? `${run.latency} ms` : '—'],
      ]} />}
    </div>
    <Note>Each simulated edge and object has its own cache entry. Try the same object twice, then expire it or switch cities. Real edge selection and cache keys depend on CloudFront and its configuration; intermediate caches, browser caching and automatic TTLs are omitted.</Note>
  </Lab>;
}

const marketLanes = [
  { id: 'frontend', title: 'Find the marketplace', path: true, nodes: [
    { id: 'route-53', name: 'Amazon Route 53', icon: 'network', detail: 'DNS resolves the storefront and media hostnames to their separate endpoints.' },
    { id: 'amplify', name: 'AWS Amplify Hosting', icon: 'cloud', detail: 'Deploys the React / Next.js storefront for browsing and posting motorcycles.' },
  ] },
  { id: 'media', title: 'Load listing photos', path: true, nodes: [
    { id: 'cloudfront', name: 'Amazon CloudFront', icon: 'bolt', detail: 'Caches public listing photos close to buyers. Cache misses go to the origin.' },
    { id: 's3', name: 'Amazon S3', icon: 'storage', detail: 'Holds the original images in a private bucket. CloudFront uses Origin Access Control to read them.' },
  ] },
  { id: 'listing', title: 'Sign in and manage a listing', path: true, nodes: [
    { id: 'cognito', name: 'Amazon Cognito', icon: 'shield', detail: 'Signs in buyers and sellers. The browser sends the Cognito access token with its API request.' },
    { id: 'api-gateway', name: 'Amazon API Gateway', icon: 'network', detail: 'An HTTP API validates the JWT and sends valid requests via a VPC link to an internal load balancer.' },
    { id: 'ec2', name: 'Amazon EC2', icon: 'cpu', detail: 'Runs the Node.js / Express API on private targets behind the load balancer across two AZs.' },
    { id: 'rds', name: 'Amazon RDS', icon: 'storage', detail: 'Multi-AZ PostgreSQL stores listings and orders. Only the API’s security group can connect to the database.' },
  ] },
  { id: 'jobs', title: 'Send a sale confirmation', path: true, nodes: [
    { id: 'sqs', name: 'Amazon SQS', icon: 'send', detail: 'The API enqueues a confirmation job; a worker polls and processes it independently of the web request.' },
    { id: 'ses', name: 'Amazon SES', icon: 'send', detail: 'The worker sends a transactional email through SES, then acknowledges the queue message.' },
  ] },
  { id: 'operations', title: 'Protect and operate the marketplace', path: false, nodes: [
    { id: 'waf', name: 'AWS WAF', icon: 'shield', detail: 'Filters HTTP requests at the CloudFront media distribution using web ACL rules.' },
    { id: 'cloudwatch', name: 'Amazon CloudWatch', icon: 'eye', detail: 'Tracks API errors, worker logs and growing queue depth with metrics and alarms.' },
    { id: 'backup', name: 'AWS Backup', icon: 'storage', detail: 'Schedules RDS backups; operators test restores to verify recovery.' },
    { id: 'budgets', name: 'AWS Budgets', icon: 'chart', detail: 'Alerts operators when actual or forecasted spend crosses a threshold; an alert is not a spending cap.' },
  ] },
] as const;

function Marketplace() {
  return <section className="panel pg-lab pg-market" id="marketplace" aria-labelledby="marketplace-title" tabIndex={-1}>
    <header className="pg-lab-heading">
      <span className="pg-emblem"><Icon name="city" /></span>
      <div>
        <p className="eyebrow">Reference architecture / Motorcycle marketplace</p>
        <h2 id="marketplace-title">From first browse to sold</h2>
        <p className="muted">Follow a buyer loading a listing or a seller closing a sale. Open any service to learn what it does in this hypothetical design.</p>
      </div>
    </header>
    <div className="pg-body pg-market-lanes">
      {marketLanes.map(({ id, title, path, nodes }) => <section key={id} className="pg-lane" aria-labelledby={`market-${id}`}>
        <h3 id={`market-${id}`}>{title}</h3>
        {path ? <ol className="pg-architecture pg-architecture-path">
          {nodes.map(({ id: serviceId, name, icon, detail }, index) => <li key={serviceId}>
            {index > 0 && <span className="pg-connector"><Icon name="arrow" size={16} /></span>}
            <ServiceCard id={serviceId} name={name} icon={icon} detail={detail} />
          </li>)}
        </ol> : <ul className="pg-architecture">
          {nodes.map(({ id: serviceId, name, icon, detail }) => <li key={serviceId}>
            <ServiceCard id={serviceId} name={name} icon={icon} detail={detail} />
          </li>)}
        </ul>}
      </section>)}
    </div>
  </section>;
}

function ServiceCard({ id, name, icon, detail }: { id: string; name: string; icon: string; detail: string }) {
  return <div className="pg-service">
    <Icon name={icon} size={19} />
    <Go to={paths.entry(id)}>{name}</Go>
    <p>{detail}</p>
  </div>;
}

function jumpToLab(id: string) {
  const section = document.getElementById(id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView();
}

export function Playground() {
  return <div className="stack pg">
    <PageTitle eyebrow="AWS Visual Academy / Interactive labs" title="Architecture playground"
      lead="Change one thing at a time and see how AWS architectures respond. These examples run in your browser and never provision resources." />
    <nav className="panel pg-index" aria-label="Jump to a playground lab">
      <p className="eyebrow">Choose an experiment</p>
      <ul>
        {labs.map(({ id, title, icon }, index) => <li key={id}>
          <Button className="pg-jump" onClick={() => jumpToLab(id)}>
            <span className="pg-index-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <Icon name={icon} size={18} /><span>{title}</span>
          </Button>
        </li>)}
        <li className="pg-index-market"><Button className="pg-jump" onClick={() => jumpToLab('marketplace')}>
          <Icon name="city" size={18} /><span>Motorcycle marketplace</span>
        </Button></li>
      </ul>
    </nav>
    <ResponsibilityLab />
    <ScalingLab />
    <AvailabilityLab />
    <StorageLab />
    <IamLab />
    <MessagingLab />
    <VpcLab />
    <CostLab />
    <CdnLab />
    <Marketplace />
  </div>;
}
