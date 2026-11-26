import { buildQuestions, mapToTasks } from '../data/bank';
import { aifAuthoredQuestions, aifEntries } from '../data/aif';
import type { Certification } from './types';

const guideUrl = 'https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/';

/** Shared knowledge-base lessons that AIF-C01 also tests, mapped to its task outline. */
const reused = mapToTasks({
  '1.2': ['sagemaker-ai', 'comprehend', 'lex', 'polly', 'transcribe', 'translate', 'rekognition', 'textract', 'ai-ml-selection'],
  '1.3': ['quick', 's3', 'glue', 'emr', 'redshift'],
  '2.3': ['ec2', 'lambda', 'ecs', 'eks', 'cloudfront', 'dynamodb', 'budgets', 'cost-explorer'],
  '3.1': ['opensearch', 'aurora', 'neptune', 'rds', 'documentdb', 'elasticache'],
  '4.1': ['sustainability-pillar'],
  '5.1': ['iam', 'least-privilege', 'kms', 'encryption-options', 'macie', 'privatelink', 'shared-responsibility', 'secrets-manager', 'vpc'],
  '5.2': ['config', 'inspector', 'artifact', 'cloudtrail', 'cloudwatch', 'trusted-advisor', 'well-architected-tool', 'glacier', 'compliance-evidence', 'security-telemetry'],
});
const entries = [...aifEntries, ...reused];

