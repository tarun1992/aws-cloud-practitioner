import { authored } from './schema';

export type Comparison = {
  id: string;
  title: string;
  choices: string[];
  visual: string;
  decision: { signal: string; choice: string }[];
  mnemonic: string;
};

export type LabSource = Comparison & { questions: string };

/** Splits authored labs into comparison pages and their practice questions (ids: <lab id>-<n>). */
export function defineLabs(sources: LabSource[]) {
  return {
    comparisons: sources.map(({ id, title, choices, visual, decision, mnemonic }): Comparison => ({ id, title, choices, visual, decision, mnemonic })),
    questions: sources.flatMap(({ id, questions }) => authored(id, questions)),
  };
}

const labs: LabSource[] = [
  {
    id: 'lab-ec2-lambda-fargate',
    title: 'Amazon EC2 vs AWS Lambda vs AWS Fargate',
    choices: ['ec2', 'lambda', 'fargate'],
    visual: 'Workload → virtual machine (EC2) / short function invocation (Lambda) / managed container compute (Fargate)',
    decision: [
      { signal: 'Need control of the guest OS, including custom kernel modules', choice: 'ec2' },
      { signal: 'Run short-lived code in response to events without managing servers', choice: 'lambda' },
      { signal: 'Run ECS tasks or EKS pods without managing worker instances', choice: 'fargate' },
    ],
    mnemonic: 'EC2 runs a machine. Lambda runs a function. Fargate runs a container.',
    questions: `
3.3|Compute|Applied|ec2,lambda,fargate|A vendor appliance requires a specific Linux kernel module and root access to the guest operating system. Which compute service fits?|kernel module,guest OS|Choose the VM when you need the OS.|AWS Lambda~Lambda runs functions in a managed environment without guest OS access.|+Amazon EC2~An EC2 instance gives you control over its guest OS and installed modules.|AWS Fargate~Fargate manages the underlying hosts and does not expose their guest OS to you.|Amazon ECS~ECS orchestrates containers; an EC2 instance supplies the OS control in an ECS on EC2 deployment.
3.3|Compute|Core|ec2,lambda,fargate|Each S3 upload needs to trigger a two-second thumbnail function. Uploads are sparse and the team does not want to keep a worker warm. Which service is the best fit?|S3 upload event,short runtime,no idle worker|An event calls a function.|AWS Fargate~Fargate runs containers; running a task per upload adds container orchestration where a short function is enough.|Amazon EC2~You would have to manage a VM and arrange for it to handle the upload event.|Amazon EKS~EKS manages Kubernetes, which adds a cluster the thumbnail function does not need.|+AWS Lambda~S3 can invoke Lambda on upload, and the function runs on demand.
3.3|Compute|Applied|ec2,lambda,fargate|An ECS service must keep its containerized API running continuously. Which compute option removes the need to provision or patch the worker instances?|existing ECS service,long-running containers,no host management|ECS places the tasks; Fargate supplies compute.|+AWS Fargate~Fargate provides managed compute for the ECS tasks without a customer-managed instance fleet.|AWS Lambda~Lambda invocations have a time limit and do not provide a continuously running ECS service.|Amazon EC2~Using the ECS EC2 launch type means managing worker instances.|Amazon EKS~Changing to Kubernetes does not select managed compute for the existing ECS service.
`,
  },
  {
    id: 'lab-ecs-eks',
    title: 'Amazon ECS vs Amazon EKS',
    choices: ['ecs', 'eks'],
    visual: 'Container image → ECS task definition or Kubernetes manifest on EKS → scheduled workload',
    decision: [
      { signal: 'Want AWS-native container orchestration with ECS task definitions and services', choice: 'ecs' },
      { signal: 'Need the Kubernetes API, manifests, Helm charts, or operators', choice: 'eks' },
    ],
    mnemonic: 'ECS schedules tasks. EKS speaks Kubernetes.',
    questions: `
3.3|Container orchestration|Applied|ecs,eks|A new team wants to deploy containerized APIs with task definitions and service deployment settings. It has no Kubernetes requirement. Which orchestrator matches the workflow?|task definitions,AWS-native orchestration|A task definition points to ECS.|Amazon EKS~EKS schedules workloads using Kubernetes objects instead of ECS task definitions.|AWS Fargate~Fargate supplies compute for containers but does not define the orchestrator.|+Amazon ECS~ECS uses task definitions and services to schedule containers and keep the desired count running.|Amazon ECR~ECR stores container images but does not schedule them.
3.3|Container orchestration|Core|ecs,eks|A company is moving existing Helm charts to AWS and needs to keep managing its application with kubectl. Which managed service preserves those interfaces?|Helm,kubectl|Keep Kubernetes interfaces with EKS.|Amazon ECS~ECS does not expose the Kubernetes API that Helm and kubectl use.|+Amazon EKS~EKS provides a managed Kubernetes control plane compatible with these tools.|Amazon EC2~EC2 can host a self-managed Kubernetes cluster but does not provide a managed control plane by itself.|AWS Fargate~Fargate can run eligible pods for EKS but does not supply a Kubernetes control plane.
3.3|Container orchestration|Applied|ecs,eks|A batch team already stores images in ECR. It needs to launch one-off jobs using the RunTask API and attach IAM task roles. Which service should own scheduling?|RunTask,IAM task roles,one-off containers|ECS runs a task from its definition.|+Amazon ECS~RunTask and ECS task roles are features of the ECS orchestration service.|Amazon EKS~EKS schedules Kubernetes pods rather than accepting the ECS RunTask API.|Amazon ECR~ECR stores the images that the jobs use but cannot schedule the jobs.|AWS Fargate~Fargate can execute the tasks, but ECS accepts RunTask and schedules them.
`,
  },
  {
    id: 'lab-s3-ebs-efs-fsx',
    title: 'Amazon S3 vs Amazon EBS vs Amazon EFS vs Amazon FSx',
    choices: ['s3', 'ebs', 'efs', 'fsx'],
    visual: 'Store by key → S3   |   Attach a disk → EBS   |   Mount shared NFS → EFS   |   Pick a managed file system → FSx',
    decision: [
      { signal: 'Address objects by bucket and key through an API', choice: 's3' },
      { signal: 'Attach a persistent block volume to an EC2 instance in the same AZ', choice: 'ebs' },
      { signal: 'Share an elastic NFS file system across Linux clients', choice: 'efs' },
      { signal: 'Need a specific managed file system such as Windows File Server or Lustre', choice: 'fsx' },
    ],
    mnemonic: 'S3 objects, EBS blocks, EFS shared NFS, FSx specialized file systems.',
    questions: `
3.6|Storage interfaces|Core|s3,ebs,efs,fsx|A content system uploads images over HTTPS and fetches them by bucket and object key. It does not need a mounted file system. Which service should store the images?|bucket and key,object API|Objects go into S3 buckets.|Amazon EFS~EFS presents a shared NFS file system rather than a bucket API.|Amazon EBS~EBS supplies block volumes attached to compute instances rather than objects addressed by key.|Amazon FSx~FSx provides managed file systems rather than an S3-compatible bucket interface.|+Amazon S3~S3 stores objects in buckets and exposes them through APIs using object keys.
3.6|Storage interfaces|Core|s3,ebs,efs,fsx|A single EC2 instance needs persistent block storage that it can partition and format for a self-managed database. Which service provides it?|persistent block volume,format as a disk|Attach EBS as a disk.|+Amazon EBS~EBS provides persistent block devices that EC2 can partition and format.|Amazon EFS~EFS provides a mounted NFS share rather than a raw device.|Amazon S3~S3 provides object APIs rather than a partitionable volume.|Amazon FSx~FSx provides managed file systems rather than the raw block volume requested here.
3.6|Storage interfaces|Applied|s3,ebs,efs,fsx|Linux web servers in multiple AZs need to mount one shared Regional NFS file system that grows and shrinks automatically without capacity provisioning. Which service is designed for this?|shared NFS,elastic capacity,multiple AZs|EFS is elastic shared NFS.|Amazon EBS~EBS provides AZ-scoped block volumes, not a Regional NFS share.|+Amazon EFS~EFS Regional supports concurrent NFS mounts from Linux instances across AZs and automatically adjusts storage capacity.|Amazon S3~S3 stores objects and does not provide a native NFS endpoint.|Amazon FSx~Some FSx file systems support NFS, but EFS directly matches the elastic, capacity-free Regional NFS requirement.
3.6|Storage interfaces|Applied|s3,ebs,efs,fsx|Windows clients require an SMB share with Microsoft Active Directory integration and Windows file permissions. Which service is purpose-built for those requirements?|SMB,Active Directory,Windows ACLs|FSx for Windows speaks SMB.|Amazon EFS~EFS provides NFS rather than the required Windows SMB share.|Amazon S3~S3 offers object access, not Windows file share semantics.|+Amazon FSx for Windows File Server~It provides managed Windows file shares over SMB with Active Directory integration.|Amazon EBS~An attached disk alone does not provide a managed SMB file server.
`,
  },
  {
    id: 'lab-s3-storage-classes',
    title: 'Amazon S3 storage classes',
    choices: [
      's3-standard', 's3-express-one-zone', 's3-standard-ia', 's3-one-zone-ia', 's3-intelligent-tiering',
      's3-glacier-instant', 's3-glacier-flexible', 's3-glacier-deep',
    ],
    visual: 'Frequent → Standard · Latency-critical → Express One Zone · Variable → Intelligent-Tiering · Infrequent → Standard-IA or One Zone-IA · Archive → Instant, Flexible, or Deep',
    decision: [
      { signal: 'Frequently read data with no per-GB retrieval fee', choice: 's3-standard' },
      { signal: 'Single-digit millisecond reads for hot data co-located with compute in one AZ', choice: 's3-express-one-zone' },
      { signal: 'Infrequent reads, millisecond access, and resilience to AZ loss', choice: 's3-standard-ia' },
      { signal: 'Infrequent reads for reproducible data that can tolerate AZ loss', choice: 's3-one-zone-ia' },
      { signal: 'Unknown or changing access patterns favor automatic tiering', choice: 's3-intelligent-tiering' },
      { signal: 'Rare archive reads still require millisecond access without a restore', choice: 's3-glacier-instant' },
      { signal: 'Rare archive reads can wait hours for a standard restore', choice: 's3-glacier-flexible' },
      { signal: 'Very rare archive reads can typically wait 12–48 hours for the lowest storage cost', choice: 's3-glacier-deep' },
    ],
    mnemonic: 'Hot: Standard. Unpredictable: Intelligent. Cold and online: IA or Instant. Restore later: Flexible or Deep.',
    questions: `
    3.6|S3 storage classes|Advanced|s3-express-one-zone,s3-standard,s3-one-zone-ia,ebs|A machine learning training job runs on EC2 instances in a single Availability Zone and repeatedly reads millions of small objects. The team needs consistent single-digit millisecond object access and can recreate the dataset from a copy stored elsewhere. Which S3 storage class fits?|single-digit millisecond,co-located with compute,single AZ|Express One Zone puts the fastest S3 next to compute.|S3 Standard~It is multi-AZ general-purpose storage, but it is not the lowest-latency class for co-located, request-heavy workloads.|+S3 Express One Zone~It stores data in a directory bucket in a chosen AZ and is purpose-built for consistent single-digit millisecond access.|S3 One Zone-IA~It also uses one AZ, but it is priced for infrequent access and charges retrieval fees for repeated reads.|Amazon EBS~EBS is block storage attached to instances, not an S3 storage class for shared object access.
3.6|S3 storage classes|Core|s3-standard,s3-standard-ia,s3-intelligent-tiering,s3-glacier-instant|A web store serves the same large product images every day. Usage is predictably high and the team wants the default multi-AZ class with no per-GB retrieval fee or tiering fee. Which class fits?|predictably frequent reads,default class|Hot data stays in Standard.|S3 Standard-IA~It is designed for infrequent access and charges for retrieval.|S3 Intelligent-Tiering~It can serve frequent reads, but monitoring eligible objects adds a fee without much benefit for consistently hot data.|+S3 Standard~The default class gives frequently accessed objects low-latency, multi-AZ storage with no per-GB retrieval fee.|S3 Glacier Instant Retrieval~It gives fast reads but is priced for rare archive retrievals, not daily reads.
3.6|S3 storage classes|Applied|s3-standard,s3-standard-ia,s3-one-zone-ia,s3-glacier-flexible|Business records are read infrequently but must be available in milliseconds without a restore and survive loss of an AZ. The team wants a lower storage rate than S3 Standard for these long-lived objects. Which class fits?|infrequent reads,AZ resilience,immediate access|Standard-IA is the multi-AZ IA class.|S3 One Zone-IA~It keeps data in one AZ and is not resilient to loss of that AZ.|+S3 Standard-IA~It lowers the storage rate for infrequently accessed data while retaining multi-AZ storage and immediate reads.|S3 Standard~It meets the access and resilience needs but does not offer the lower IA storage rate.|S3 Glacier Flexible Retrieval~Objects must first be restored, so it does not offer immediate reads.
3.6|S3 storage classes|Applied|s3-standard-ia,s3-one-zone-ia,s3-glacier-flexible,s3-glacier-deep|A team wants its least expensive choice among these classes for infrequently accessed replicas that it can regenerate. It accepts losing the copies with an AZ outage but must read available objects without restoring them first. Which class fits?|reproducible data,single AZ acceptable,no restore|One Zone-IA is for replaceable copies.|S3 Glacier Deep Archive~Its low storage rate requires an asynchronous restore before reads.|S3 Standard-IA~It allows immediate reads but costs more for multi-AZ resilience the team does not require.|S3 Glacier Flexible Retrieval~It requires a restore before the replicas can be read.|+S3 One Zone-IA~It lowers storage cost relative to Standard-IA by using one AZ and still offers immediate reads.
3.6|S3 storage classes|Applied|s3-standard,s3-standard-ia,s3-intelligent-tiering,s3-glacier-instant|A media library has unpredictable access patterns: old clips can become popular again overnight. The team wants automatic cost optimization and millisecond access without enabling optional archive access tiers. Which class fits?|unknown access patterns,automatic tier changes|When access is unpredictable let Intelligent-Tiering watch it.|+S3 Intelligent-Tiering~It monitors eligible objects and automatically moves them among low-latency tiers as access changes.|S3 Standard~It serves the clips immediately but has no automatic access-based tiering by itself.|S3 Standard-IA~It assumes infrequent access and charges to retrieve objects if they become popular.|S3 Glacier Instant Retrieval~It is suited to rarely read archives, not automatic adaptation to changing access.
3.6|S3 storage classes|Applied|s3-standard,s3-standard-ia,s3-glacier-instant,s3-glacier-flexible|Medical images will be retained for years and retrieved about once per quarter. Clinicians must open them in milliseconds without a restore job. Which class is purpose-built for this archive workload?|quarterly archive reads,millisecond access|Instant is the Glacier class with direct millisecond reads.|S3 Glacier Flexible Retrieval~A restore request is required before the application can read an archived object.|S3 Standard-IA~It offers fast reads for infrequent access, but Glacier Instant Retrieval targets rare archive access at a lower storage rate.|+S3 Glacier Instant Retrieval~It is designed for long-lived archives that are rarely requested but need immediate access.|S3 Standard~It is primarily for frequently read data and has a higher storage rate.
3.6|S3 storage classes|Advanced|s3-standard-ia,s3-glacier-instant,s3-glacier-flexible,s3-glacier-deep|Large audit bundles are almost never read. The team wants an archive class with standard restores that typically finish in three to five hours. It can wait that long but cannot usually wait 12 hours. Which class fits?|rare reads,standard restores in hours|Flexible is the archive between Instant and Deep.|S3 Glacier Deep Archive~Standard retrieval typically takes up to 12 hours, which does not match the requirement.|+S3 Glacier Flexible Retrieval~Standard restores typically take three to five hours for this class.|S3 Glacier Instant Retrieval~It provides direct millisecond reads at a higher storage rate than Flexible Retrieval.|S3 Standard-IA~It keeps data online at a higher storage rate and does not provide a three-to-five-hour archive restore tier.
3.6|S3 storage classes|Applied|s3-standard-ia,s3-glacier-instant,s3-glacier-flexible,s3-glacier-deep|A regulator requires seven years of retention for records that are almost never read. For occasional retrievals the team can wait up to 48 hours and wants the lowest S3 storage rate. Which class fits?|years of retention,very rare retrieval,up to 48 hours|Deep trades restore speed for the lowest storage rate.|S3 Glacier Flexible Retrieval~It provides quicker restores but has a higher storage rate than Deep Archive.|S3 Standard-IA~The team would pay more for immediate access it does not need.|S3 Glacier Instant Retrieval~It optimizes for instant archive access, not the lowest archive storage rate.|+S3 Glacier Deep Archive~It provides the lowest S3 storage rate for data that tolerates long restores, such as bulk retrieval typically within 48 hours.
`,
  },
  {
    id: 'lab-rds-aurora-dynamodb',
    title: 'Amazon RDS vs Amazon Aurora vs Amazon DynamoDB',
    choices: ['rds', 'aurora', 'dynamodb'],
    visual: 'Database need → managed familiar engine (RDS) / AWS-built compatible relational engine (Aurora) / key-value and document (DynamoDB)',
    decision: [
      { signal: 'Keep an existing supported engine such as SQL Server, Oracle, or standard PostgreSQL', choice: 'rds' },
      { signal: 'Need AWS-built MySQL or PostgreSQL compatibility with a distributed multi-AZ cluster volume', choice: 'aurora' },
      { signal: 'Use key-based access at scale without relational joins', choice: 'dynamodb' },
    ],
    mnemonic: 'RDS manages familiar engines. Aurora is an AWS relational engine in RDS. DynamoDB is NoSQL.',
    questions: `
3.4|Database engines|Core|rds,aurora,dynamodb|A payroll vendor supports only Microsoft SQL Server. The company wants AWS to handle automated database backups and routine database maintenance. Which option fits?|SQL Server required,managed relational database|Keep the supported engine with RDS.|Amazon Aurora~Aurora is compatible with MySQL and PostgreSQL, not SQL Server.|+Amazon RDS for SQL Server~It runs the required engine as a managed relational database.|Amazon DynamoDB~DynamoDB uses a NoSQL model and does not run SQL Server.|SQL Server on Amazon EC2~It preserves the engine but leaves routine database maintenance with the customer.
3.4|Database engines|Applied|rds,aurora,dynamodb|A PostgreSQL-compatible application wants an AWS-built relational engine with readers that use the same distributed multi-AZ cluster volume as the writer. Which option fits?|PostgreSQL compatibility,shared cluster volume|Aurora readers share the cluster storage.|Amazon DynamoDB~It offers a NoSQL key-value and document model without PostgreSQL compatibility.|Amazon RDS for PostgreSQL~Its read replicas do not share an Aurora-style distributed cluster volume with the writer.|+Amazon Aurora PostgreSQL-Compatible Edition~Aurora separates compute from its distributed cluster volume, which both writer and reader instances can use.|Amazon Redshift~Redshift is a data warehouse, not a drop-in transactional PostgreSQL database.
3.4|Database engines|Core|rds,aurora,dynamodb|A game fetches a player's session by player ID. Traffic spikes are unpredictable, there are no joins, and the team wants a serverless NoSQL store with on-demand capacity. Which service fits?|lookup by key,no joins,on-demand capacity|Key lookups at scale point to DynamoDB.|+Amazon DynamoDB~DynamoDB supports key-based NoSQL access and an on-demand capacity mode.|Amazon Aurora~Aurora Serverless can scale relational capacity but is still a SQL database.|Amazon RDS~RDS manages relational engines rather than the requested serverless NoSQL store.|Amazon Redshift~Redshift is optimized for analytical SQL instead of operational lookups by key.
`,
  },
  {
    id: 'lab-redshift-athena-glue',
    title: 'Amazon Redshift vs Amazon Athena vs AWS Glue',
    choices: ['redshift', 'athena', 'glue'],
    visual: 'Raw data → Glue discovers and transforms → Athena queries files in place or Redshift serves warehouse analytics',
    decision: [
      { signal: 'Build a SQL warehouse for repeated BI queries over curated datasets', choice: 'redshift' },
      { signal: 'Run ad hoc SQL directly against S3 without loading a warehouse', choice: 'athena' },
      { signal: 'Discover schemas, catalog data, or run managed ETL jobs', choice: 'glue' },
    ],
    mnemonic: 'Glue prepares, Athena asks, Redshift warehouses.',
    questions: `
3.7|Data analytics|Applied|redshift,athena,glue|Finance wants to load curated tables into a managed, columnar SQL warehouse for BI dashboards and frequent joins across years of records. Which service fits?|columnar warehouse,repeated BI joins,loaded tables|Warehouse analytics point to Redshift.|Amazon Athena~Athena can query S3 data in place but does not provide the requested managed warehouse storage.|AWS Glue~Glue can prepare and catalog data for the warehouse but is not the BI query warehouse.|Amazon RDS~RDS offers operational relational databases, not a purpose-built analytical warehouse.|+Amazon Redshift~Redshift provides a columnar SQL data warehouse for large analytical queries.
3.7|Data analytics|Core|redshift,athena,glue|An analyst occasionally runs SQL against Parquet files in S3. The team wants to leave the files where they are and use a serverless query service without creating a warehouse. Which service fits?|ad hoc SQL,query S3 in place,no warehouse|Ask Athena about files in S3.|+Amazon Athena~Athena runs serverless SQL queries against the files in place.|Amazon Redshift~Redshift can query external data, but it is a warehouse platform and not necessary for this standalone task.|AWS Glue~Glue can catalog the files or transform them with jobs, but is not the interactive query service here.|Amazon Quick~A BI visualization tool can consume query results but is not the general-purpose SQL engine requested.
3.7|Data analytics|Applied|redshift,athena,glue|A nightly process must discover new S3 dataset schemas, update a central catalog, and transform incoming CSV files to Parquet with a managed ETL job. Which service combines these functions?|crawler,data catalog,ETL|Glue finds the schema and reshapes the data.|Amazon Athena~Athena queries data and can write query results, but it does not supply the requested Glue crawlers and general-purpose ETL jobs.|+AWS Glue~Glue crawlers, the Data Catalog, and managed ETL jobs cover the required pipeline.|Amazon Redshift~It can query or load curated data but is not the managed crawler and ETL service described.|AWS Database Migration Service~It migrates or replicates databases instead of providing this dataset catalog and transformation pipeline.
`,
  },
  {
    id: 'lab-cloudwatch-cloudtrail-config',
    title: 'Amazon CloudWatch vs AWS CloudTrail vs AWS Config',
    choices: ['cloudwatch', 'cloudtrail', 'config'],
    visual: 'How is it running? → CloudWatch   |   Who made the call? → CloudTrail   |   How is it configured? → Config',
    decision: [
      { signal: 'Monitor metrics or logs and alarm on operational symptoms', choice: 'cloudwatch' },
      { signal: 'Attribute an AWS API call to an identity and time', choice: 'cloudtrail' },
      { signal: 'Track resource configuration history and evaluate compliance rules', choice: 'config' },
    ],
    mnemonic: 'Watch performance, Trail actions, Config state.',
    questions: `
2.2|Monitoring and audit|Core|cloudwatch,cloudtrail,config|Operations needs an alarm when an EC2 fleet stays above 85 percent CPU for 10 minutes. Which service should evaluate the metric and raise the alarm?|CPU metric,threshold alarm|Watch the metric in CloudWatch.|AWS CloudTrail~CloudTrail records API activity, not CPU utilization.|+Amazon CloudWatch~It collects EC2 metrics and supports threshold-based alarms.|AWS Config~Config evaluates resource configuration rather than utilization over time.|AWS Artifact~Artifact gives access to compliance reports and agreements, not live metric alarms.
2.2|Monitoring and audit|Core|cloudwatch,cloudtrail,config|After someone deleted a security group yesterday, an auditor needs the identity and timestamp of the DeleteSecurityGroup API request. Which service should the auditor consult?|API request,caller identity,timestamp|Follow the API trail in CloudTrail.|AWS Config~A configuration timeline can show that the group changed or disappeared, but the API event is the direct record of who called it.|Amazon CloudWatch~It can receive CloudTrail logs if configured, but it does not originate the AWS API audit record.|Amazon GuardDuty~GuardDuty detects suspicious activity but is not the authoritative record of the specific API call.|+AWS CloudTrail~CloudTrail records management API activity with caller and timestamp details.
2.2|Monitoring and audit|Applied|cloudwatch,cloudtrail,config|Compliance needs a timeline of settings for recorded S3 buckets and a rule that evaluates whether those buckets are configured for public read access. Which service provides both?|configuration timeline,compliance rule,bucket settings|Config records and checks settings.|+AWS Config~It records resource configurations and evaluates them against rules.|AWS CloudTrail~CloudTrail shows API actions but does not maintain evaluated configuration compliance by itself.|Amazon CloudWatch~CloudWatch monitors metrics and logs, not the resource configuration history and rules requested.|Amazon Macie~Macie can report certain S3 security issues and discover sensitive data, but it does not provide the requested Config rule history.
`,
  },
  {
    id: 'lab-guardduty-inspector-macie-detective',
    title: 'Amazon GuardDuty vs Amazon Inspector vs Amazon Macie vs Amazon Detective',
    choices: ['guardduty', 'inspector', 'macie', 'detective'],
    visual: 'Suspicious activity → GuardDuty   |   Vulnerable software → Inspector   |   Sensitive S3 data → Macie   |   Investigate findings → Detective',
    decision: [
      { signal: 'Detect suspicious behavior or potential compromise', choice: 'guardduty' },
      { signal: 'Assess supported workloads for vulnerabilities and unintended network exposure', choice: 'inspector' },
      { signal: 'Discover sensitive content in S3 objects', choice: 'macie' },
      { signal: 'Correlate activity and investigate relationships around a security finding', choice: 'detective' },
    ],
    mnemonic: 'GuardDuty detects threats, Inspector scans, Macie classifies, Detective investigates.',
    questions: `
2.4|Security findings|Applied|guardduty,inspector,macie,detective|A security team wants a managed alert when EC2 network activity suggests a compromised instance is communicating with known malicious infrastructure. Which service fits?|suspicious network behavior,threat detection|GuardDuty looks for signs of compromise.|Amazon Inspector~Inspector identifies vulnerabilities and unintended network exposure rather than live threat behavior.|Amazon Detective~Detective helps investigate suspicious behavior once a lead exists.|+Amazon GuardDuty~GuardDuty analyzes activity and threat intelligence to generate findings about potential compromise.|Amazon Macie~Macie focuses on sensitive data and security posture in S3, not suspicious EC2 communications.
2.4|Security findings|Core|guardduty,inspector,macie,detective|A team wants newly published package CVEs surfaced automatically for its supported EC2 instances and eligible ECR container images. Which service fits?|package CVEs,EC2 and ECR,vulnerability scanning|Inspector checks the software inventory.|Amazon GuardDuty~GuardDuty detects threats and can scan for malware, but it is not the requested package CVE assessment service.|+Amazon Inspector~Inspector continuously assesses supported workloads for known software vulnerabilities.|Amazon Macie~Macie classifies data in S3 rather than inspecting software packages.|Amazon Detective~Detective connects investigative evidence rather than scanning packages for vulnerabilities.
2.4|Security findings|Core|guardduty,inspector,macie,detective|A privacy team needs to find customer identifiers stored inside unknown S3 objects, not just check whether bucket policies are public. Which service should it enable?|sensitive content,S3 objects,data discovery|Macie classifies what is inside the bucket.|Amazon Detective~Detective investigates activity relationships rather than classifying stored personal data.|Amazon Inspector~Inspector assesses software vulnerabilities, not the contents of S3 documents.|Amazon GuardDuty~GuardDuty can detect suspicious S3 activity but does not classify personal data in objects.|+Amazon Macie~Macie discovers and reports sensitive data in S3 objects using managed or custom identifiers.
2.4|Security findings|Applied|guardduty,inspector,macie,detective|An analyst already has a GuardDuty finding and wants to trace the relationships among the flagged IAM role, IP addresses, and activity around the event. Which service is designed for that investigation?|existing finding,related entities,investigation|Detective follows the evidence after a finding.|+Amazon Detective~It organizes activity and entity relationships in a behavior graph to support the investigation.|Amazon GuardDuty~It generated the original threat finding; Detective is the purpose-built investigation tool here.|Amazon Inspector~Inspector scans supported workloads for vulnerabilities rather than correlating the incident entities.|Amazon Macie~Macie discovers sensitive S3 data rather than reconstructing activity around IAM roles.
`,
  },
  {
    id: 'lab-shield-waf-firewall-manager',
    title: 'AWS Shield vs AWS WAF vs AWS Firewall Manager',
    choices: ['shield', 'waf', 'firewall-manager'],
    visual: 'DDoS protection → Shield   |   Inspect HTTP requests → WAF   |   Enforce policies across accounts → Firewall Manager',
    decision: [
      { signal: 'Protect supported public resources against distributed denial of service', choice: 'shield' },
      { signal: 'Allow, block, or rate-limit HTTP requests based on request attributes', choice: 'waf' },
      { signal: 'Apply and monitor supported security policies across an AWS organization', choice: 'firewall-manager' },
    ],
    mnemonic: 'Shield absorbs DDoS, WAF filters web requests, Firewall Manager rolls out policies.',
    questions: `
2.4|Edge and firewall security|Applied|shield,waf,firewall-manager|A public Network Load Balancer with Elastic IP addresses needs enhanced protection from volumetric DDoS attacks. The company already has an eligible support plan and wants access to the Shield Response Team. Which option fits?|volumetric DDoS,Elastic IP,Shield Response Team|Shield Advanced is the dedicated DDoS protection option.|AWS WAF~WAF inspects HTTP requests on supported integrations rather than protecting these Elastic IPs against network-layer floods.|+AWS Shield Advanced~It provides enhanced DDoS protection for supported resources and access to the Shield Response Team subject to support requirements.|AWS Firewall Manager~It can administer Shield Advanced policies centrally, but Shield Advanced supplies the DDoS protection.|Amazon GuardDuty~It detects potentially malicious activity rather than mitigating volumetric DDoS floods.
2.4|Edge and firewall security|Core|shield,waf,firewall-manager|An application behind an Application Load Balancer must reject HTTP requests that match managed SQL injection rules and rate-limit requests to a login path. Which service evaluates those requests?|HTTP path,rules and rate limiting,SQL injection defense|WAF checks the web request.|AWS Shield~Shield focuses on DDoS protection; AWS WAF evaluates the requested HTTP rules.|AWS Firewall Manager~It deploys security policies across accounts, while WAF performs the actual request inspection.|Security groups~They filter by network attributes such as IP and port, not HTTP path or payload patterns.|+AWS WAF~A web ACL can apply managed application-layer rules and rate-based rules to requests.
2.4|Edge and firewall security|Applied|shield,waf,firewall-manager|A security team needs to apply a common WAF policy to supported load balancers across many AWS accounts, including new resources that fall within scope. Which service centralizes that rollout?|multiple accounts,common policy,automatic coverage|Firewall Manager manages the fleet's policy.|+AWS Firewall Manager~It centrally applies supported firewall policies across an organization and can remediate newly in-scope resources.|AWS WAF~It supplies web ACLs and request filtering but does not on its own enforce an organization-wide policy rollout.|AWS Shield~It supplies DDoS protection rather than centrally deploying WAF policies.|Amazon GuardDuty~It detects potential threats rather than deploying web ACLs.
`,
  },
  {
    id: 'lab-kms-cloudhsm-secrets-manager',
    title: 'AWS KMS vs AWS CloudHSM vs AWS Secrets Manager',
    choices: ['kms', 'cloudhsm', 'secrets-manager'],
    visual: 'AWS-integrated key → KMS   |   Customer-controlled dedicated HSM → CloudHSM   |   Stored and rotated credential → Secrets Manager',
    decision: [
      { signal: 'Manage encryption keys that integrate directly with AWS services', choice: 'kms' },
      { signal: 'Use dedicated single-tenant HSMs and manage cryptographic users directly', choice: 'cloudhsm' },
      { signal: 'Store, retrieve, and rotate credentials or API secrets', choice: 'secrets-manager' },
    ],
    mnemonic: 'KMS manages keys, CloudHSM gives you dedicated hardware, Secrets Manager rotates secrets.',
    questions: `
2.4|Encryption and secrets|Core|kms,cloudhsm,secrets-manager|A company wants S3 server-side encryption with a customer-managed key and key policies that it controls, without running dedicated hardware. Which service supplies that key?|SSE-KMS,customer-managed key,key policy|KMS integrates with S3 encryption.|AWS CloudHSM~CloudHSM can underpin a KMS custom key store, but it adds dedicated HSMs the company does not require.|AWS Secrets Manager~It stores application secrets and uses KMS for encryption; it does not supply the S3 key.|+AWS KMS~A customer-managed KMS key can be selected for SSE-KMS and controlled with its key policy.|AWS Certificate Manager~It manages TLS certificates rather than supplying an SSE-KMS encryption key.
2.4|Encryption and secrets|Applied|kms,cloudhsm,secrets-manager|A payment application must use a dedicated single-tenant HSM cluster, access it directly through PKCS #11, and administer its own cryptographic users. Which service fits?|single-tenant HSM,direct PKCS #11 access,crypto users|Direct control of dedicated HSMs points to CloudHSM.|+AWS CloudHSM~It provides dedicated HSMs and customer-managed cryptographic users and interfaces.|AWS KMS~Standard KMS provides a managed key API, not direct PKCS #11 access to dedicated appliances.|AWS Secrets Manager~It stores and rotates credentials rather than exposing an HSM interface.|AWS Certificate Manager~It provisions or manages certificates, not a dedicated HSM cluster for application operations.
2.3|Encryption and secrets|Applied|kms,cloudhsm,secrets-manager|An application must retrieve its RDS database password at runtime. The security team wants the stored password and database credential to rotate together without embedding either in code. Which service fits?|database password,rotation,application retrieval|Rotate the credential with Secrets Manager, not just its encryption key.|AWS KMS~KMS can encrypt a stored secret, but key rotation does not change the RDS login password.|AWS CloudHSM~It secures cryptographic keys but does not expose a credential store with database password rotation.|AWS Certificate Manager~It manages certificates rather than RDS login credentials.|+AWS Secrets Manager~It stores secrets for runtime retrieval and supports rotating credentials for supported databases.
`,
  },
  {
    id: 'lab-iam-iam-identity-center-cognito',
    title: 'IAM vs IAM Identity Center vs Amazon Cognito',
    choices: ['iam', 'iam-identity-center', 'cognito'],
    visual: 'Workload permissions → IAM role   |   Employee sign-in → IAM Identity Center portal   |   Customer sign-in → Cognito user pool',
    decision: [
      { signal: 'Grant a user or workload AWS resource permissions using policies and roles', choice: 'iam' },
      { signal: 'Give employees federated access to multiple AWS accounts using permission sets', choice: 'iam-identity-center' },
      { signal: 'Add sign-up and sign-in for users of a web or mobile application', choice: 'cognito' },
    ],
    mnemonic: 'IAM grants AWS permissions, Identity Center signs in the workforce, Cognito signs in customers.',
    questions: `
2.3|Identity and access|Core|iam,iam-identity-center,cognito|A Lambda function must read only one private S3 prefix without an embedded access key. What should the developer configure?|workload identity,least privilege,no static access keys|Give the function an IAM execution role.|Amazon Cognito user pool~It authenticates application users, not the Lambda execution environment.|+IAM execution role~Lambda assumes its execution role and gets temporary credentials scoped by the role's policies.|IAM Identity Center permission set~Permission sets primarily assign workforce access to AWS accounts, not the Lambda execution identity.|AWS Secrets Manager secret~Storing a static access key would not satisfy the requirement for role-based temporary credentials.
2.3|Identity and access|Applied|iam,iam-identity-center,cognito|Employees must sign in once with a corporate identity provider and select authorized AWS accounts and roles from one portal. Administrators want centralized permission-set assignments. Which service fits?|corporate IdP,account portal,permission sets|Identity Center is the workforce front door.|AWS IAM alone~Individual IAM roles can trust a provider, but IAM alone does not provide the requested centralized access portal and permission sets.|Amazon Cognito~It primarily signs users into web and mobile applications, not a workforce AWS account portal.|+AWS IAM Identity Center~It integrates with a workforce directory or identity provider and centralizes access via permission sets and the AWS access portal.|AWS Organizations~It groups AWS accounts and enforces governance policies but does not provide employee sign-in.
2.3|Identity and access|Core|iam,iam-identity-center,cognito|A retailer needs shoppers to self-register in its mobile application and receive tokens after signing in. The shoppers should not be AWS console users. Which option fits?|customer self-registration,mobile sign-in,tokens|Cognito user pools handle app sign-in.|+Amazon Cognito user pool~It provides app user directories, sign-up, authentication, and token issuance.|AWS IAM users~They represent identities for AWS access rather than a customer signup flow for the retailer's app.|AWS IAM Identity Center~It is intended for workforce access rather than public customer registration.|Amazon Cognito identity pool~An identity pool exchanges identities for temporary AWS credentials; the user pool supplies registration and sign-in.
`,
  },
  {
    id: 'lab-security-groups-network-acls',
    title: 'Security groups vs network ACLs',
    choices: ['security-groups', 'network-acls'],
    visual: 'Packet → subnet boundary (network ACL) → network interface (security group); only the security group tracks the connection',
    decision: [
      { signal: 'Set allow-only rules on a resource network interface with automatic return traffic', choice: 'security-groups' },
      { signal: 'Apply numbered allow and deny rules at the subnet boundary in both directions', choice: 'network-acls' },
    ],
    mnemonic: 'Security groups remember connections; subnet ACLs check both directions.',
    questions: `
3.5|VPC traffic controls|Applied|security-groups,network-acls|A database must accept connections only from interfaces associated with the application tier's security group. Other workloads share the database subnet. Which control should the team use?|per-interface rule,reference another security group|Reference the application group in the database group.|Network ACL~It applies to the subnet and matches addresses, not another security group's membership.|VPC route table~It chooses a next hop but does not allow access based on a source security group.|+Security group~The database's security group can allow traffic from interfaces associated with the application's security group.|AWS WAF~WAF inspects supported HTTP traffic, not database connections at a network interface.
3.5|VPC traffic controls|Applied|security-groups,network-acls|A team wants one explicit deny rule at the VPC subnet boundary for a partner CIDR that would otherwise match a broader allow rule. The rule must cover every interface in the subnet. Which control fits?|explicit deny,subnet boundary,rule order|Use a lower-numbered deny in a subnet ACL.|+Network ACL~A subnet ACL supports ordered allow and deny rules, so an earlier matching deny takes precedence.|Security group~Security groups only have allow rules and are associated with resource interfaces.|VPC route table~It selects routes by destination and is not an inbound subnet allow and deny filter.|AWS WAF~It can block HTTP requests by IP but does not filter all traffic at the subnet boundary.
3.5|VPC traffic controls|Applied|security-groups,network-acls|An auditor permits outbound HTTPS from a specific EC2 interface and wants only the replies to those allowed connections to pass back automatically, without an inbound ephemeral-port rule on that interface. Which control has that behavior?|reply traffic,stateful behavior,one interface|A stateful security group recognizes the response.|Network ACL~It is stateless and needs matching rules for return traffic in the other direction.|Internet gateway~It connects a VPC to the internet but does not provide per-interface connection rules.|VPC route table~It forwards traffic by destination without recognizing replies to allowed connections.|+Security group~It tracks allowed connections and automatically allows return traffic, subject to other network controls.
`,
  },
  {
    id: 'lab-internet-gateway-nat-gateway',
    title: 'Internet gateway vs NAT gateway',
    choices: ['internet-gateway', 'nat-gateway'],
    visual: 'Public instance ↔ internet gateway ↔ internet; private IPv4 instance → public NAT gateway → internet gateway → internet',
    decision: [
      { signal: 'Give a public subnet a direct route to and from the internet', choice: 'internet-gateway' },
      { signal: 'Allow private IPv4 resources to initiate internet connections without public IPs of their own', choice: 'nat-gateway' },
    ],
    mnemonic: 'An internet gateway is the front door; a public NAT gateway lets private instances call out.',
    questions: `
3.5|VPC internet routing|Core|internet-gateway,nat-gateway|An EC2 web server has a public IPv4 address and allows HTTPS in its security group. Clients on the internet must initiate connections to it. What should the subnet's default route target?|public address,inbound connections,default route|Public subnet routing uses an internet gateway.|NAT gateway~A public NAT gateway does not accept unsolicited connections on behalf of this server.|+Internet gateway~With an attached internet gateway and a default route to it, the public address can be used for internet traffic if the network rules allow it.|VPC peering connection~Peering connects two VPCs rather than providing internet access.|Egress-only internet gateway~It is for outbound-only IPv6 and does not meet the inbound IPv4 requirement.
3.5|VPC internet routing|Applied|internet-gateway,nat-gateway|Private-subnet instances have only private IPv4 addresses and must download updates from public repositories. A public subnet already has a route to an internet gateway. What should the private subnet's default route target?|outbound updates,private IPv4,no public instance addresses|Route private IPv4 egress through public NAT.|Internet gateway~Routing directly to it will not give these instances internet access without their own public IPv4 addresses.|Gateway VPC endpoint~A gateway endpoint reaches supported services such as S3 or DynamoDB, not arbitrary package repositories.|Egress-only internet gateway~It handles outbound IPv6, not private IPv4 address translation.|+Public NAT gateway~Deployed in the public subnet, it translates outbound private IPv4 traffic and lets response traffic return.
3.5|VPC internet routing|Applied|internet-gateway,nat-gateway|A VPC has an internet-facing load balancer and private workers that already route through a public NAT gateway. Which VPC component must the public subnets route to for both the load balancer and the NAT gateway to reach the internet?|shared internet edge,public subnet route,NAT upstream|Public NAT still needs an internet gateway upstream.|+Internet gateway~The load balancer and public NAT gateway use public subnets that route to the attached internet gateway.|Another public NAT gateway~It would also require an upstream internet gateway and would not provide inbound access to the load balancer.|Transit gateway~It connects networks but does not replace the VPC's public internet gateway.|Gateway VPC endpoint~It provides private access to specific AWS services rather than public internet routing.
`,
  },
  {
    id: 'lab-cloudfront-global-accelerator',
    title: 'Amazon CloudFront vs AWS Global Accelerator',
    choices: ['cloudfront', 'global-accelerator'],
    visual: 'HTTP viewer → CloudFront edge cache → origin; TCP or UDP client → Global Accelerator static IPs → healthy Regional endpoint',
    decision: [
      { signal: 'Deliver HTTP or HTTPS content and cache eligible responses at edge locations', choice: 'cloudfront' },
      { signal: 'Expose static anycast IPs and route TCP or UDP to healthy supported endpoints', choice: 'global-accelerator' },
    ],
    mnemonic: 'CloudFront brings content closer; Global Accelerator brings connections onto the AWS network sooner.',
    questions: `
3.5|Global traffic delivery|Core|cloudfront,global-accelerator|A documentation site serves the same static pages and images worldwide. It wants edge caches to reduce latency and offload its S3 origin. Which service fits?|cache repeat responses,HTTP content,S3 origin|CloudFront caches content at the edge.|AWS Global Accelerator~It routes traffic efficiently but does not cache HTTP responses.|Amazon Route 53~It answers DNS queries but does not cache the site's page and image payloads.|+Amazon CloudFront~A distribution can cache eligible content from S3 close to users.|AWS Direct Connect~It provides dedicated connectivity to AWS, not a worldwide caching layer for website visitors.
3.5|Global traffic delivery|Applied|cloudfront,global-accelerator|A multiplayer game uses UDP. Its clients need stable public entry IP addresses while traffic shifts between healthy Network Load Balancers in two AWS Regions. Which service fits?|UDP,static anycast IPs,Regional failover|Accelerate the connection, not a web object.|+AWS Global Accelerator~It provides static anycast IPs and routes UDP traffic to healthy Regional endpoints.|Amazon CloudFront~CloudFront is an HTTP content-delivery service, not a general-purpose UDP frontend.|Amazon Route 53~DNS can return healthy endpoints, but their public IPs are not held constant by DNS failover.|Application Load Balancer~It serves HTTP and HTTPS and does not provide this cross-Region UDP frontend.
3.5|Global traffic delivery|Applied|cloudfront,global-accelerator|A media publisher wants its private S3 video origin reachable through an HTTPS distribution that can require signed cookies for viewers and cache popular videos. Which service fits?|signed cookies,private S3 origin,edge cache|CloudFront controls viewer access to cached content.|AWS Global Accelerator~It forwards network traffic but does not issue viewer access decisions using signed cookies or cache video objects.|Amazon Route 53~DNS does not validate viewer authorization or serve videos.|Amazon API Gateway~It can authenticate API requests but is not the global CDN with signed cookies for this S3 origin.|+Amazon CloudFront~It supports signed cookies, edge caching, and origin access control for a private S3 bucket origin.
`,
  },
  {
    id: 'lab-direct-connect-vpn',
    title: 'AWS Direct Connect vs AWS Site-to-Site VPN',
    choices: ['direct-connect', 'vpn'],
    visual: 'Data center → dedicated connection or hosted partner connection → AWS; branch → encrypted IPsec tunnels over internet → AWS',
    decision: [
      { signal: 'Use a private network connection for predictable bandwidth and network performance', choice: 'direct-connect' },
      { signal: 'Quickly establish encrypted IPsec connectivity using existing internet access', choice: 'vpn' },
    ],
    mnemonic: 'Direct Connect is a private path; Site-to-Site VPN is an encrypted tunnel.',
    questions: `
3.5|Hybrid networking|Applied|direct-connect,vpn|A data center transfers large volumes to AWS every day. It wants a provisioned connection through an AWS partner so traffic need not traverse the public internet. Which service fits?|partner connection,steady transfer,private path|Direct Connect provides the private network path.|AWS Site-to-Site VPN~A standard internet-based Site-to-Site VPN encrypts traffic but does not provision this dedicated network path.|AWS Client VPN~It connects individual clients, not a provisioned data-center circuit.|VPC peering~It connects VPCs and does not extend an on-premises network to AWS.|+AWS Direct Connect~It provides dedicated or hosted connectivity to AWS through a Direct Connect location.
3.5|Hybrid networking|Core|direct-connect,vpn|A branch office needs to connect its entire LAN to a VPC this week using its existing ISP and an IPsec-capable router. Which service avoids waiting for a new connection to be provisioned?|branch LAN,existing ISP,IPsec-capable router|Use Site-to-Site VPN for an office network over the internet.|+AWS Site-to-Site VPN~It can establish encrypted IPsec tunnels between the customer gateway and AWS over the existing internet link.|AWS Direct Connect~It requires arranging dedicated or hosted connectivity and does not provide an internet IPsec tunnel by itself.|AWS Client VPN~It requires individual clients rather than a router-to-AWS tunnel for the LAN.|Amazon CloudFront~It delivers web content and does not connect site networks.
3.5|Hybrid networking|Applied|direct-connect,vpn|A company already uses Direct Connect as its primary path. It wants an independent path over its ISP to keep site-to-site traffic encrypted if the circuit goes down. What should it add?|backup path,existing internet link,encrypted traffic|An internet VPN can back up a private circuit.|Another AWS Direct Connect connection~A diverse second connection could improve resilience but would not use the requested ISP-based encrypted tunnel.|VPC peering~It cannot connect the on-premises router over its ISP.|+AWS Site-to-Site VPN~An internet-based IPsec VPN provides the requested backup path when route preferences are configured appropriately.|AWS Client VPN~It connects individual device clients rather than carrying traffic between the two networks.
`,
  },
  {
    id: 'lab-sqs-sns-eventbridge',
    title: 'Amazon SQS vs Amazon SNS vs Amazon EventBridge',
    choices: ['sqs', 'sns', 'eventbridge'],
    visual: 'Producer → SQS queue ← polling workers; publisher → SNS topic → subscribers; source → EventBridge bus → pattern-matching targets',
    decision: [
      { signal: 'Buffer work until a consumer can poll, process, and delete it', choice: 'sqs' },
      { signal: 'Publish a notification once and push it to subscribers of a topic', choice: 'sns' },
      { signal: 'Route structured events from different sources to targets using event patterns', choice: 'eventbridge' },
    ],
    mnemonic: 'SQS queues work, SNS notifies subscribers, EventBridge routes events by what happened.',
    questions: `
3.8|Application integration|Core|sqs,sns,eventbridge|Image processing jobs arrive faster than workers can handle during an upload burst. Workers need to poll a durable backlog and delete jobs only after success. Which service is the backlog?|durable backlog,worker polling,delete after success|A worker pulls from an SQS queue.|+Amazon SQS~A queue buffers jobs, allows workers to poll independently, and makes unfinished jobs visible again after the visibility timeout.|Amazon SNS~A topic pushes to subscribers but is not the backlog that workers poll and delete from.|Amazon EventBridge~An event bus routes events to targets rather than exposing a worker-polling queue.|AWS Step Functions~It coordinates workflow steps rather than serving as the requested polling backlog.
3.8|Application integration|Core|sqs,sns,eventbridge|An order system should publish one alert to a topic and have it pushed to email subscribers and multiple SQS queues. Which service provides the topic?|publish once,push fan-out,email subscribers|SNS sends one publication to many subscriptions.|Amazon SQS~A queue holds messages for consumers; it does not push a copy to each email and queue subscriber.|+Amazon SNS~An SNS topic fans a publication out to subscriptions, including supported email and SQS endpoints.|Amazon EventBridge~It can route events to targets such as SNS, but does not directly provide a topic with email and queue subscriptions.|AWS Step Functions~A workflow can call services but is not a subscription-based notification topic.
3.8|Application integration|Applied|sqs,sns,eventbridge|A team wants to consume supported SaaS partner events and AWS service events on managed event buses. It needs rules that match the event source, detail type, and fields before routing to different targets. Which service fits?|SaaS partner events,event buses,pattern rules|EventBridge matches structured events to target rules.|Amazon SNS~SNS can filter topic subscriptions, but it does not supply the requested partner event buses.|Amazon SQS~A queue buffers delivered events but does not match mixed-source events to targets.|Amazon CloudWatch Logs~It stores logs and can filter log subscriptions, but is not the partner event-bus service.|+Amazon EventBridge~It supports AWS and partner event sources and rules that route by structured event patterns.
`,
  },
  {
    id: 'lab-cloudformation-systems-manager',
    title: 'AWS CloudFormation vs AWS Systems Manager',
    choices: ['cloudformation', 'systems-manager'],
    visual: 'Infrastructure template → CloudFormation stack; running managed nodes → Systems Manager operations',
    decision: [
      { signal: 'Provision and update a set of AWS resources from a declarative stack template', choice: 'cloudformation' },
      { signal: 'Patch, access, or run operations on existing managed nodes', choice: 'systems-manager' },
    ],
    mnemonic: 'CloudFormation defines and deploys the stack; Systems Manager operates the fleet.',
    questions: `
3.1|Deployment and operations|Core|cloudformation,systems-manager|A team wants one versioned YAML template to create the same VPC, subnets, and application load balancer for development and production, then update each environment as a stack. Which service fits?|declarative infrastructure,repeatable stack,versioned template|CloudFormation turns a template into a stack.|AWS Systems Manager~It automates operations and can invoke other services, but is not the declarative stack engine described.|AWS Config~Config tracks resource configuration and compliance rather than provisioning a stack from a template.|+AWS CloudFormation~It creates and updates collections of resources as stacks from declarative templates.|Amazon CloudWatch~It monitors running infrastructure and does not create these environments.
3.1|Deployment and operations|Applied|cloudformation,systems-manager|A company needs scheduled OS patching and patch compliance reporting for managed EC2 instances and managed on-premises servers. Which service fits?|OS patching,managed nodes,hybrid fleet|Systems Manager Patch Manager maintains nodes.|AWS CloudFormation~It can deploy supporting infrastructure, but it does not scan and patch the fleet's operating systems itself.|+AWS Systems Manager~Patch Manager can scan and patch supported managed nodes and report patch compliance.|AWS CloudTrail~It records API activity but does not install OS updates or assess patch compliance.|Amazon EventBridge~It can schedule or route an event but does not apply or assess OS patches.
3.1|Deployment and operations|Applied|cloudformation,systems-manager|Operators need occasional interactive shell access to managed EC2 instances in private subnets. They do not want to open inbound SSH or distribute SSH keys. Which option fits?|interactive session,no inbound SSH,managed instances|Session Manager opens the shell without inbound SSH.|+AWS Systems Manager Session Manager~It opens IAM-authorized sessions using configured agent connectivity without requiring inbound SSH access.|AWS CloudFormation~It can deploy prerequisites but does not provide the interactive session.|EC2 key pair~A key pair uses a key distribution and SSH-based workflow the operators want to avoid.|VPC peering~Peering connects networks but does not broker an authenticated shell session.
`,
  },
  {
    id: 'lab-cost-explorer-budgets-pricing-calculator',
    title: 'AWS Cost Explorer vs AWS Budgets vs AWS Pricing Calculator',
    choices: ['cost-explorer', 'budgets', 'pricing-calculator'],
    visual: 'Investigate the bill → Cost Explorer   |   Watch a threshold → Budgets   |   Estimate a proposed workload → Pricing Calculator',
    decision: [
      { signal: 'Break down actual AWS spending or usage and inspect trends', choice: 'cost-explorer' },
      { signal: 'Notify someone when actual or forecasted costs exceed a budget threshold', choice: 'budgets' },
      { signal: 'Model estimated costs for proposed resources using expected usage', choice: 'pricing-calculator' },
    ],
    mnemonic: 'Explorer explains, Budgets alerts, Calculator estimates.',
    questions: `
4.2|Cost management tools|Applied|cost-explorer,budgets,pricing-calculator|Last quarter's bill rose unexpectedly. Finance wants an interactive chart of actual cost grouped by service and filtered by linked account. Which tool should it use?|historical spend,group by service,linked-account filter|Explore the cost that already happened.|AWS Budgets~Budgets can track spend against thresholds, but Cost Explorer is designed for interactive breakdowns and trends.|+AWS Cost Explorer~It filters and groups historical cost and usage data for analysis.|AWS Pricing Calculator~It estimates hypothetical usage rather than analyzing the actual bill.|AWS Trusted Advisor~It can surface cost optimization recommendations but is not the requested interactive spending breakdown.
4.2|Cost management tools|Core|cost-explorer,budgets,pricing-calculator|A team wants finance notified automatically if forecasted AWS cost for the month exceeds a team-defined threshold. It does not want to check a dashboard daily. Which tool fits?|forecast threshold,automatic notification|Budgets compares spend with a limit and sends an alert.|AWS Cost Explorer~It can show forecasts but is not the tool for creating budget threshold notifications.|AWS Pricing Calculator~It models expected charges from inputs but does not track forecasted account spending against a budget.|AWS CloudTrail~It records AWS API activity rather than monitoring cost forecasts.|+AWS Budgets~A cost budget can notify subscribers when forecasted spending exceeds its configured threshold.
4.2|Cost management tools|Core|cost-explorer,budgets,pricing-calculator|Before deploying anything, an architect wants to estimate the monthly cost of a proposed EC2 and S3 setup using expected instance hours and storage volumes. Which tool fits?|before deployment,assumed usage,service pricing|Calculate a design before it runs.|+AWS Pricing Calculator~It takes proposed resource and usage assumptions and estimates charges without requiring deployment.|AWS Cost Explorer~It reports and forecasts based on actual cost and usage rather than constructing this service-by-service estimate from architecture assumptions.|AWS Budgets~It monitors cost or usage against limits instead of pricing an undeployed design.|AWS Organizations~It can consolidate bills across accounts but does not model this proposed workload.
`,
  },
  {
    id: 'lab-reserved-instances-savings-plans-spot-instances',
    title: 'Reserved Instances vs Savings Plans vs Spot Instances',
    choices: ['reserved-instances', 'savings-plans', 'spot-instances'],
    visual: 'Match EC2 attributes → Reserved Instance discount   |   Commit dollars per hour → Savings Plans   |   Accept interruption → Spot',
    decision: [
      { signal: 'Discount predictable matching EC2 usage; a zonal EC2 RI can also reserve capacity', choice: 'reserved-instances' },
      { signal: 'Commit to eligible usage in dollars per hour instead of a particular instance configuration', choice: 'savings-plans' },
      { signal: 'Use spare EC2 capacity for work that can tolerate interruptions', choice: 'spot-instances' },
    ],
    mnemonic: 'Reserved matches EC2 attributes, Savings Plans commit spend, Spot trades continuity for price.',
    questions: `
4.1|Compute pricing models|Applied|reserved-instances,savings-plans,spot-instances|A company will run the same EC2 configuration in a particular AZ for a year. It wants a term discount and a capacity reservation in that AZ through the same purchase. Which option meets both requirements?|steady matching EC2 usage,specific AZ,discount plus capacity|A zonal RI combines matching billing benefits with capacity.|Amazon EC2 Spot Instances~Spot uses spare capacity and does not reserve it for this workload.|Compute Savings Plans~They provide a commitment discount but do not reserve capacity in an AZ.|+Zonal EC2 Reserved Instance~A matching zonal RI supplies the term discount and reserves EC2 capacity in the selected AZ.|Regional EC2 Reserved Instance~It can provide a discount but does not reserve capacity in a specific AZ.
4.1|Compute pricing models|Applied|reserved-instances,savings-plans,spot-instances|A company has predictable baseline compute spend but expects to move work among EC2 instance families, AWS Fargate, and AWS Lambda. It can commit to a dollar amount per hour. Which discount can follow that eligible usage?|dollars per hour,EC2 plus Fargate and Lambda|Compute Savings Plans follow eligible compute spend.|+Compute Savings Plans~They discount eligible EC2, Fargate, and Lambda usage in exchange for an hourly spending commitment for a term.|EC2 Reserved Instances~They discount matching EC2 usage, not Lambda or Fargate usage.|Amazon EC2 Spot Instances~Spot discounts spare EC2 capacity but does not apply a shared commitment discount to Fargate and Lambda.|EC2 Instance Savings Plans~They apply to a selected EC2 instance family in a Region rather than covering all three services.
4.1|Compute pricing models|Core|reserved-instances,savings-plans,spot-instances|A rendering farm writes checkpoints and retries interrupted work. It wants discounted EC2 capacity for sporadic bursts without a one- or three-year commitment. Which option best matches the job?|checkpointed batch work,interruptions allowed,no long-term commitment|Put retryable jobs on Spot.|EC2 Reserved Instances~The term commitment is a poor match for sporadic demand with no long-term commitment.|Compute Savings Plans~The hourly spending commitment could go unused between bursts.|EC2 On-Demand Instances~They avoid long-term commitments but do not provide the spare-capacity discount the job can use.|+Amazon EC2 Spot Instances~Spot offers spare EC2 capacity at a discount, and checkpointing makes interruptions tolerable.
`,
  },
  {
    id: 'lab-organizations-control-tower',
    title: 'AWS Organizations vs AWS Control Tower',
    choices: ['organizations', 'control-tower'],
    visual: 'Organizations groups accounts, sets permission limits, and consolidates bills; Control Tower uses Organizations to set up and govern a landing zone',
    decision: [
      { signal: 'Group accounts into organizational units, apply SCPs directly, or consolidate billing', choice: 'organizations' },
      { signal: 'Set up a governed landing zone and provision standardized accounts with Account Factory', choice: 'control-tower' },
    ],
    mnemonic: 'Organizations supplies the account structure; Control Tower sets up the governed landing zone.',
    questions: `
4.2|Multi-account governance|Core|organizations,control-tower|A company wants a management account to pay one consolidated AWS bill for several member accounts while retaining the ability to see usage by account. It does not need a landing zone. Which service provides consolidated billing?|one bill,member accounts,central payer|Consolidated billing comes from Organizations.|AWS Control Tower~It uses AWS Organizations; consolidated billing is an Organizations feature and does not require a landing zone.|+AWS Organizations~It brings member accounts under consolidated billing for the management account while retaining account-level cost information.|AWS Cost Explorer~It analyzes costs but does not establish a consolidated payer relationship.|AWS Budgets~It monitors budget thresholds but does not combine account bills.
2.2|Multi-account governance|Applied|organizations,control-tower|A company wants to set up a governed multi-account landing zone with centralized logging, turn on controls, and provision standardized new accounts through Account Factory. Which service fits?|landing zone,centralized logging,Account Factory|Account Factory is part of Control Tower.|AWS Organizations~It supplies the account hierarchy and policy foundation but does not provide the turnkey landing zone and Account Factory.|AWS Config~It evaluates resource configurations but does not provision standardized accounts through Account Factory.|AWS CloudTrail~It records API activity but does not orchestrate a multi-account landing zone.|+AWS Control Tower~It orchestrates the landing zone, governance controls, and account provisioning using services including Organizations.
2.2|Multi-account governance|Applied|organizations,control-tower|A security team that does not use a landing zone wants to attach a custom service control policy to an organizational unit to limit member-account permissions, even when local IAM policies allow an action. Which service accepts the policy attachment?|custom SCP,organizational unit,permission ceiling|An SCP in Organizations sets a ceiling; it does not grant permissions.|+AWS Organizations~It lets the team attach SCPs to organizational units to limit available permissions in affected member accounts.|AWS Control Tower~Some controls use SCPs, but attaching this custom SCP directly to the OU is an Organizations operation and does not require Control Tower.|AWS IAM Identity Center~Its permission sets grant workforce access rather than setting this organization-wide permission ceiling.|AWS Config~It evaluates resource configuration rather than bounding what IAM principals can do.
`,
  },
  {
    id: 'lab-support-plans',
    title: 'AWS Support plans',
    choices: ['support-basic', 'support-business-plus', 'support-enterprise', 'support-unified'],
    visual: 'Basic → account and billing · Business Support+ → 24/7 engineers · Enterprise → designated TAM · Unified Operations → designated domain specialist and proactive operations',
    decision: [
      { signal: 'Need only account and billing help, service health information, or self-service resources', choice: 'support-basic' },
      { signal: 'Need round-the-clock access to technical support engineers without a designated TAM', choice: 'support-business-plus' },
      { signal: 'Need a designated TAM and a 15-minute response target for production-critical cases', choice: 'support-enterprise' },
      { signal: 'Need a designated Domain Specialist Engineer and workload-specific operational support', choice: 'support-unified' },
    ],
    mnemonic: 'Basic: billing. Business+: engineers. Enterprise: TAM. Unified: embedded expertise.',
    // Current named plans: https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html
    questions: `
4.3|AWS Support plans|Core|support-basic,support-business-plus,support-enterprise,support-unified|A learner needs help understanding an unexpected account charge and wants access to AWS service health information. No technical support cases are needed. What is the lowest sufficient plan?|billing question,service health,no technical cases|Basic covers billing and self-service resources.|+Basic Support~It includes account and billing help and access to service health information without a paid technical support plan.|AWS Business Support+~It adds paid technical support engineers that the learner does not require.|AWS Enterprise Support~A designated TAM and production-critical response benefits are unnecessary for a billing question.|AWS Unified Operations~Specialist-led operational support exceeds the requested account help.
4.3|AWS Support plans|Applied|support-basic,support-business-plus,support-enterprise,support-unified|A small business needs 24/7 access to Cloud Support Engineers via phone, web, and chat. It does not need a designated TAM. What is the lowest current plan that meets the requirement?|24/7 technical help,phone web and chat,no designated TAM|Business Support+ brings engineers around the clock.|Basic Support~It provides account and billing help but not round-the-clock engineer access for technical cases.|AWS Enterprise Support~It meets the technical support requirement but adds a designated TAM and is not the lowest sufficient plan.|+AWS Business Support+~It offers 24/7 access to Cloud Support Engineers through the requested channels.|AWS Unified Operations~It includes a higher level of operational and specialist support than required.
4.3|AWS Support plans|Applied|support-basic,support-business-plus,support-enterprise,support-unified|A production team needs a designated Technical Account Manager for ongoing guidance and a response target of 15 minutes or faster for production-critical cases. It does not require a designated Domain Specialist Engineer. What is the lowest sufficient plan?|designated TAM,15-minute production-critical response|Enterprise adds a designated TAM.|AWS Business Support+~It offers 24/7 technical help but not a designated TAM or the specified 15-minute response target.|+AWS Enterprise Support~It includes a designated TAM and a response target of up to 15 minutes for production-critical cases.|Basic Support~It does not include production technical support or a designated TAM.|AWS Unified Operations~It meets stronger operational requirements but is not the lowest plan that satisfies these needs.
4.3|AWS Support plans|Applied|support-basic,support-business-plus,support-enterprise,support-unified|For a critical workload, a company wants both a designated TAM and a designated Domain Specialist Engineer, plus workload reviews and personalized operational runbooks. Which plan fits?|designated Domain Specialist Engineer,critical workload reviews,personalized runbooks|Unified Operations adds dedicated domain expertise.|AWS Enterprise Support~It includes a designated TAM but not the designated Domain Specialist Engineer benefit described.|AWS Business Support+~It provides technical support access but not these designated roles.|Basic Support~It does not include paid operational guidance or these designated roles.|+AWS Unified Operations~It provides the designated TAM and Domain Specialist Engineer, with critical workload reviews and personalized runbooks.
`,
  },
  {
    id: 'lab-high-availability-fault-tolerance-disaster-recovery',
    title: 'High availability vs fault tolerance vs disaster recovery',
    choices: ['high-availability', 'fault-tolerance', 'disaster-recovery'],
    visual: 'Failure → brief failover and high uptime (HA) / workload continues through the fault (FT) / restore after a disaster to recovery targets (DR)',
    decision: [
      { signal: 'Minimize downtime through redundancy and fast failover; brief disruption is acceptable', choice: 'high-availability' },
      { signal: 'Keep operating through a defined component failure without service interruption', choice: 'fault-tolerance' },
      { signal: 'Recover after a major disruption within recovery time and data-loss objectives', choice: 'disaster-recovery' },
    ],
    mnemonic: 'HA minimizes downtime, FT keeps going through the fault, DR restores service after disaster.',
    questions: `
1.1|Reliability concepts|Applied|high-availability,fault-tolerance,disaster-recovery|A storefront runs in two AZs. If one fails, a load balancer routes requests to healthy instances, but a brief interruption during detection is acceptable. Which design goal is emphasized?|redundancy,fast failover,brief disruption acceptable|High availability keeps downtime short.|Fault tolerance~The stated target allows a brief interruption, so continuous operation through the fault is not required.|Disaster recovery~Recovery after a major loss is not the focus of this automatic failover design.|+High availability~Redundancy and quick failover minimize downtime without requiring uninterrupted processing.|Elasticity~Adjusting capacity to demand is a different goal from maintaining uptime during failures.
1.1|Reliability concepts|Applied|high-availability,fault-tolerance,disaster-recovery|A payment service must keep accepting and processing requests without visible interruption if one processing node fails. The design has redundant processors and enough capacity to continue during that fault. Which goal is most specific?|defined node failure,no service interruption,spare capacity|Fault tolerance means work continues through the fault.|High availability~High availability is a broader uptime goal and can allow a short failover interruption.|+Fault tolerance~The requirement is continuous operation through the specified node failure.|Disaster recovery~Recovery after a disruption is not enough when processing must never stop for this failure.|Scalability~Growth capacity does not by itself guarantee continued service during failure.
1.1|Reliability concepts|Core|high-availability,fault-tolerance,disaster-recovery|A team prepares backups and a runbook to restore its application in a second Region after losing the primary Region. Time to recovery must stay under two hours and data loss under 15 minutes. What is this planning called?|major disruption,secondary Region,RTO and RPO|Disaster recovery uses time and data-loss targets.|+Disaster recovery~A restore strategy constrained by recovery time and recovery point objectives is a disaster recovery plan.|High availability~Routine uptime and rapid failover are not the central goal of this restore-after-disaster scenario.|Fault tolerance~A backup restore assumes an interruption, which does not meet continuous operation through the fault.|Agility~Fast experimentation does not define business recovery targets.
`,
  },
  {
    id: 'lab-scalability-elasticity-agility',
    title: 'Scalability vs elasticity vs agility',
    choices: ['scalability', 'elasticity', 'agility'],
    visual: 'Sustained growth → more capacity (scalability) · spikes and lulls → capacity follows demand (elasticity) · new idea → quick experiment (agility)',
    decision: [
      { signal: 'Raise supported throughput or capacity as the workload grows', choice: 'scalability' },
      { signal: 'Add and release capacity as demand rises and falls', choice: 'elasticity' },
      { signal: 'Provision quickly to experiment, iterate, or deliver changes sooner', choice: 'agility' },
    ],
    mnemonic: 'Scalability handles growth, elasticity follows demand, agility speeds up change.',
    questions: `
1.1|Cloud benefits|Applied|scalability,elasticity,agility|A company expects its sustained transaction volume to triple next year. It redesigns the service so operators can add replicas to handle that larger steady workload without degrading performance. Which cloud concept is emphasized?|sustained growth,add replicas,larger steady workload|Scalability is the ability to handle a larger load.|+Scalability~The design supports growth by expanding capacity and preserving performance.|Elasticity~The scenario does not require capacity to rise and fall with changing demand.|Agility~Getting experiments or changes into users' hands faster is not the stated goal.|High availability~The change is about steady workload capacity, not minimizing downtime from failures.
1.1|Cloud benefits|Core|scalability,elasticity,agility|An online store adds capacity automatically during an hourly promotion and removes it when traffic returns to normal. It wants to pay for extra capacity only while demand needs it. Which benefit is most specific?|spike and lull,automatic scale-out and scale-in|Elasticity stretches and shrinks capacity.|Scalability~The system can scale, but adding and releasing capacity with a temporary demand swing specifically demonstrates elasticity.|Agility~Agility concerns how quickly teams can act or experiment, not matching runtime capacity to traffic.|Fault tolerance~The scenario responds to traffic demand rather than component failure.|+Elasticity~Capacity expands and contracts to match demand instead of staying provisioned for the peak.
1.1|Cloud benefits|Core|scalability,elasticity,agility|A product team can create a test environment in minutes, try a feature, and discard the environment that afternoon instead of waiting weeks for hardware procurement. Which business benefit is illustrated?|rapid provisioning,shorter experiment cycle|Agility is how fast the team can try a change.|Scalability~There is no requirement to increase sustained application throughput.|+Agility~Quick, on-demand provisioning shortens the time needed to experiment and deliver changes.|Elasticity~The benefit is faster experimentation, not dynamically matching application capacity to traffic.|Disaster recovery~A disposable experiment is not a strategy for restoring a disrupted production system.
`,
  },
];

/** CLF-C02 comparison labs. */
export const { comparisons: clfComparisons, questions: comparisonQuestions } = defineLabs(labs);
