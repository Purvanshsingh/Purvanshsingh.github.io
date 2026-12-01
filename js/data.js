/* Single source of truth for the whole site.
   The page, the embedding map and the playground agent all read from here. */
window.PS = {
  profile: {
    name: 'Purvansh Singh',
    title: 'Senior Data Scientist & AI Architect',
    badge: 'Databricks Solution Architect Champion',
    location: 'Jaipur, India',
    relocation: 'Bengaluru',
    email: 'purvanshsingh@gmail.com',
    summary:
      'Senior Data Scientist & AI Architect at Celebal Technologies and a Databricks Solution Architect Champion, with 5+ years shipping AI/ML and generative AI to production across BFSI, agriculture, hospitality, manufacturing and retail.',
    focus:
      'Specialities: agentic AI, RAG architectures, LLM fine-tuning and evaluation, and the MLOps that keeps it all alive on AWS, Azure and Databricks.'
  },

  links: {
    linkedin: 'https://www.linkedin.com/in/purvanshsingh/',
    github: 'https://github.com/Purvanshsingh',
    medium: 'https://medium.com/@purvanshsingh',
    kaggle: 'https://www.kaggle.com/purvanshsingh'
  },

  experience: [
    {
      id: 'celebal-technologies',
      org: 'Celebal Technologies',
      role: 'Senior Data Scientist & AI Architect',
      start: '2021-08',
      end: null,
      tags: ['BFSI', 'Agriculture', 'Hospitality', 'Manufacturing', 'Retail', 'AWS', 'Azure', 'Databricks'],
      points: [
        'Led design, development and production deployment of enterprise AI/ML and generative AI solutions across five industries on AWS, Azure and Databricks.',
        'Architected enterprise-grade MLOps frameworks: distributed ML pipelines, multi-model and multi-region deployments, automated CI/CD, lifecycle management and governance.',
        'Designed scalable agentic AI systems — LLMs, multi-agent orchestration, Model Context Protocol (MCP), tool calling and model-agnostic explainability.',
        'Built end-to-end RAG architectures, LLM fine-tuning pipelines (PEFT) and evaluation frameworks over enterprise knowledge repositories.',
        'Implemented cross-cloud ML integrations, model serving and centralized observability with MLflow, Datadog, AWS SageMaker and Databricks.',
        'Productionized classical ML and deep learning for predictive analytics, demand forecasting, NLP and predictive maintenance.',
        'Customer-facing technical advisory and solution architecture through Databricks Professional Services engagements — scalability, reliability, cost.',
        'Worked with Databricks product teams on emerging AI/ML capabilities; built the Brick Builder accelerators Konverto (multi-agent RAG platform) and AMIGA (agentic migration assistant).'
      ]
    },
    {
      id: 'google-summer-of-code',
      org: 'Google Summer of Code',
      role: 'Open Source Developer',
      start: '2021-05',
      end: '2021-08',
      url: 'https://summerofcode.withgoogle.com/archive/2021/projects/6125469409214464',
      tags: ['Hydra', 'Semantic Web', 'RDF', 'Pytest', 'GCP'],
      points: [
        'Developed a Hydra-powered REST API for FinTech loan-portfolio management using the Non-Performing Loan (NPL) ontology from Open Risk.',
        'Applied Semantic Web and Linked Data technologies, transforming financial vocabularies and database templates into RDF for semantic interoperability.',
        'Extended the Hydrus open-source framework with dynamic API routes, automated tests (Pytest, Postman) and a deployment on Google Cloud Platform.'
      ]
    },
    {
      id: 'ineuron-ai',
      org: 'iNeuron.ai',
      role: 'Machine Learning Intern',
      start: '2020-07',
      end: '2020-09',
      tags: ['AutoML', 'EDA', 'Python', 'Matplotlib', 'Seaborn'],
      points: [
        'Developed an AutoML solution automating the ML lifecycle: preprocessing, feature engineering, model selection and evaluation.',
        'Led the EDA & Modeling team designing automated workflows for statistical analysis, data cleaning, visualization and model development.',
        'Engineered automated feature-engineering and analytical reporting pipelines, cutting manual effort and improving reproducibility.'
      ]
    }
  ],

  projects: [
    {
      id: 'ttm',
      name: 'Talk To My Model',
      short: 'TTM',
      alias: '@champion',
      kind: 'Agentic AI · Explainable ML',
      span: 7,
      feature: true,
      blurb:
        'A model-agnostic agent platform that lets business users interrogate enterprise ML models in plain language — predictions, feature attributions, sensitivity and what-if analysis — through MCP tools over live SageMaker endpoints.',
      metrics: [['6', 'explainability methods'], ['MCP · A2A · AG-UI', 'protocols spoken']],
      stack: ['AWS Strands Agents', 'MCP', 'SageMaker', 'SHAP', 'LIME', 'PDP / ICE', 'Global Surrogates', 'Azure AI Foundry'],
      keys: ['ttm', 'talk to my model', 'explainab', 'shap', 'lime', 'what-if', 'what if', 'strands', 'interpretab', 'a2a', 'ag-ui']
    },
    {
      id: 'mlops',
      name: 'Global Enterprise MLOps Platform',
      alias: '@production',
      kind: 'Platform Engineering',
      span: 5,
      blurb:
        'Production MLOps for distributed ML pipelines: multi-model, multi-region deployments, automated CI/CD and full lifecycle management — bridging Databricks and AWS SageMaker under Unity Catalog governance.',
      metrics: [['Multi-region', 'multi-model serving'], ['Databricks ⇄ SageMaker', 'cross-cloud']],
      stack: ['Databricks', 'SageMaker', 'Unity Catalog', 'MLflow', 'Datadog', 'AWS Lambda', 'CI/CD'],
      keys: ['mlops platform', 'enterprise mlops', 'mlops', 'multi-region', 'ci/cd', 'cicd', 'observab', 'datadog', 'unity catalog', 'governance', 'deployment']
    },
    {
      id: 'cubby',
      name: 'Cubby — Intelligent Concierge',
      alias: '@production',
      kind: 'Generative AI · RAG',
      span: 6,
      blurb:
        'An award-winning multilingual travel concierge. Azure OpenAI and LangChain, wired to weather, search and document-intelligence tools, shipped on AKS behind an Azure DevOps pipeline.',
      metrics: [['−30%', 'live-agent queries'], ['1M', 'queries / month'], ['2024', 'SBR Tech Excellence Award']],
      stack: ['Azure OpenAI', 'LangChain', 'Azure AI Search', 'Document Intelligence', 'AKS', 'Azure DevOps'],
      url: 'https://www.discoverasr.com/en',
      urlLabel: 'where it lives',
      keys: ['cubby', 'concierge', 'chatbot', 'travel', 'hospitality', 'rag', 'langchain', 'azure openai', 'award', 'multilingual']
    },
    {
      id: 'gearbox',
      name: 'Gearbox Health Monitoring',
      alias: '@production',
      kind: 'Predictive Maintenance',
      span: 6,
      blurb:
        'One-second sensor telemetry streamed through Azure IoT Hub and Stream Analytics into ADLS Gen2. A Random Forest classifier flags gearbox faults early, containerized and served from AKS.',
      metrics: [['0.946', 'F1 score'], ['1 s', 'sensor interval']],
      stack: ['Azure IoT Hub', 'Stream Analytics', 'ADLS Gen2', 'Azure ML', 'Random Forest', 'AKS'],
      keys: ['gearbox', 'predictive maintenance', 'maintenance', 'iot', 'sensor', 'random forest', 'manufacturing', 'streaming', 'f1']
    },
    {
      id: 'finetune',
      name: 'Fine-tuning LLMs on Databricks',
      alias: '@research',
      kind: 'LLM · NLP',
      span: 4,
      blurb:
        'Automated training-data pipelines, instruction fine-tuning of LLaMA, continued fine-tuning on BFSI data and PEFT on Mixtral — benchmarked, with findings shared with Databricks and Microsoft teams.',
      metrics: [['LLaMA · Mixtral', 'models tuned']],
      stack: ['Databricks', 'PEFT', 'Instruction tuning', 'BFSI'],
      keys: ['fine-tun', 'finetun', 'fine tun', 'llama', 'mixtral', 'peft', 'lora', 'bfsi', 'instruction']
    },
    {
      id: 'databricksmcp',
      name: 'DatabricksMCP',
      alias: '@open-source',
      kind: 'Enterprise AI Infrastructure',
      span: 4,
      blurb:
        'A policy-first MCP server for the Databricks platform: secure tool execution, approval gates before anything risky, and an audit trail for everything.',
      metrics: [['63', 'read tools'], ['11', 'platform domains']],
      stack: ['MCP', 'Databricks', 'Python', 'Policy engine'],
      url: 'https://github.com/Purvanshsingh/DatabricksMCP',
      urlLabel: 'source on GitHub',
      keys: ['databricksmcp', 'databricks mcp', 'mcp server', 'policy', 'audit', 'approval', 'open source', 'open-source', 'opensource']
    },
    {
      id: 'atlas',
      name: 'LLM Atlas',
      alias: '@open-source',
      kind: 'LLM Training, Visualised',
      span: 4,
      blurb:
        'Train a GPT-style transformer from scratch in your browser: tokenization, embeddings, self-attention, training dynamics and text generation — each step visible.',
      metrics: [['100%', 'in-browser']],
      stack: ['Transformers', 'JavaScript', 'Web Workers'],
      url: 'https://purvanshsingh.github.io/LLM-Atlas/',
      urlLabel: 'open the live project',
      keys: ['atlas', 'llm atlas', 'transformer', 'gpt', 'from scratch', 'tokeniz', 'attention', 'open source', 'open-source', 'opensource', 'visual']
    },
    {
      id: 'brickbuilder',
      name: 'Konverto & AMIGA',
      alias: '@accelerators',
      kind: 'Databricks Brick Builder',
      span: 12,
      strip: true,
      blurb:
        'Two Brick Builder accelerators built alongside Databricks product teams: Konverto, a multi-agent RAG platform, and AMIGA, an agentic migration assistant.',
      metrics: [['2', 'accelerators shipped']],
      stack: ['Multi-agent RAG', 'Agentic migration', 'Databricks'],
      keys: ['konverto', 'amiga', 'brick builder', 'accelerator', 'migration', 'multi-agent', 'multi agent']
    }
  ],

  skills: [
    {
      id: 'genai', label: 'GenAI & Agentic AI', color: '#ff4a1c',
      items: ['LLMs', 'RAG', 'MCP', 'Multi-Agent Systems', 'LLM Fine-Tuning', 'PEFT', 'LangChain', 'LangGraph', 'Strands Agents', 'AutoGen', 'Hugging Face', 'Agent Evaluation']
    },
    {
      id: 'ml', label: 'ML & Deep Learning', color: '#62d6ff',
      items: ['Statistical Modeling', 'NLP', 'Transformers', 'Time Series Forecasting', 'XGBoost', 'Model Evaluation', 'Explainable AI', 'SHAP', 'LIME']
    },
    {
      id: 'mlops', label: 'MLOps & AI Engineering', color: '#c9f73a',
      items: ['MLflow', 'CI/CD', 'Model Serving', 'Model Registry', 'Model Monitoring', 'Observability', 'Datadog', 'Docker', 'Git', 'Pytest']
    },
    {
      id: 'lang', label: 'Programming & Frameworks', color: '#ffcf4a',
      items: ['Python', 'SQL', 'PySpark', 'NumPy', 'Pandas', 'Scikit-learn', 'PyTorch', 'TensorFlow', 'FastAPI', 'Flask']
    },
    {
      id: 'data', label: 'Big Data & Distributed', color: '#b9a2ff',
      items: ['Apache Spark', 'Databricks Lakehouse', 'Unity Catalog', 'Delta Lake', 'Lakeflow', 'Distributed Processing', 'Streaming Pipelines']
    },
    {
      id: 'cloud', label: 'Cloud Ecosystem', color: '#ff7fc2',
      items: ['AWS SageMaker', 'AWS Bedrock', 'AWS Lambda', 'Amazon S3', 'Azure ML', 'Azure OpenAI', 'Azure AI Foundry', 'Azure AI Search', 'Azure Data Factory', 'AKS', 'GCP']
    }
  ],

  /* extra words that should resolve to a skill in search */
  skillAliases: {
    'kubernetes': 'AKS', 'k8s': 'AKS', 'llm': 'LLMs', 'agents': 'Multi-Agent Systems', 'agentic': 'Multi-Agent Systems',
    'multi-agent': 'Multi-Agent Systems', 'spark': 'Apache Spark', 'databricks': 'Databricks Lakehouse', 'lakehouse': 'Databricks Lakehouse',
    'sagemaker': 'AWS SageMaker', 'bedrock': 'AWS Bedrock', 'lambda': 'AWS Lambda', 'aws': 'AWS SageMaker', 's3': 'Amazon S3',
    'azure': 'Azure ML', 'openai': 'Azure OpenAI', 'fine-tuning': 'LLM Fine-Tuning', 'finetuning': 'LLM Fine-Tuning',
    'lora': 'PEFT', 'xai': 'Explainable AI', 'explainability': 'Explainable AI', 'forecasting': 'Time Series Forecasting',
    'huggingface': 'Hugging Face', 'sklearn': 'Scikit-learn', 'deep learning': 'PyTorch', 'adf': 'Azure Data Factory',
    'monitoring': 'Model Monitoring', 'cicd': 'CI/CD', 'streaming': 'Streaming Pipelines', 'delta': 'Delta Lake'
  },

  certs: [
    { name: 'Databricks Solution Architect Champion', by: 'Databricks', url: 'https://credentials.databricks.com/02c22460-993e-431d-bfcc-7effeda9dc83#acc.a6mFlNzO' },
    { name: 'Databricks Machine Learning Professional', by: 'Databricks', url: 'https://credentials.databricks.com/cd94995b-80ba-454e-a121-ba71e86582c5#acc.jp2VUQmw' },
    { name: 'Databricks Certified Machine Learning Associate', by: 'Databricks', url: 'https://credentials.databricks.com/e33251ce-b6e4-4cea-9fe3-9d50ebfadb6a' },
    { name: 'Databricks Certified Generative AI Fundamentals', by: 'Databricks', url: 'https://credentials.databricks.com/98144433-530d-4f32-bcca-854b746e5a0e' },
    { name: 'Machine Learning Engineer Nanodegree', by: 'Udacity', url: 'https://www.udacity.com/certificate/EGEYUACK' },
    { name: 'Applied Data Science with Python — Specialization', by: 'University of Michigan · Coursera', url: 'https://www.coursera.org/account/accomplishments/specialization/PSN6FJ6MN7EJ' },
    { name: 'Statistics with Python — Specialization', by: 'University of Michigan · Coursera', url: 'https://www.coursera.org/account/accomplishments/specialization/87Y2BU8438RP' },
    { name: 'Kaggle Notebook Expert', by: 'Kaggle', url: 'https://www.kaggle.com/purvanshsingh' }
  ],

  awards: [
    { year: '2025', name: 'Databricks Solution Architect Champion', note: 'Recognised by Databricks', url: 'https://credentials.databricks.com/02c22460-993e-431d-bfcc-7effeda9dc83#acc.XisD1Sp9' },
    { year: '—', name: 'Tata Motors Agentic AI Hackathon — Winner', note: 'An agentic AI solution for enterprise data challenges' },
    { year: '2024', name: 'SBR Technology Excellence Award', note: 'Contributor to the award-winning Cubby GenAI solution' },
    { year: '—', name: 'Technical Speaker — FOSS Jaipur', note: 'Conference talk', url: 'https://www.linkedin.com/posts/jaipurfoss-rajasthan-opensource-share-7054733266574094337-XWYS/' },
    { year: '2021', name: 'Google Summer of Code', note: 'Open Source Developer', url: 'https://summerofcode.withgoogle.com/archive/2021/projects/6125469409214464' }
  ],

  education: [
    { what: 'M.Tech, Artificial Intelligence', where: 'IIT Jodhpur', when: 'in progress · class of ’29' },
    { what: 'B.Tech, Computer Science', where: 'Poornima Institute of Engineering & Technology', when: '2018 – 2022' },
    { what: 'Machine Learning Engineer Nanodegree', where: 'Udacity', when: '2020' }
  ],

  /* hero sentence: "I build <slot 0> that <slot 1>."  [text, logit] */
  slots: [
    [
      ['enterprise AI systems', 3.0],
      ['agentic AI platforms', 2.3],
      ['MLOps platforms', 1.6],
      ['RAG pipelines', 1.5],
      ['models that explain themselves', 0.9],
      ['LLMs with better manners', 0.2],
      ['agents that read the policy first', -0.2]
    ],
    [
      ['actually reach production', 3.0],
      ['scale across clouds and regions', 2.1],
      ['answer a million queries a month', 1.5],
      ['business users can interrogate', 1.2],
      ['survive Monday-morning traffic', 0.4],
      ['ask before doing anything scary', 0.1],
      ['don’t hallucinate in front of the client', -0.3]
    ]
  ]
};
