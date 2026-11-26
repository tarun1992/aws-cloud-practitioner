import { catalogue, questions } from '../data/bank';
import type { Certification } from './types';

const guideUrl = 'https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/';

export const clfC02: Certification = {
  id: 'clf-c02',
  code: 'CLF-C02',
  provider: 'AWS',
  name: 'AWS Certified Cloud Practitioner',
  shortName: 'Cloud Practitioner',
  level: 'Foundational',
  summary: 'The entry-level AWS certification. It checks that you can explain cloud value, the shared responsibility model, core AWS services, and pricing and support, without hands-on engineering experience.',
  exam: { questions: 65, minutes: 90, passingScore: '700 / 1000', cost: 'USD 100', format: 'Multiple choice and multiple response' },
  guideUrl,
  guideVersion: '1.3',
  taskUrl: (task) => `${guideUrl}cloud-practitioner-02-domain${task.split('.')[0]}.html#cloud-practitioner-02-task${task}`,
  domains: [
    { id: 1, title: 'Cloud Concepts', weight: 24, glyph: 'cloud', summary: 'Benefits of the AWS Cloud, Well-Architected design principles, migration strategies and cloud economics.' },
    { id: 2, title: 'Security & Compliance', weight: 30, glyph: 'shield', summary: 'The shared responsibility model, governance and compliance, IAM access management and security services.' },
    { id: 3, title: 'Technology & Services', weight: 34, glyph: 'stack', summary: 'Deployment methods, global infrastructure, and compute, database, network, storage, AI/ML and other core services.' },
    { id: 4, title: 'Billing, Pricing & Support', weight: 12, glyph: 'chart', summary: 'Pricing models, billing and cost management tools, technical resources and AWS Support plans.' },
  ],
  mock: { forms: 4, scored: 50, unscored: 15, minutes: 90, quota: { 1: 12, 2: 15, 3: 17, 4: 6 } },
  revisionPlans: [
    { minutes: 15, title: 'Emergency review', blocks: [['5 min', 'Security signals', '/compare/cloudwatch-cloudtrail-config'], ['5 min', 'Storage and compute clues', 'domain/3'], ['5 min', 'Review your misses', 'practice?incorrect=1']] },
    { minutes: 30, title: 'High-priority review', blocks: [['10 min', 'Identity and security', 'domain/2'], ['10 min', 'Service distinctions', '/compare'], ['10 min', 'Cards due today', 'flashcards']] },
    { minutes: 60, title: 'Comprehensive review', blocks: [['15 min', 'Core architecture exercises', '/playground'], ['15 min', 'Domains 2 and 3 practice', 'practice?domain=2'], ['15 min', 'Economics and support', 'domain/4'], ['15 min', 'Domain cheat sheets', 'cheat-sheets']] },
  ],
  cheatSheetTopics: {
    1: ['high-availability', 'fault-tolerance', 'disaster-recovery', 'scalability', 'elasticity', 'agility', 'well-architected-framework', 'cloud-adoption-framework', 'rightsizing-automation', 'licensing-models', 'migration-strategies', 'cloud-economics'],
    2: ['shared-responsibility', 'iam', 'iam-identity-center', 'cognito', 'kms', 'secrets-manager', 'artifact', 'cloudwatch', 'cloudtrail', 'config', 'waf', 'shield', 'guardduty', 'inspector', 'macie', 'detective'],
    3: ['ec2', 'lambda', 'fargate', 's3', 'ebs', 'efs', 'fsx', 'rds', 'aurora', 'dynamodb', 'route-53', 'cloudfront', 'sqs', 'sns', 'eventbridge', 'athena', 'glue'],
    4: ['reserved-instances', 'savings-plans', 'spot-instances', 'budgets', 'cost-explorer', 'pricing-calculator', 'cost-and-usage-reports', 'organizations', 'health-dashboard', 'support-basic', 'support-business-plus', 'support-enterprise', 'support-unified'],
  },
  entries: catalogue,
  questions,
};
