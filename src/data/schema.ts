// Content is authored against a certification's task outline ("<domain>.<task>"); the outline itself
// (domain titles, weights, guide URLs) lives in src/certifications so new exams need no schema change.
export type Domain = number;
export type Task = `${number}.${number}`;

export function entries(rows: string, category: string, task: Task, kind: 'service' | 'concept') {
  return rows.trim().split('\n').map((line) => {
    const [id, name, expansion, definition, detail, analogy, mnemonic, scenario, keywords, avoid, similar, doc] = line.trim().split('|');
    if (!doc || !similar || !avoid || !keywords || !scenario || !mnemonic || !analogy || !detail || !definition || !name || !id) {
      throw new Error(`Incomplete learning entry: ${id}`);
    }
    return {
      id, name, expansion, definition, detail, analogy, mnemonic, scenario, keywords: keywords.split(',').map((k) => k.trim()),
      avoid, similar: similar.split(',').map((s) => s.trim()), url: doc.startsWith('https://') ? doc : `https://aws.amazon.com/${doc}/`,
      task, kind, category, domain: Number(task.split('.')[0]) as Domain,
    };
  });
}
export type Entry = ReturnType<typeof entries>[number];

export type Question = {
  id: string;
  task: Task;
  domain: Domain;
  topic: string;
  difficulty: 'Core' | 'Applied' | 'Advanced';
  related: string[];
  prompt: string;
  options: { label: string; why: string }[];
  correct: number[];
  clues: string[];
  mnemonic: string;
};

export function authored(prefix: string, rows: string) {
  return rows.trim().split('\n').map((line, index): Question => {
    const [task, topic, difficulty, related, prompt, clues, mnemonic, ...answers] = line.trim().split('|');
    const options = answers.map((answer) => {
      const marker = answer.indexOf('~');
      if (marker < 1) throw new Error(`No explanation: ${prefix}-${index + 1}`);
      return { label: answer.slice(0, marker).replace(/^\+/, ''), why: answer.slice(marker + 1) };
    });
    const correct = answers.flatMap((answer, i) => answer.startsWith('+') ? [i] : []);
    if (!correct.length || options.length < (correct.length > 1 ? 5 : 4)) throw new Error(`Invalid options: ${prefix}-${index + 1}`);
    return {
      id: `${prefix}-${index + 1}`, task: task as Task, domain: Number(task.split('.')[0]) as Domain, topic,
      difficulty: difficulty === 'Advanced' ? 'Advanced' : difficulty === 'Core' ? 'Core' : 'Applied',
      related: related.split(',').filter(Boolean), prompt, options, correct, clues: clues.split(','), mnemonic,
    };
  });
}
