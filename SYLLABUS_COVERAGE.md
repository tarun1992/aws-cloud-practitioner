# AWS Certified Cloud Practitioner (CLF-C02) coverage

Audited 2026-11-26 against the [official exam guide][guide] and its [revision history][revisions] (latest listed version: 1.3, October 29, 2026). This maps the published outline, not the contents of live exams. AWS's concept and service lists are non-exhaustive and can change.

## How to use the matrix

Every backticked **academy ID** in an evidence column expands to three direct routes on [cloud-academy.pages.dev](https://cloud-academy.pages.dev/):

| Surface | Route pattern | Example |
|---|---|---|
| Lesson | `/services/{id}` or `/concepts/{id}` | [/concepts/shared-responsibility](https://cloud-academy.pages.dev/concepts/shared-responsibility/) |
| Flashcard | `/certifications/clf-c02/flashcards?card={id}` | [/certifications/clf-c02/flashcards?card=shared-responsibility](https://cloud-academy.pages.dev/certifications/clf-c02/flashcards?card=shared-responsibility) |
| Recall question | `/certifications/clf-c02/practice?question=recall-{id}` | [/certifications/clf-c02/practice?question=recall-shared-responsibility](https://cloud-academy.pages.dev/certifications/clf-c02/practice?question=recall-shared-responsibility) |

IDs are exact keys from [`concepts.ts`](src/data/concepts.ts) or [`services.ts`](src/data/services.ts). [`bank.ts`](src/data/bank.ts) generates one `recall-` question per key. A mapped entry teaches the point in its content; its flashcard and question are entry-level review, not a separate assessment of every clause. Applied questions are not counted. `K` and `S` are the guide's knowledge and skill bullets, numbered in source order within each task; the task headings map via their child rows. Bold **Partial** identifies the missing material; a name alone or a related service is not evidence that an example is taught. Otherwise the row has matching content at practitioner depth.

| Published scope | Entries audited | Mapped / partial / missing |
|---|---:|---|
| Domain 1 (24%) | 4 tasks · 6 K · 12 S | 4 / 0 / 0 tasks; 18 / 0 / 0 bullets |
| Domain 2 (30%) | 4 tasks · 10 K · 21 S | 4 / 0 / 0 tasks; 31 / 0 / 0 bullets |
| Domain 3 (34%) | 8 tasks · 21 K · 37 S | 8 / 0 / 0 tasks; 58 / 0 / 0 bullets |
| Domain 4 (12%) | 3 tasks · 10 K · 18 S | 3 / 0 / 0 tasks; 28 / 0 / 0 bullets |
| Technologies and concepts | 29 items | 29 / 0 / 0 |
| In-scope service list | 111 lines in 19 groups | 111 / 0 / 0 |
| Out-of-scope service list | 48 lines in 17 groups | Excluded, not gaps |

Across the four domains: **19 tasks, 47 knowledge bullets, and 88 skill bullets**. The matrix maps **197 academy IDs** (86 concepts and 111 services), including supplemental lessons. No individually named exam-guide example is missing from this audit, and every in-scope service has a dedicated lesson. S3 storage classes cover all eight current general-purpose and archive classes, including S3 Express One Zone. Only the niche S3 on Outposts class and the deprecated Reduced Redundancy Storage are left out.

## Domain 1 — Cloud concepts (24%)

Source: [AWS Domain 1][d1].

### 1.1 — Explain the value of AWS

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | AWS value: avoid lengthy procurement and match capacity and spend to demand | `agility`, `elasticity`, `cloud-economics` |
| S1 | Infrastructure benefits: deploy quickly and reach new markets worldwide | `agility` |
| S2 | Distinguish the benefits of high availability, elasticity, and agility. Contrast with fault tolerance and scalability so the terms aren't interchangeable. | `high-availability`, `elasticity`, `agility`, `fault-tolerance`, `scalability` |

### 1.2 — Recognize cloud design principles

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Purpose of the AWS Well-Architected Framework | `well-architected-framework` |
| S1 | Explain all six pillars: operational excellence, security, reliability, performance efficiency, cost optimization, sustainability | `operational-excellence-pillar`, `security-pillar`, `reliability-pillar`, `performance-efficiency-pillar`, `cost-optimization-pillar`, `sustainability-pillar` |
| S2 | Tell the pillars apart by the outcome being improved | `well-architected-framework`, `operational-excellence-pillar`, `security-pillar`, `reliability-pillar`, `performance-efficiency-pillar`, `cost-optimization-pillar`, `sustainability-pillar` |

### 1.3 — Explain adoption and choose migration approaches

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Cloud adoption planning and migration dispositions | `cloud-adoption-framework`, `migration-strategies` |
| K2 | Resources for discovery, assessment, tracking, and migration execution | `migration-toolkit`, `migration-evaluator`, `migration-hub`, `application-migration-service` |
| S1 | CAF perspectives and outcomes: lower business risk, better environmental/social/governance (ESG) performance, higher revenue, and more efficient operations | `cloud-adoption-framework` |
| S2 | Match strategy to workload, including database replication before cutover | `migration-strategies`, `migration-toolkit`, `database-migration` |

### 1.4 — Explain cloud economics

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Usage-based spending and total cost of ownership | `cloud-economics` |
| K2 | Where moving to cloud may reduce spending | `cloud-economics`, `rightsizing-automation` |
| S1 | Compare fixed commitments with variable usage costs | `cloud-economics` |
| S2 | Account for on-premises hardware, facilities, utilities, licenses, and staffing | `cloud-economics` |
| S3 | Compare Bring Your Own License (BYOL) and license-included prices | `licensing-models` |
| S4 | Match resource sizes to actual workload needs | `rightsizing-automation`, `compute-optimizer` |
| S5 | Explain how automation reduces manual work and makes operations repeatable | `rightsizing-automation`, `infrastructure-as-code` |
| S6 | Explain economies of scale and the resulting potential cost savings | `cloud-economics` |

## Domain 2 — Security and compliance (30%)

Source: [AWS Domain 2][d2].

### 2.1 — Assign AWS and customer security responsibilities

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | AWS shared responsibility model | `shared-responsibility` |
| S1 | Separate security **of** the cloud from security **in** the cloud | `shared-responsibility` |
| S2 | Customer duties: data, permissions, and secure configuration | `shared-responsibility`, `service-management-boundary` |
| S3 | AWS duties: facilities, hardware, and governing the infrastructure layer | `shared-responsibility` |
| S4 | Explain shared controls, with AWS and customer duties at different layers | `shared-controls`, `shared-responsibility` |
| S5 | Compare how duties shift across Amazon RDS, AWS Lambda, and Amazon EC2 | `service-management-boundary`, `rds`, `lambda`, `ec2` |

### 2.2 — Explain security, governance, and compliance fundamentals

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Governance and AWS compliance evidence, service scope, and customer duties | `compliance-evidence`, `security-telemetry` |
| K2 | Benefits of cloud security, including encryption | `encryption-options` |
| K3 | Where to capture and find security logs and records | `security-telemetry`, `cloudtrail`, `cloudwatch` |
| S1 | Obtain AWS compliance evidence through AWS Artifact | `compliance-evidence`, `artifact` |
| S2 | Use AWS Compliance information to check obligations by geography or industry | `compliance-evidence` |
| S3 | Distinguish Amazon Inspector, AWS Security Hub, Amazon GuardDuty, and AWS Shield as ways to help secure workloads | `security-findings`, `inspector`, `security-hub`, `guardduty`, `shield` |
| S4 | Distinguish encryption at rest from encryption in transit | `encryption-options`, `kms`, `acm` |
| S5 | Monitor with Amazon CloudWatch, audit with AWS CloudTrail and AWS Config, and report on access using IAM credential reports or Access Analyzer | `security-telemetry`, `cloudwatch`, `cloudtrail`, `config` |
| S6 | Check compliance requirements against the specific AWS services and Regions in use | `compliance-evidence` |

### 2.3 — Identify controls for managing access

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Identities and permissions, including AWS IAM | `iam`, `least-privilege` |
| K2 | Why the AWS account root user needs extra protection | `root-user-protection` |
| K3 | Grant only the permissions a workload or person needs | `least-privilege` |
| K4 | Workforce access with AWS IAM Identity Center | `iam-identity-center`, `temporary-federated-access` |
| S1 | Access keys, IAM password policies, and storing credentials with AWS Secrets Manager or Systems Manager Parameter Store | `credentials-secrets`, `secrets-manager`, `systems-manager` |
| S2 | Recognize MFA, IAM Identity Center, and cross-account IAM role sessions | `temporary-federated-access`, `iam-identity-center`, `root-user-protection` |
| S3 | Use IAM users, groups, custom and managed policies under least privilege | `least-privilege`, `iam` |
| S4 | Identify root-only operations and the centralized member-account caveat | `root-user-protection` |
| S5 | Protect root with MFA, no access keys, secured recovery, and delegated daily access | `root-user-protection` |
| S6 | Recognize federated identities and temporary access | `temporary-federated-access`, `iam-identity-center` |

### 2.4 — Find AWS security controls and resources

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | AWS-provided controls for threat protection and detection | `web-threat-controls`, `security-findings` |
| K2 | AWS sources for published security guidance | `security-help-resources` |
| S1 | Identify AWS WAF, AWS Firewall Manager, AWS Shield, and Amazon GuardDuty by purpose | `web-threat-controls`, `security-findings`, `waf`, `firewall-manager`, `shield`, `guardduty` |
| S2 | Find third-party security products in AWS Marketplace | `security-help-resources`, `marketplace` |
| S3 | Locate AWS Knowledge Center, AWS Security Center, and AWS Security Blog | `security-help-resources` |
| S4 | Use services such as AWS Trusted Advisor to identify eligible security issues | `security-help-resources`, `trusted-advisor` |

## Domain 3 — Cloud technology and services (34%)

Source: [AWS Domain 3][d3].

### 3.1 — Choose ways to deploy and operate workloads

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Provision and operate resources interactively, programmatically, or from templates | `infrastructure-as-code`, `cloudformation` |
| K2 | Access AWS services through the console, commands, or code | `infrastructure-as-code`, `management-console`, `cli` |
| K3 | Cloud, hybrid, and on-premises deployment models | `deployment-models` |
| S1 | Choose among APIs, SDKs, CLI, AWS Management Console, and infrastructure as code (IaC) | `infrastructure-as-code`, `cli`, `management-console`, `cloudformation` |
| S2 | Decide when an operation can be done once versus repeated consistently | `infrastructure-as-code` |
| S3 | Recognize cloud, hybrid, and on-premises designs | `deployment-models` |

### 3.2 — Explain the AWS global infrastructure

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Regions, Availability Zones (AZs), and edge locations | `regions-azs`, `edge-locations` |
| K2 | High availability despite routine failures | `high-availability`, `regions-azs` |
| K3 | Uses for multiple Regions | `multi-region` |
| K4 | Why edge locations improve proximity and delivery | `edge-locations`, `cloudfront` |
| S1 | Relate AZs to Regions and distinguish edge sites from both | `regions-azs`, `edge-locations` |
| S2 | Explain how separate AZs with healthy copies support high availability | `high-availability`, `regions-azs`, `load-balancing` |
| S3 | Explain independent AZs as protection against common single points of failure | `regions-azs` |
| S4 | Choose multiple Regions for disaster recovery, continuity, low user latency, or data sovereignty | `multi-region`, `disaster-recovery` |

### 3.3 — Select compute options

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | AWS compute options from virtual machines to managed containers and functions | `ec2`, `ec2-instance-families`, `compute-execution-models`; see also Compute, Containers, and Serverless below |
| S1 | Match EC2 instance families to bottlenecks, especially compute- and storage-optimized types | `ec2-instance-families` |
| S2 | Choose an orchestrator: Amazon ECS or Amazon EKS | `compute-execution-models`, `ecs`, `eks` |
| S3 | Distinguish serverless containers on AWS Fargate from AWS Lambda functions | `compute-execution-models`, `fargate`, `lambda` |
| S4 | Relate automatic scaling to elasticity | `elasticity`, `ec2-instance-families`, `auto-scaling` |
| S5 | Explain distribution and health-based routing with load balancers | `load-balancing` |

### 3.4 — Select database and migration services

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Main AWS database types and their common uses | `database-selection`; see Database below |
| K2 | Schema conversion, initial load, replication, and cutover | `database-migration` |
| S1 | Choose self-managed databases on EC2 or AWS-managed ones | `database-selection`, `ec2`, `rds` |
| S2 | Identify relational choices such as Amazon RDS and Amazon Aurora | `database-selection`, `rds`, `aurora` |
| S3 | Identify NoSQL choices such as Amazon DynamoDB | `database-selection`, `dynamodb` |
| S4 | Identify in-memory options such as Amazon ElastiCache | `database-selection`, `elasticache` |
| S5 | Distinguish AWS Database Migration Service (DMS) from AWS Schema Conversion Tool (SCT) | `database-migration`, `dms`, `sct` |

### 3.5 — Select network services and controls

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Network isolation, DNS, edge delivery, and hybrid connectivity | `vpc-connectivity`, `edge-locations`; see Networking and Content Delivery below |
| S1 | Identify VPC parts, including subnets and gateways | `vpc`, `vpc-connectivity`, `internet-gateway`, `nat-gateway` |
| S2 | Compare network ACLs and security groups; identify exposures with Amazon Inspector, which does not filter packets | `network-acls`, `security-groups`, `vpc-connectivity`, `inspector` |
| S3 | Recognize Amazon Route 53 as a DNS and domain service | `vpc-connectivity`, `route-53` |
| S4 | Choose AWS VPN or AWS Direct Connect for connectivity | `vpc-connectivity`, `vpn`, `site-to-site-vpn`, `client-vpn`, `direct-connect` |

### 3.6 — Select storage services

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Identify AWS object, block, file, hybrid, and data protection options | `s3-object-storage`, `block-file-hybrid-storage`, `storage-lifecycle-backup`; see Storage below |
| S1 | Identify use cases for object storage such as assets, logs, backups, and data lakes | `s3-object-storage`, `s3` |
| S2 | Compare S3 classes by access pattern, resiliency, latency, and retrieval. Eight classes are taught, including S3 Express One Zone. The [S3 reference][s3-classes] also lists the S3 Outposts class and Reduced Redundancy Storage (not recommended); both are outside practitioner scope. | `s3-standard`, `s3-express-one-zone`, `s3-standard-ia`, `s3-one-zone-ia`, `s3-intelligent-tiering`, `s3-glacier-instant`, `s3-glacier-flexible`, `s3-glacier-deep` |
| S3 | Compare persistent Amazon EBS volumes and host-local instance store | `block-file-hybrid-storage`, `ebs` |
| S4 | Identify file storage from Amazon EFS and Amazon FSx | `block-file-hybrid-storage`, `efs`, `fsx` |
| S5 | Recognize cached file access through AWS Storage Gateway | `block-file-hybrid-storage`, `storage-gateway` |
| S6 | Use lifecycle rules for transitions and expiration | `storage-lifecycle-backup`, `s3` |
| S7 | Use AWS Backup for centralized policies, retention, and supported restores | `storage-lifecycle-backup`, `backup` |

### 3.7 — Match AI/ML and analytics services to tasks

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | AWS AI/ML options for trained capabilities and custom builds | `ai-ml-selection`; see Machine Learning below |
| K2 | AWS analytics options from ingestion to reporting | `analytics-workflow`; see Analytics below |
| S1 | Explain Amazon SageMaker AI for ML development and Amazon Lex for conversational interfaces | `ai-ml-selection`, `sagemaker-ai`, `lex` |
| S2 | Match Amazon Athena, Amazon Kinesis, AWS Glue, and Amazon Quick to distinct analytics needs | `analytics-workflow`, `athena`, `kinesis`, `glue`, `quick` |

### 3.8 — Recognize services from the remaining named categories

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Integration through Amazon EventBridge, Amazon SNS, and Amazon SQS | `messaging-patterns`, `eventbridge`, `sns`, `sqs` |
| K2 | Business apps: Amazon Connect and Amazon SES | `business-applications-support`, `connect`, `ses` |
| K3 | Customer enablement through AWS Support | `business-applications-support`, `support` |
| K4 | Developer capabilities in AWS CodeBuild, AWS CodePipeline, and AWS X-Ray | `delivery-and-tracing`, `codebuild`, `codepipeline`, `x-ray` |
| K5 | End-user services: Amazon AppStream 2.0, Amazon WorkSpaces, and Amazon WorkSpaces Secure Browser | `end-user-streaming`, `appstream`, `workspaces`, `workspaces-secure-browser` |
| K6 | Frontend web and mobile tooling from AWS Amplify | `delivery-and-tracing`, `amplify` |
| K7 | IoT device connectivity and messaging with AWS IoT Core | `iot-device-messaging`, `iot-core` |
| S1 | Choose between queueing work, publishing alerts, and routing events | `messaging-patterns`, `sqs`, `sns`, `eventbridge` |
| S2 | Choose contact-center or email delivery for a business requirement | `business-applications-support`, `connect`, `ses` |
| S3 | Select help by case type and desired support level | `support`, `support-basic`, `support-business-plus`, `support-enterprise`, `support-unified` |
| S4 | Pick tools for build/test, delivery pipelines, and troubleshooting with traces | `delivery-and-tracing`, `codebuild`, `codepipeline`, `x-ray` |
| S5 | Recognize desktop, application, or browser output streamed from hosted environments | `end-user-streaming`, `workspaces`, `appstream`, `workspaces-secure-browser` |
| S6 | Recognize tooling to build web/mobile frontends and deploy web frontends | `delivery-and-tracing`, `amplify` |
| S7 | Identify the service that connects devices and manages identities, policies, and state | `iot-device-messaging`, `iot-core` |

## Domain 4 — Billing, pricing, and support (12%)

Source: [AWS Domain 4][d4].

### 4.1 — Compare pricing models

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Compute purchase models: On-Demand Instances, Reserved Instances, Spot Instances, Savings Plans, Dedicated Hosts, Dedicated Instances, Capacity Reservations | `on-demand-instances`, `reserved-instances`, `spot-instances`, `savings-plans`, `dedicated-tenancy`, `capacity-reservations` |
| K2 | Storage options and tiers, and what drives their costs | `storage-pricing`, `block-file-hybrid-storage`, `glacier` |
| S1 | Pick a purchase model for flexible use, a commitment, interruptible work, isolated hardware, or capacity assurance | `on-demand-instances`, `reserved-instances`, `spot-instances`, `savings-plans`, `dedicated-tenancy`, `capacity-reservations` |
| S2 | Describe RI flexibility by scope, size, and offering type | `reserved-instances` |
| S3 | Explain eligible RI discount sharing, not capacity pooling, under AWS Organizations | `reserved-instances`, `consolidated-billing`, `organizations` |
| S4 | Estimate ingress and egress costs, including paths within a Region and between Regions | `data-transfer-pricing` |
| S5 | Compare storage prices including requests, retrieval, minimums, and provisioned capacity | `storage-pricing`, `s3-standard-ia`, `s3-glacier-deep`, `ebs` |

### 4.2 — Find billing, budget, and cost-management tools

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Locate billing details and support for account or billing questions | `pricing-calculator`, `official-technical-resources`, `support-basic` |
| K2 | Find and use service-specific AWS pricing information | `pricing-calculator` |
| K3 | AWS Organizations, linked accounts, and consolidated charges | `organizations`, `consolidated-billing` |
| K4 | Activate tags for cost attribution | `cost-allocation-tags` |
| S1 | Distinguish AWS Budgets thresholds and actions from AWS Cost Explorer analysis and forecasts | `budgets-cost-explorer`, `budgets`, `cost-explorer` |
| S2 | Estimate a planned configuration in AWS Pricing Calculator | `pricing-calculator` |
| S3 | Explain consolidated billing and attribute charges across linked accounts or teams | `consolidated-billing`, `organizations`, `cost-allocation-tags` |
| S4 | Distinguish AWS-generated and user-defined tags and use them with billing reports such as AWS Cost and Usage Report | `cost-allocation-tags`, `cost-and-usage-reports` |

### 4.3 — Find official guidance and select AWS support

| Item | Coverage target, including named examples | Academy IDs |
|---|---|---|
| K1 | Know what information official AWS websites provide | `official-technical-resources`, `security-help-resources` |
| K2 | Current AWS Support plans and their differences | `support-basic`, `support-business-plus`, `support-enterprise`, `support-unified` |
| K3 | Role of the AWS Partner Network (APN), independent software vendors (ISVs), and systems integrators | `partner-marketplace-assistance` |
| K4 | Use AWS Support Center to open and manage eligible cases | `official-technical-resources`, `support` |
| S1 | Find AWS whitepapers, blogs, and service documentation | `official-technical-resources`, `security-help-resources` |
| S2 | Choose AWS Prescriptive Guidance for patterns, AWS Knowledge Center for curated answers, or AWS re:Post for community Q&A | `official-technical-resources` |
| S3 | Identify customer service and communities, Basic Support, AWS Business Support+, AWS Enterprise Support, and AWS Unified Operations | `official-technical-resources`, `support-basic`, `support-business-plus`, `support-enterprise`, `support-unified` |
| S4 | Use AWS Trusted Advisor for optimization checks; use AWS Health Dashboard or the AWS Health API for service events, not cost recommendations | `health-advisor-abuse`, `trusted-advisor`, `health-dashboard` |
| S5 | Report AWS resource abuse to AWS Trust and Safety | `health-advisor-abuse` |
| S6 | Distinguish AWS Marketplace procurement from products offered by ISVs and delivery by systems integrators | `partner-marketplace-assistance`, `marketplace` |
| S7 | Identify partner benefits: training and certification, events, and eligible volume discounts | `partner-marketplace-assistance` |
| S8 | Identify Marketplace cost management, governance, and entitlement capabilities | `partner-marketplace-assistance`, `marketplace` |
| S9 | Distinguish AWS Professional Services engagements from design guidance by AWS solutions architects | `partner-marketplace-assistance` |

## Technologies and concepts

Source: [AWS technologies and concepts][tech]. One row per published bullet, in source order.

| Published topic (short form) | Academy IDs |
|---|---|
| APIs | `infrastructure-as-code` |
| AWS migration benefits | `cloud-adoption-framework`, `cloud-economics`, `agility` |
| AWS Cloud Adoption Framework (CAF) | `cloud-adoption-framework` |
| AWS Compliance | `compliance-evidence`, `artifact` |
| Compute | `ec2`, `ec2-instance-families`, `compute-execution-models` |
| Cost management | `budgets-cost-explorer`, `cost-allocation-tags`, `consolidated-billing` |
| Databases | `database-selection`, `database-migration` |
| EC2 “instance types”: Reserved, On-Demand, Spot (these examples are purchase options; hardware families are separate) | `reserved-instances`, `on-demand-instances`, `spot-instances`, `ec2-instance-families` |
| Global infrastructure, including AWS Regions and Availability Zones | `regions-azs`, `edge-locations`, `multi-region` |
| Infrastructure as code | `infrastructure-as-code`, `cloudformation` |
| AWS Knowledge Center | `official-technical-resources`, `security-help-resources` |
| Machine learning | `ai-ml-selection`, `sagemaker-ai` |
| Management and governance | `security-telemetry`, `organizations`, `control-tower`, `systems-manager` |
| Migration and data transfer | `migration-toolkit`, `database-migration`, `data-transfer-pricing` |
| Network services | `vpc-connectivity`, `route-53`, `cloudfront`, `vpn`, `direct-connect` |
| AWS Partner Network (APN) | `partner-marketplace-assistance` |
| AWS Prescriptive Guidance | `official-technical-resources` |
| AWS Pricing Calculator | `pricing-calculator` |
| AWS Professional Services | `partner-marketplace-assistance` |
| AWS re:Post | `official-technical-resources` |
| AWS SDKs | `infrastructure-as-code` |
| Security | `shared-responsibility`, `least-privilege`, `encryption-options`, `security-findings` |
| AWS Security Blog | `security-help-resources` |
| AWS shared responsibility model | `shared-responsibility`, `service-management-boundary` |
| AWS solutions architects | `partner-marketplace-assistance` |
| Storage | `s3-object-storage`, `block-file-hybrid-storage`, `storage-lifecycle-backup` |
| AWS Support Center | `official-technical-resources`, `support` |
| AWS Support plans | `support-basic`, `support-business-plus`, `support-enterprise`, `support-unified` |
| AWS Well-Architected Framework | `well-architected-framework`, `well-architected-tool` |

## In-scope service checklist

Source: [AWS in-scope list][in-scope]. All 111 official lines have their own academy ID, including the general AWS VPN entry and the two individually listed VPN services. The groups follow the guide, regardless of which task the app assigns to an entry. Named features elsewhere in the guide (for example load balancing and EC2 instance store) are mapped under their tasks above, not added to this service count.

| Official group | Named services → academy IDs |
|---|---|
| Analytics (7) | Amazon Athena → `athena`<br>Amazon EMR → `emr`<br>AWS Glue → `glue`<br>Amazon Kinesis → `kinesis`<br>Amazon OpenSearch Service → `opensearch`<br>Amazon Quick → `quick`<br>Amazon Redshift → `redshift` |
| Application Integration (4) | Amazon EventBridge → `eventbridge`<br>Amazon Simple Notification Service (Amazon SNS) → `sns`<br>Amazon Simple Queue Service (Amazon SQS) → `sqs`<br>AWS Step Functions → `step-functions` |
| Business Applications (2) | Amazon Connect → `connect`<br>Amazon Simple Email Service (Amazon SES) → `ses` |
| Cloud Financial Management (4) | AWS Budgets → `budgets`<br>AWS Cost and Usage Reports → `cost-and-usage-reports`<br>AWS Cost Explorer → `cost-explorer`<br>AWS Marketplace → `marketplace` |
| Compute (5) | AWS Batch → `batch`<br>Amazon EC2 → `ec2`<br>AWS Elastic Beanstalk → `elastic-beanstalk`<br>Amazon Lightsail → `lightsail`<br>AWS Outposts → `outposts` |
| Containers (3) | Amazon Elastic Container Registry (Amazon ECR) → `ecr`<br>Amazon Elastic Container Service (Amazon ECS) → `ecs`<br>Amazon Elastic Kubernetes Service (Amazon EKS) → `eks` |
| Customer Enablement (1) | AWS Support → `support` |
| Database (6) | Amazon Aurora → `aurora`<br>Amazon DocumentDB → `documentdb`<br>Amazon DynamoDB → `dynamodb`<br>Amazon ElastiCache → `elasticache`<br>Amazon Neptune → `neptune`<br>Amazon RDS → `rds` |
| Developer Tools (4) | AWS CLI → `cli`<br>AWS CodeBuild → `codebuild`<br>AWS CodePipeline → `codepipeline`<br>AWS X-Ray → `x-ray` |
| End User Computing (3) | Amazon AppStream 2.0 → `appstream`<br>Amazon WorkSpaces → `workspaces`<br>Amazon WorkSpaces Secure Browser → `workspaces-secure-browser` |
| Frontend Web and Mobile (1) | AWS Amplify → `amplify` |
| Internet of Things (IoT) (1) | AWS IoT Core → `iot-core` |
| Machine Learning (9) | Amazon Comprehend → `comprehend`<br>Amazon Lex → `lex`<br>Amazon Polly → `polly`<br>Amazon Q → `q`<br>Amazon Rekognition → `rekognition`<br>Amazon SageMaker AI → `sagemaker-ai`<br>Amazon Textract → `textract`<br>Amazon Transcribe → `transcribe`<br>Amazon Translate → `translate` |
| Management and Governance (16) | AWS Auto Scaling → `auto-scaling`<br>AWS CloudFormation → `cloudformation`<br>AWS CloudTrail → `cloudtrail`<br>Amazon CloudWatch → `cloudwatch`<br>AWS Compute Optimizer → `compute-optimizer`<br>AWS Config → `config`<br>AWS Control Tower → `control-tower`<br>AWS Health Dashboard → `health-dashboard`<br>AWS License Manager → `license-manager`<br>AWS Management Console → `management-console`<br>AWS Organizations → `organizations`<br>AWS Service Catalog → `service-catalog`<br>Service Quotas → `service-quotas`<br>AWS Systems Manager → `systems-manager`<br>AWS Trusted Advisor → `trusted-advisor`<br>AWS Well-Architected Tool → `well-architected-tool` |
| Migration and Transfer (6) | AWS Application Discovery Service → `application-discovery-service`<br>AWS Application Migration Service → `application-migration-service`<br>AWS Database Migration Service (AWS DMS) → `dms`<br>Migration Evaluator → `migration-evaluator`<br>AWS Migration Hub → `migration-hub`<br>AWS Schema Conversion Tool (AWS SCT) → `sct` |
| Networking and Content Delivery (11) | Amazon API Gateway → `api-gateway`<br>Amazon CloudFront → `cloudfront`<br>AWS Direct Connect → `direct-connect`<br>AWS Global Accelerator → `global-accelerator`<br>AWS PrivateLink → `privatelink`<br>Amazon Route 53 → `route-53`<br>AWS Transit Gateway → `transit-gateway`<br>Amazon VPC → `vpc`<br>AWS VPN → `vpn`<br>AWS Site-to-Site VPN → `site-to-site-vpn`<br>AWS Client VPN → `client-vpn` |
| Security, Identity, and Compliance (18) | AWS Artifact → `artifact`<br>AWS Certificate Manager (ACM) → `acm`<br>AWS CloudHSM → `cloudhsm`<br>Amazon Cognito → `cognito`<br>Amazon Detective → `detective`<br>AWS Directory Service → `directory-service`<br>AWS Firewall Manager → `firewall-manager`<br>Amazon GuardDuty → `guardduty`<br>AWS Identity and Access Management (IAM) → `iam`<br>AWS IAM Identity Center → `iam-identity-center`<br>Amazon Inspector → `inspector`<br>AWS Key Management Service (AWS KMS) → `kms`<br>Amazon Macie → `macie`<br>AWS Resource Access Manager (AWS RAM) → `ram`<br>AWS Secrets Manager → `secrets-manager`<br>AWS Security Hub → `security-hub`<br>AWS Shield → `shield`<br>AWS WAF → `waf` |
| Serverless (2) | AWS Fargate → `fargate`<br>AWS Lambda → `lambda` |
| Storage (8) | AWS Backup → `backup`<br>Amazon Elastic Block Store (Amazon EBS) → `ebs`<br>Amazon Elastic File System (Amazon EFS) → `efs`<br>AWS Elastic Disaster Recovery → `elastic-disaster-recovery`<br>Amazon FSx → `fsx`<br>Amazon S3 → `s3`<br>Amazon S3 Glacier → `glacier`<br>AWS Storage Gateway → `storage-gateway` |

## Out-of-scope service checklist

Source: [AWS out-of-scope list][out-of-scope]. All 48 entries below are **excluded**, not uncovered requirements. FSx for Lustre is excluded as an individual service even though the broader Amazon FSx is included and its lesson mentions Lustre. Likewise, AWS Migration Hub is included but Migration Hub Refactor Spaces is explicitly excluded. Names removed from the exclusion list in the [revisions][revisions] do not automatically become in-scope entries.

| Official group | Individually excluded names |
|---|---|
| Analytics (5) | Amazon AppFlow; AWS Clean Rooms; AWS Data Exchange; Amazon DataZone; Amazon Managed Streaming for Apache Kafka (Amazon MSK) |
| Application Integration (2) | AWS AppFabric; Amazon Simple Workflow Service |
| Compute (2) | AWS Copilot; AWS Wavelength |
| Cost Management (2) | AWS Application Cost Profiler; Amazon DevPay |
| Customer Enablement (3) | AWS Activate; AWS IQ; Amazon Managed Services (AMS) |
| Cloud Financial Management (1) | AWS Billing Conductor |
| Database (3) | Amazon Keyspaces (for Apache Cassandra); Amazon MemoryDB for Redis OSS; AWS AppConfig |
| Developer Tools (6) | AWS Application Composer; AWS CodeArtifact; AWS CodeDeploy; Amazon CodeGuru; AWS CloudShell; AWS Device Farm |
| Game Tech (1) | Amazon GameLift |
| Internet of Things (IoT) (2) | AWS IoT Device Defender; AWS IoT Greengrass |
| Machine Learning (2) | Amazon Fraud Detector; Amazon Personalize |
| Management and Governance (3) | AWS Chatbot; Amazon Data Lifecycle Manager; AWS Launch Wizard |
| Media Services (7) | AWS Elemental Appliances and Software; AWS Elemental MediaConnect; AWS Elemental MediaConvert; AWS Elemental MediaLive; AWS Elemental MediaPackage; AWS Elemental MediaTailor; Amazon Interactive Video Service (Amazon IVS) |
| Migration and Transfer (2) | AWS Migration Hub Refactor Spaces; AWS Transfer Family |
| Networking and Content Delivery (4) | AWS Cloud Map; AWS Network Access Analyzer; AWS Ground Station; Amazon VPC Lattice |
| Security, Identity, and Compliance (2) | Amazon Cloud Directory; AWS Network Firewall |
| Storage (1) | Amazon FSx for Lustre |

## Current terminology and supplemental references

| Topic | What to use | Academy IDs |
|---|---|---|
| Support lineup | The guide matches the [AWS Support User Guide][support-plans]: Basic, Business Support+, Enterprise Support, and Unified Operations. [Compare AWS Support plans][support-compare] for current entitlements and response targets. | `support`, `support-basic`, `support-business-plus`, `support-enterprise`, `support-unified` |
| Legacy support | [AWS's transition notice][support-transition] lists January 1, 2027 for Developer Support, Business Support, and Enterprise On-Ramp discontinuation, with the AWS GovCloud (US) exception. These are not additional named examples in the current exam bullet. | `support-legacy-transition` |
| AWS Free Tier | Supplemental billing material, not a separate bullet in the fetched guide. [AWS Free Tier][free-tier] and [account plan documentation][free-plans] distinguish the Free plan from the Paid plan, credits from recurring allowances, and applicable trials. For eligible new accounts, AWS documents $100 initially plus up to $100 earned; the Free plan ends after six months or when credits are exhausted, whichever comes first. | `aws-free-tier` |
| Service names | The guide uses **Amazon Quick** and **Amazon AppStream 2.0**. Product docs use [AWS Quick][quick-docs] (with AWS Quick Sight for BI) and [Amazon WorkSpaces Applications][workspaces-applications], respectively. These names do not add checklist entries. | `quick`, `appstream` |

[guide]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html
[d1]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html
[d2]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html
[d3]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html
[d4]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html
[tech]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-technologies-concepts.html
[in-scope]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html
[out-of-scope]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html
[revisions]: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-revisions.html
[support-plans]: https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html
[support-compare]: https://aws.amazon.com/premiumsupport/plans/
[support-transition]: https://docs.aws.amazon.com/awssupport/latest/user/support-plans-eos.html
[free-tier]: https://aws.amazon.com/free/
[free-plans]: https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html
[s3-classes]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html
[quick-docs]: https://docs.aws.amazon.com/quick/latest/userguide/what-is.html
[workspaces-applications]: https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html
