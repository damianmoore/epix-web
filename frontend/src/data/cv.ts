/** Damian's CV, from cv.md in the cv-generator project. Leave out the phone number and personal email: this is public. */

export const skills = [
  { area: 'Data and AI', text: 'RAG, MCP, agentic and spec-driven development, AWS Bedrock, PyTorch, TensorFlow, Spark ML, MMLSpark, scikit-learn, Pandas.' },
  { area: 'Backend', text: 'Python (Django, Flask), TypeScript (Express and Next.js), APIs (REST, FastAPI, DRF, GraphQL), performance optimisation, task queues.' },
  { area: 'Frontend', text: 'TypeScript, React, Next.js, Redux, PWAs, Tailwind, graphics (WebGL, SVG, Canvas), streaming (audio and video APIs), real time (WebSockets).' },
  { area: 'DevOps', text: 'Terraform, CI/CD, Docker, Kubernetes, GitHub Actions, Linux, cloud (mainly AWS and GCP).' },
  { area: 'Mobile', text: 'React Native (Android and iOS), CI/CD (GitHub and Xcode Cloud), review/publishing.' },
  { area: 'Testing', text: 'Unit, E2E, TDD, BDD, Playwright, Cypress, Selenium.' },
]

/** Newest first. */
export const jobs = [
  {
    company: 'IFS / 7bridges',
    role: 'AI Architect / Tech Lead (Contract)',
    dates: 'Apr 2026 to Nov 2026',
    text: 'Led a new team of four contractors, assembled for the project, building an AI-first integration product that connects customers’ ERP systems to the IFS.ai Logistics platform, from greenfield research to a staged customer release. Designed the architecture (Django, React, Terraform on GCP) and a LiteLLM gateway routing agentic workloads to Claude and Vertex AI. Created the team’s spec-driven delivery pipeline: Claude skills that take a Jira card through planning, implementation, adversarial review, browser verification and merge request, with reviewer feedback captured as rules for future runs, steadily reducing review rework. Because the product itself is agentic, new ERP integrations no longer need hand-built connector code.',
  },
  {
    company: 'UK Government',
    role: 'Senior AI Engineer (Contract)',
    dates: 'Sep 2025 to Mar 2026',
    text: 'Designed and shipped AI-powered internal tools using TypeScript, Next.js and the Vercel AI SDK, with AWS Bedrock as the LLM provider and Terraform for infrastructure. Delivered RAG pipelines, MCP connectors built with FastMCP, and coding assistants that improved productivity across the organisation, all within strict government security and compliance constraints.',
  },
  {
    company: 'Genomics England',
    role: 'Senior Backend Developer (Contract)',
    dates: 'Sep 2024 to Jul 2025',
    text: 'Genomics England run the Generation Study, a nationwide programme that tests variants in newborn babies’ DNA to detect over 200 rare but treatable conditions. Designed and built the case-tracking system for DNA samples and patient communication in Python, Django and DRF. Integrated event data from external systems using EventBridge, Lambdas and Terraform. Developed a state-machine simulator to validate workflow logic with the principal product manager. By running every scenario they could devise through it, we eliminated ambiguity and achieved full consensus before committing to implementation.',
  },
  {
    company: 'Propelr',
    role: 'DevOps Engineer (Contract)',
    dates: 'Jan 2023 to Feb 2023',
    text: 'Three-week engagement to containerise services, set up CI/CD with GitHub Actions and deploy to Kubernetes on AWS EKS/Fargate using Terraform.',
  },
  {
    company: 'Hoop',
    role: 'Lead Developer (Contract)',
    dates: 'Nov 2021 to present',
    text: 'Returned as sole developer to rescue and relaunch this family activities app. Replaced the outsourced development team, then rebuilt and shipped the React Native mobile app, backend APIs, infrastructure and web presence single-handedly. Continue to maintain and develop the product, owning the full technical stack plus marketing and growth strategy.',
  },
  {
    company: 'ihateironing',
    role: 'Lead Developer (Contract)',
    dates: 'Jul 2020 to Sep 2021',
    text: 'Took ownership of the entire technical operation for a dry-cleaning booking platform serving the UK and New York: feature development, payment processing overhaul, React Native mobile app and AWS infrastructure.',
  },
  {
    company: 'Xperta',
    role: 'Fullstack Developer (Contract)',
    dates: 'Apr 2020 to Oct 2021',
    text: 'Took over a legal-tech marketplace (TypeScript/React, Python/Django) from an agency. Feature development, bug fixes and roadmap refinement.',
  },
  {
    company: 'Tandem Bank',
    role: 'Principal Data Engineer (Permanent)',
    dates: 'Feb 2018 to Dec 2019',
    text: 'Hired as the first Python engineer at a challenger bank building its Data Science capability from scratch. Took ML models from Data Science PoCs through to production, rewriting, optimising and operationalising them for the cloud. Shipped models for spend prediction, safe-to-save calculation, fraud detection and marketing attribution across Spark/Jupyter/Livy on EMR, TensorFlow/Keras on Fargate, Kinesis event streams, Lambda and an S3-backed data lake. Built the surrounding APIs, libraries, CI infrastructure, coding standards and internal tooling. Grew and managed the in-house data engineering team, including coordination with an outsourced team in Poland.',
  },
  {
    company: 'Hoop',
    role: 'Senior Developer (Contract, then permanent)',
    dates: 'Feb 2015 to Jan 2018',
    text: 'Early tech hire at a family activities platform that grew to over 1M users. Architected a microservice layer over RabbitMQ, built a custom CMS in React/Redux/Django, and established the Docker/Kubernetes CI/CD pipeline.',
  },
]

export const earlierJobs = [
  { company: 'FusePump', dates: 'Dec 2014', text: 'Advised on Python/Django best practices and set up automated testing for an e-commerce services company.' },
  { company: 'Ostmodern', dates: 'Aug to Nov 2014', text: 'Sole backend developer on two Django projects: a football statistics site (Django/Wagtail) and a healthcare exercise platform.' },
  { company: 'Pancentric Digital', dates: 'Feb to Jul 2014', text: 'Django agency work including real-time bus tracking sites and a reusable social media competition app.' },
  { company: 'onefinestay', dates: 'Jan 2012 to Jan 2014', text: 'Luxury accommodation platform: payment processing, booking flows, custom CMS and APIs for native mobile apps.' },
  { company: 'ReportLab', dates: 'Sep 2008 to Jan 2012', text: 'Built web applications for travel, finance and print industries; contributed to the open-source ReportLab PDF library.' },
]

export const interests = 'Programming, web development, open source software, collaboration, design, photography, electronics, network security, the environment, 3D printing, CNC machining, snowboarding, playing saxophone.'

export const education = [
  { place: 'Essex University', dates: '2005 to 2008', text: 'B.Sc. (Hons.) Computer Science' },
  { place: 'Norton Knatchbull School', dates: '1998 to 2005', text: 'A-levels: ICT, Business Studies, Product Design' },
]