export const aifC01: Certification = {
  id: 'aif-c01',
  code: 'AIF-C01',
  provider: 'AWS',
  name: 'AWS Certified AI Practitioner',
  shortName: 'AI Practitioner',
  level: 'Foundational',
  summary: 'The foundational AWS certification for AI. It checks that you understand AI, ML and generative AI concepts, can match AWS AI services to business problems, and can use them responsibly and securely, without building models yourself.',
  exam: { questions: 65, minutes: 90, passingScore: '700 / 1000', cost: 'USD 100', format: 'Multiple choice and multiple response' },
  guideUrl,
  guideVersion: '1.2',
  taskUrl: (task) => `${guideUrl}ai-practitioner-01-domain${task.split('.')[0]}.html#ai-practitioner-01-task${task}`,
  domains: [
    { id: 1, title: 'Fundamentals of AI and ML', weight: 20, glyph: 'flask', summary: 'AI, ML and deep learning terms, learning types, inference options, practical use cases, and the ML lifecycle and MLOps.', tasks: [{ id: '1.1', title: 'Explain basic AI concepts and terminologies.' }, { id: '1.2', title: 'Identify practical use cases for AI.' }, { id: '1.3', title: 'Describe the AI/ML development lifecycle.' }] },
    { id: 2, title: 'Fundamentals of GenAI', weight: 24, glyph: 'bolt', summary: 'Tokens, embeddings, transformers and foundation models, agentic AI, GenAI strengths and limits, and AWS GenAI services and costs.', tasks: [{ id: '2.1', title: 'Explain the basic concepts of generative AI (GenAI).' }, { id: '2.2', title: 'Understand the capabilities and limitations of GenAI for solving business problems.' }, { id: '2.3', title: 'Describe AWS infrastructure and technologies for building GenAI applications.' }] },
    { id: 3, title: 'Applications of Foundation Models', weight: 28, glyph: 'stack', summary: 'Choosing models, inference parameters, RAG and vector stores, prompt engineering, fine-tuning and evaluating FM performance.', tasks: [{ id: '3.1', title: 'Describe design considerations for applications that use foundation models (FMs).' }, { id: '3.2', title: 'Choose effective prompt engineering techniques.' }, { id: '3.3', title: 'Describe the training and fine-tuning process for FMs.' }, { id: '3.4', title: 'Describe methods to evaluate FM performance.' }] },
    { id: 4, title: 'Guidelines for Responsible AI', weight: 14, glyph: 'target', summary: 'Fairness, bias and variance, safety and veracity, legal risks, dataset quality, and transparent, explainable models.', tasks: [{ id: '4.1', title: 'Explain the development of AI systems that are responsible.' }, { id: '4.2', title: 'Recognize the importance of transparent and explainable models.' }] },
    { id: 5, title: 'Security, Compliance & Governance for AI', weight: 14, glyph: 'shield', summary: 'Securing AI systems, prompt injection and data leakage, grounding against hallucinations, data governance and compliance services.', tasks: [{ id: '5.1', title: 'Explain methods to secure AI systems.' }, { id: '5.2', title: 'Recognize governance and compliance regulations for AI systems.' }] },
  ],
  mock: { forms: 4, scored: 50, unscored: 15, minutes: 90, quota: { 1: 10, 2: 12, 3: 14, 4: 7, 5: 7 } },
  revisionPlans: [
    { minutes: 15, title: 'Emergency review', blocks: [['5 min', 'Customization ladder: prompt, RAG or fine-tune?', 'domain/3'], ['5 min', 'Responsible AI signals', 'domain/4'], ['5 min', 'Review your misses', 'practice?incorrect=1']] },
    { minutes: 30, title: 'High-priority review', blocks: [['10 min', 'GenAI building blocks', 'domain/2'], ['10 min', 'Service distinctions', '/compare'], ['10 min', 'Cards due today', 'flashcards']] },
    { minutes: 60, title: 'Comprehensive review', blocks: [['20 min', 'The GenAI Café tutorial', '/tutorials/genai-cafe'], ['15 min', 'Domain 3 practice', 'practice?domain=3'], ['10 min', 'Security and governance', 'domain/5'], ['15 min', 'Domain cheat sheets', 'cheat-sheets']] },
  ],
  cheatSheetTopics: {
    1: ['ai-family-tree', 'supervised-learning', 'unsupervised-learning', 'reinforcement-learning', 'regression', 'classification', 'clustering', 'batch-inference', 'real-time-inference', 'asynchronous-inference', 'serverless-inference', 'classification-metrics', 'mlops', 'when-not-to-use-ai', 'sagemaker-ai', 'comprehend'],
    2: ['tokens', 'chunking', 'embeddings', 'transformer-architecture', 'foundation-models', 'multimodal-models', 'diffusion-models', 'hallucinations', 'nondeterminism', 'token-based-pricing', 'model-context-protocol', 'bedrock', 'sagemaker-jumpstart', 'bedrock-provisioned-throughput', 'bedrock-agentcore', 'nova'],
    3: ['rag', 'bedrock-knowledge-bases', 'vector-databases', 'temperature', 'top-p-and-top-k', 'few-shot-prompting', 'chain-of-thought-prompting', 'prompt-injection', 'fine-tuning', 'continued-pre-training', 'model-distillation', 'customization-cost-ladder', 'rouge', 'bleu', 'bertscore', 'llm-as-a-judge'],
    4: ['responsible-ai', 'fairness', 'bias-variance-tradeoff', 'overfitting', 'underfitting', 'balanced-datasets', 'genai-legal-risks', 'bedrock-guardrails', 'sagemaker-clarify', 'augmented-ai', 'sagemaker-model-cards', 'subgroup-analysis', 'transparent-vs-opaque-models', 'interpretability-performance-tradeoff', 'human-centered-explainable-ai', 'responsible-model-selection'],
    5: ['genai-shared-responsibility', 'iam', 'macie', 'privatelink', 'kms', 'prompt-injection-defenses', 'data-leakage-prevention', 'grounding-techniques', 'hallucination-detection', 'data-lineage', 'agentcore-identity', 'agentcore-policy', 'cloudtrail', 'config', 'artifact', 'genai-security-scoping-matrix'],
  },
  entries,
  questions: buildQuestions(entries, aifAuthoredQuestions),
  excludedGames: ['responsibility', 'build'],
  tutorials: ['genai-cafe'],
};
