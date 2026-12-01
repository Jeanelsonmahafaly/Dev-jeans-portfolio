import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Activity,
  Bot,
  Boxes,
  Cloud,
  Database,
  FileText,
  Layers,
  Network,
  ReceiptText,
  ScanEye,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

/** Technologies affichées sur la carte ; le reste est dans la fenêtre de détail. */
const PREVIEW_TECH = 4;

const ExperienceSection = () => {
  const { t, i18n } = useTranslation();
  const isFrench = Boolean(i18n.language?.startsWith('fr'));
  const [visibleItems, setVisibleItems] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.getAttribute('data-index') || '0');
            setVisibleItems(prev => [...prev, index]);
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = ref.current?.querySelectorAll('[data-index]');
    elements?.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const getTechIcon = (name) => {
    const techIcons = {
      'Entity Framework Core': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg',
      'Spring Boot': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg',
      'Ajax': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jquery/jquery-original.svg',
      'Ngrok': 'https://cdn.simpleicons.org/ngrok/10B981',
      'MCP': 'https://cdn.simpleicons.org/modelcontextprotocol/10B981',
      'VLM': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'OpenAI': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'Ampalibe': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'API Geotab': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      '.NET': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg',
      'React': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
      'ASP.NET Core': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg',
      'Docker': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg',
      'Azure': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg',
      'Azure DevOps': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg',
      'Azure SQL': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/microsoftsqlserver/microsoftsqlserver-plain.svg',
      'Entity Framework': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg',
      'GitLab': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/gitlab/gitlab-original.svg',
      'Jira': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jira/jira-original.svg',
      'Symfony': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/symfony/symfony-original.svg',
      'Angular': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angularjs/angularjs-original.svg',
      'Webpack': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/webpack/webpack-original.svg',
      'jQuery': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jquery/jquery-original.svg',
      'Kubernetes': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg',
      'Firebase': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg',
      'Flutter': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg',
      'MySQL': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg',
      'GitHub': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
      'Python': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'TensorFlow': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg',
      'Keras': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/keras/keras-original.svg',
      'Jupyter': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jupyter/jupyter-original.svg',
      'Power BI': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/microsoftsqlserver/microsoftsqlserver-plain.svg',
      'Oracle': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/oracle/oracle-original.svg',
      'FastAPI': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg',
      'Scikit-learn': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scikitlearn/scikitlearn-original.svg',
      'Selenium': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/selenium/selenium-original.svg',
      'Beautiful Soup': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'LangGraph': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'LangSmith': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'RAG': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'LLM': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'LangChain': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'Ollama': 'https://cdn.simpleicons.org/ollama/FFFFFF',
      'Qwen': 'https://cdn.simpleicons.org/qwen',
      'PaddleOCR': 'https://cdn.simpleicons.org/paddlepaddle',
      'Qdrant': 'https://cdn.simpleicons.org/qdrant',
      'PostgreSQL': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
      'Redis': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg',
      'JWT': 'https://cdn.simpleicons.org/jsonwebtokens',
      'CI/CD': 'https://cdn.simpleicons.org/gitlabci',
      'Llama': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'OpenBao': 'https://cdn.simpleicons.org/vault',
      'Keycloak': 'https://cdn.simpleicons.org/keycloak',
      'RabbitMQ': 'https://cdn.simpleicons.org/rabbitmq',
      'OpenSearch': 'https://cdn.simpleicons.org/opensearch',
      'API PISTE': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'Chorus Pro': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'Factur-X': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'UBL': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
      'CII': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
    };
    
    return techIcons[name] || 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/devicon/devicon-original.svg';
  };

  const getExperiences = () => {
    return [
      {
        period: isFrench ? "Fév 2026 - À ce jour" : "Feb 2026 - Present",
        company: "VISIOcompte",
        position: "Data & AI Engineer",
        location: "Madagascar",
        type: "CDI",
        description: isFrench ? (
          <>
            Conception et développement de solutions IA & Data à forte valeur métier : extraction et traitement de données, services applicatifs, agents RAG intégrés et automatisation des processus.{' '}
            <strong className="text-emerald-400/95 font-semibold">À la croisée du métier et de la conformité réglementaire</strong>
            , pilotage de la bascule vers la facturation électronique : transformation des factures historiques en flux normés, interfaçage{' '}
            <strong className="text-white">API PISTE</strong> et <strong className="text-white">Chorus Pro</strong>, formats{' '}
            <strong className="text-white">Factur-X</strong>, <strong className="text-white">UBL</strong> et <strong className="text-white">CII</strong>, dans une logique de PDP agréée par l&apos;État français et conforme aux normes AFNOR.
          </>
        ) : (
          <>
            Design and development of high business value AI and Data solutions: data extraction and processing, application services, embedded RAG agents and process automation.{' '}
            <strong className="text-emerald-400/95 font-semibold">At the intersection of business and regulatory compliance</strong>
            , driving the shift to e-invoicing: turning legacy invoices into standardized flows, integrating the{' '}
            <strong className="text-white">API PISTE</strong> and <strong className="text-white">Chorus Pro</strong>, with{' '}
            <strong className="text-white">Factur-X</strong>, <strong className="text-white">UBL</strong> and <strong className="text-white">CII</strong> formats, within a PDP model approved by the French State and compliant with AFNOR standards.
          </>
        ),
        highlights: [
          {
            icon: Bot,
            title: isFrench ? "Développement IA" : "AI development",
            detail: isFrench ? "Agents RAG et agents IA, modèles locaux (Ollama, VLM / Llama)" : "RAG and AI agents, local models (Ollama, VLM / Llama)"
          },
          {
            icon: FileText,
            title: isFrench ? "Traitement de documents" : "Document processing",
            detail: isFrench ? "Extraction et exploitation intelligente des données" : "Intelligent data extraction and use"
          },
          {
            icon: Database,
            title: isFrench ? "Collecte de données" : "Data collection",
            detail: isFrench ? "Selenium, Beautiful Soup, pipelines de données métier" : "Selenium, Beautiful Soup, business data pipelines"
          },
          {
            icon: ReceiptText,
            title: isFrench ? "Plateforme de facturation" : "E-invoicing platform",
            detail: isFrench ? "Création : Factur-X, UBL, CII, API PISTE, Chorus Pro" : "Built with Factur-X, UBL, CII, API PISTE, Chorus Pro"
          }
        ],
        tasks: isFrench ? [
          "Extraction et collecte de données (Selenium, Beautiful Soup) pour alimenter les pipelines de données métier",
          "Développement de services applicatifs et d'API orientés données avec FastAPI",
          "Conception d'agents RAG et d'agents IA intégrés aux applications existantes",
          "Traitement intelligent des documents : extraction et exploitation des données",
          "Intégration de moteurs IA locaux (Ollama, VLM / Llama) pour des déploiements on-premise",
          "Création de la plateforme de facturation électronique : API PISTE, Chorus Pro, formats Factur-X / UBL / CII et flux PDP agréée par l'État français",
          "Automatisation des workflows métier pour améliorer la productivité opérationnelle",
          "Optimisation des applications existantes pour réduire la latence et améliorer les performances",
          "Mise en place de RabbitMQ pour l'orchestration des messages entre services et intégration d'OpenSearch pour accélérer la recherche et l'exécution des requêtes",
          "Sécurisation : OpenBao pour la gestion sécurisée des secrets, Keycloak pour la gestion des rôles et des permissions"
        ] : [
          "Data extraction and collection (Selenium, Beautiful Soup) to feed business data pipelines",
          "Development of data-oriented application services and APIs with FastAPI",
          "Design of RAG agents and AI agents integrated into existing applications",
          "Intelligent document processing: data extraction and use",
          "Integration of local AI engines (Ollama, VLM / Llama) for on-premise deployments",
          "Creation of the e-invoicing platform: API PISTE, Chorus Pro, Factur-X / UBL / CII formats and PDP flow approved by the French State",
          "Business workflow automation to improve operational productivity",
          "Optimization of existing applications to reduce latency and improve performance",
          "RabbitMQ setup for message orchestration between services and OpenSearch integration to speed up search and query execution",
          "Security: OpenBao for secure secrets management, Keycloak for role and permission management"
        ],
        technologies: ["Python", "FastAPI", "LangChain", "Ollama", "LLM", "VLM", "RAG", "Selenium", "Beautiful Soup", "PostgreSQL", "Redis", "RabbitMQ", "OpenSearch", "Docker", "Azure", "GitLab", "Keycloak", "OpenBao", "API PISTE", "Chorus Pro", "Factur-X", "UBL", "CII"],
        duration: isFrench ? "En cours" : "Ongoing",
        startDate: new Date('2026-02-01')
      },
      {
        period: isFrench ? "Juin 2025 - Fév 2026" : "June 2025 - Feb 2026",
        company: "ESN ILOMAD",
        position: "Backend & AI Developer",
        location: "Madagascar",
        type: "CDI",
        description: isFrench
          ? "Conception et développement de solutions backend et d'automatisation basées sur l'IA."
          : "Design and development of backend and AI-based automation solutions.",
        highlights: [
          {
            icon: Bot,
            title: isFrench ? "Automatisation IA" : "AI automation",
            detail: isFrench ? "LLM, RAG et LangChain" : "LLM, RAG and LangChain"
          },
          {
            icon: Network,
            title: isFrench ? "Backend microservices" : "Microservices backend",
            detail: isFrench ? "Conception et développement de services" : "Service design and development"
          },
          {
            icon: ShieldCheck,
            title: isFrench ? "API REST sécurisées" : "Secure REST APIs",
            detail: isFrench ? "ASP.NET Core, Entity Framework Core" : "ASP.NET Core, Entity Framework Core"
          },
          {
            icon: Cloud,
            title: isFrench ? "Cloud & CI/CD" : "Cloud & CI/CD",
            detail: isFrench ? "Azure DevOps, App Service, Azure SQL" : "Azure DevOps, App Service, Azure SQL"
          }
        ],
        tasks: isFrench ? [
          "Intégration de solutions d'automatisation basées sur l'IA (LLM, RAG, LangChain)",
          "Développement de services backend dans une architecture microservices",
          "Conception et implémentation d'API REST sécurisées avec ASP.NET Core",
          "Gestion des données avec Entity Framework Core et Azure SQL",
          "Mise en place de pipelines CI/CD avec Azure DevOps et déploiement sur Microsoft Azure (App Service, Azure SQL)",
          "Collaboration avec l'équipe projet via Jira et gestion du code source avec GitLab"
        ] : [
          "Integration of AI-based automation solutions (LLM, RAG, LangChain)",
          "Development of backend services in a microservices architecture",
          "Design and implementation of secure REST APIs with ASP.NET Core",
          "Data management with Entity Framework Core and Azure SQL",
          "CI/CD pipelines with Azure DevOps and deployment on Microsoft Azure (App Service, Azure SQL)",
          "Team collaboration via Jira and source code management with GitLab"
        ],
        technologies: [".NET", "ASP.NET Core", "Entity Framework Core", "React", "Docker", "Azure DevOps", "Azure SQL", "GitLab", "Jira", "LLM", "RAG", "LangChain", "MCP"],
        duration: isFrench ? "9 mois" : "9 months",
        startDate: new Date('2025-06-01')
      },
      {
        period: isFrench ? "Nov 2024 - Avril 2025" : "Nov 2024 - April 2025",
        company: "EMIT – Université de Fianarantsoa",
        position: isFrench ? "AI & Machine Learning Engineer – Projets académiques" : "AI & Machine Learning Engineer – Academic Projects",
        location: "Fianarantsoa, Madagascar",
        type: isFrench ? "Mémoire de Master 2" : "Master's Thesis",
        description: isFrench
          ? "Solutions d'IA appliquées à la vision par ordinateur, à l'analyse de données télématiques et aux systèmes conversationnels."
          : "AI solutions applied to computer vision, telematics data analysis and conversational systems.",
        highlights: [
          {
            icon: ScanEye,
            title: isFrench ? "Vision par ordinateur" : "Computer vision",
            detail: isFrench ? "Classification d’images (CNN)" : "Image classification (CNN)"
          },
          {
            icon: Activity,
            title: isFrench ? "Détection d’anomalies" : "Anomaly detection",
            detail: isFrench ? "Données de véhicules connectés" : "Connected vehicle data"
          },
          {
            icon: Database,
            title: isFrench ? "Pipelines de données" : "Data pipelines",
            detail: isFrench ? "API Geotab, tableau de bord, carte" : "Geotab API, dashboard, map"
          },
          {
            icon: Bot,
            title: isFrench ? "Assistant RAG" : "RAG assistant",
            detail: isFrench ? "LLM, LangChain, Qdrant" : "LLM, LangChain, Qdrant"
          }
        ],
        tasks: isFrench ? [
          "Classification d'images à l'aide de réseaux de neurones convolutifs (CNN)",
          "Entraînement de modèles de détection d'anomalies sur des données télématiques de véhicules connectés",
          "Mise en place de pipelines d'ingestion et de stockage des données télématiques via l'API Geotab",
          "Visualisation et analyse des données : tableau de bord de suivi des anomalies et interface cartographique de suivi en temps réel et de reconstruction d'itinéraires",
          "Développement d'un assistant conversationnel basé sur le RAG avec LLM, LangChain et Qdrant"
        ] : [
          "Image classification using convolutional neural networks (CNN)",
          "Training of anomaly detection models on telematics data from connected vehicles",
          "Telematics data ingestion and storage pipelines through the Geotab API",
          "Data visualization and analysis: anomaly monitoring dashboard and map interface for real-time tracking and route reconstruction",
          "Development of a RAG-based conversational assistant with LLM, LangChain and Qdrant"
        ],
        technologies: ["Python", "FastAPI", "Scikit-learn", "TensorFlow", "Keras", "LangChain", "Qdrant", "OpenAI", "LLM", "RAG", "MySQL", "Docker", "API Geotab", "Jupyter", "Symfony"],
        duration: isFrench ? "6 mois" : "6 months",
        startDate: new Date('2024-11-01')
      },
      {
        period: isFrench ? "Fév 2024 - Juin 2025" : "Feb 2024 - June 2025",
        company: "ESN RTS LINE",
        position: "Software Developer – Backend & Full Stack",
        location: "Madagascar",
        type: "CDI",
        description: isFrench
          ? "Développement d'applications web full stack (backend .NET, frontend Angular) et intégration d'un chatbot IA basé sur le RAG."
          : "Full stack web application development (.NET backend, Angular frontend) and integration of a RAG-based AI chatbot.",
        highlights: [
          {
            icon: Bot,
            title: isFrench ? "Chatbot IA (RAG)" : "AI chatbot (RAG)",
            detail: isFrench ? "Intégré aux applications existantes" : "Integrated into existing applications"
          },
          {
            icon: Layers,
            title: isFrench ? "Développement full stack" : "Full stack development",
            detail: isFrench ? "Backend .NET, frontend Angular, API" : ".NET backend, Angular frontend, APIs"
          },
          {
            icon: ShieldCheck,
            title: isFrench ? "Qualité et performance" : "Quality and performance",
            detail: isFrench ? "Besoins métier, tests, sécurité, maintenabilité" : "Business needs, tests, security, maintainability"
          }
        ],
        tasks: isFrench ? [
          "Intégration d'un chatbot IA basé sur une approche RAG dans des applications existantes, pour l'exploitation des données métier et l'assistance utilisateur",
          "Conception et développement d'applications web full stack (backend .NET, frontend Angular) et d'API backend",
          "Analyse des besoins avec les équipes métier, tests unitaires et fonctionnels, amélioration de la performance, de la sécurité et de la maintenabilité"
        ] : [
          "Integration of a RAG-based AI chatbot into existing applications, for business data use and user assistance",
          "Design and development of full stack web applications (.NET backend, Angular frontend) and backend APIs",
          "Requirements analysis with business teams, unit and functional testing, performance, security and maintainability improvements"
        ],
        technologies: [".NET", "Angular", "Webpack", "jQuery", "Ajax", "Docker", "Kubernetes", "Firebase", "GitLab"],
        duration: isFrench ? "1 an 4 mois" : "1 year 4 months",
        startDate: new Date('2024-02-01')
      },
      {
        period: isFrench ? "Mai - Oct 2023" : "May - Oct 2023",
        company: "ESN ARATO",
        position: isFrench ? "Développeur Backend .NET" : ".NET Backend Developer",
        location: "Madagascar",
        type: isFrench ? "Stage / Alternance" : "Internship / Apprenticeship",
        description: isFrench
          ? "Backend d'une application de gestion de stock et développement d'une solution de paris sportifs (application mobile et chatbot Messenger)."
          : "Backend of a stock management application and development of a sports betting solution (mobile app and Messenger chatbot).",
        highlights: [
          {
            icon: Boxes,
            title: isFrench ? "Gestion de stock" : "Stock management",
            detail: isFrench ? "Backend .NET pour l’hôtel Zomatel" : ".NET backend for the Zomatel hotel"
          },
          {
            icon: Smartphone,
            title: isFrench ? "Paris sportifs" : "Sports betting",
            detail: isFrench ? "Microservices Spring Boot, app Flutter" : "Spring Boot microservices, Flutter app"
          },
          {
            icon: Bot,
            title: isFrench ? "Chatbot Messenger" : "Messenger chatbot",
            detail: isFrench ? "Framework Ampalibe, Docker, Ngrok" : "Ampalibe framework, Docker, Ngrok"
          }
        ],
        tasks: isFrench ? [
          "Backend d'une application de gestion de stock pour l'hôtel Zomatel à Fianarantsoa (.NET, Angular, MySQL)",
          "Paris sportifs : backend en architecture microservices (Spring Boot) et application mobile Flutter",
          "Chatbot Messenger avec le framework Ampalibe (Docker, Ngrok, MySQL, GitLab)"
        ] : [
          "Backend of a stock management application for the Zomatel hotel in Fianarantsoa (.NET, Angular, MySQL)",
          "Sports betting: microservices backend (Spring Boot) and Flutter mobile app",
          "Messenger chatbot with the Ampalibe framework (Docker, Ngrok, MySQL, GitLab)"
        ],
        technologies: [".NET", "Angular", "Spring Boot", "Flutter", "Ampalibe", "Docker", "Ngrok", "MySQL", "GitLab"],
        duration: isFrench ? "6 mois" : "6 months",
        startDate: new Date('2023-05-01')
      },
      {
        period: isFrench ? "Mai - Juillet 2022" : "May - July 2022",
        company: "LAZAN'I BETSILEO",
        position: isFrench ? "Développeur .NET" : ".NET Developer",
        location: "Madagascar",
        type: isFrench ? "Stage" : "Internship",
        description: isFrench
          ? "Plateforme e-commerce de vente de vin."
          : "E-commerce platform for wine sales.",
        highlights: [
          {
            icon: ShoppingCart,
            title: isFrench ? "E-commerce" : "E-commerce",
            detail: isFrench ? "Plateforme de vente de vin" : "Wine sales platform"
          },
          {
            icon: Layers,
            title: isFrench ? "Catalogue et achats" : "Catalogue and orders",
            detail: isFrench ? "Catégories, panier, gestion des achats" : "Categories, cart, purchase management"
          }
        ],
        tasks: isFrench
          ? ["Développement de la gestion des catégories, du panier et des achats"]
          : ["Development of category, shopping cart and purchase management"],
        technologies: [".NET", "jQuery", "MySQL"],
        duration: isFrench ? "3 mois" : "3 months",
        startDate: new Date('2022-05-01')
      }
    ];
  };

  const experiences = getExperiences().sort((a, b) => b.startDate.getTime() - a.startDate.getTime());

  /** Contenu complet d'une expérience, affiché dans la fenêtre de détail. */
  const renderDetails = (exp) => (
    <DialogContent className="z-[70] max-w-2xl max-h-[85vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border-emerald-500/30 bg-gray-900 p-5 md:p-8">
      <DialogHeader className="text-left">
        <DialogTitle className="flex items-center gap-3 pr-6 text-xl md:text-2xl font-bold text-white">
          <Building2 size={22} className="text-emerald-500 flex-shrink-0" />
          {exp.company}
        </DialogTitle>
        <DialogDescription className="text-base font-bold text-emerald-400">{exp.position}</DialogDescription>
      </DialogHeader>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-400">
        <Calendar size={15} className="text-emerald-500" />
        <span className="font-medium">{exp.period}</span>
        <span className="text-emerald-500">•</span>
        <span>{exp.duration}</span>
        <span className="text-emerald-500">•</span>
        <span>{exp.location}</span>
        <span className="text-emerald-500">•</span>
        <span>{exp.type}</span>
      </div>

      {renderHighlights(exp)}

      <p className="text-sm text-gray-300 leading-relaxed bg-gray-950/50 p-4 rounded-lg border border-gray-800">
        {exp.description}
      </p>

      <div>
        <h5 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
          <CheckCircle2 size={18} className="text-emerald-500" />
          {t('experience.missionsCompleted')}
        </h5>
        <ul className="space-y-3">
          {exp.tasks.map((task, taskIndex) => (
            <li key={taskIndex} className="text-gray-300 text-sm flex items-start gap-3">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></span>
              <span className="leading-relaxed">{task}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h5 className="text-white font-bold text-sm mb-3">{t('experience.technologies')}</h5>
        <div className="flex flex-wrap gap-2">{exp.technologies.map(renderTech)}</div>
      </div>
    </DialogContent>
  );

  /** Rôles réels, lisibles d'un coup d'œil. Sur téléphone, seuls les titres sont affichés. */
  const renderHighlights = (exp) => (
    <ul className="grid grid-cols-2 gap-2">
      {exp.highlights.map(({ icon: Icon, title, detail }, highlightIndex) => (
        <li
          key={title}
          className={`flex items-start gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] p-1.5 sm:p-2.5 ${
            exp.highlights.length % 2 === 1 && highlightIndex === exp.highlights.length - 1 ? 'col-span-2' : ''
          }`}
        >
          <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs sm:text-[13px] font-bold leading-snug text-white">{title}</p>
            <p className="hidden sm:block mt-0.5 text-xs leading-4 text-gray-300">{detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );

  const renderTech = (tech) => (
    <div
      key={tech}
      className="flex items-center gap-1.5 bg-gray-950 px-2 py-1 rounded-lg border border-gray-800"
    >
      <img src={getTechIcon(tech)} alt="" className="w-4 h-4 object-contain" />
      <span className="text-xs text-gray-300 font-medium whitespace-nowrap">{tech}</span>
    </div>
  );

  /** Carte résumée : sa hauteur ne dépasse jamais sa largeur. */
  const renderCard = (exp) => (
    <Dialog>
      <article className="flex flex-col gap-2 sm:gap-2.5 lg:gap-2 xl:gap-2.5 overflow-hidden lg:h-[28rem] bg-gray-900 rounded-2xl p-4 sm:p-6 lg:p-5 xl:p-6 border border-gray-800 hover:border-emerald-500 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/10">
        <header>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <Building2 size={20} className="mt-1 text-emerald-500 flex-shrink-0" />
              <h3 className="text-lg md:text-xl font-bold text-white leading-snug line-clamp-2">{exp.company}</h3>
            </div>
            <span className="hidden sm:inline-block flex-shrink-0 whitespace-nowrap px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-semibold border border-emerald-500/30">
              {exp.type}
            </span>
          </div>
          <h4 className="mt-1.5 text-emerald-400 font-bold text-sm md:text-base leading-snug line-clamp-2">
            {exp.position}
          </h4>
        </header>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-400">
          <Calendar size={14} className="text-emerald-500 flex-shrink-0" />
          <span className="font-medium">{exp.period}</span>
          <span className="text-emerald-500">•</span>
          <span>{exp.duration}</span>
          <span className="sm:hidden text-emerald-500">•</span>
          <span className="sm:hidden font-semibold text-emerald-400">{exp.type}</span>
          <span className="hidden sm:flex items-center gap-1.5 ml-2">
            <MapPin size={14} className="text-emerald-500" />
            {exp.location}
          </span>
        </div>

        {renderHighlights(exp)}

        <div className="hidden sm:flex flex-wrap items-center gap-1.5">
          {exp.technologies.slice(0, PREVIEW_TECH).map(renderTech)}
          {exp.technologies.length > PREVIEW_TECH && (
            <span className="text-xs font-semibold text-emerald-400">+{exp.technologies.length - PREVIEW_TECH}</span>
          )}
        </div>

        <DialogTrigger asChild>
          <button
            type="button"
            className="mt-auto self-start inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 px-3 py-1.5 text-xs md:text-sm font-semibold text-emerald-400 transition-colors hover:border-emerald-500 hover:bg-emerald-500/10"
          >
            {t('experience.details')}
            <ArrowRight size={15} />
          </button>
        </DialogTrigger>
      </article>
      {renderDetails(exp)}
    </Dialog>
  );

  return (
    <section id="experience" ref={ref} className="py-12 md:py-20 bg-gray-950 relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 md:mb-4">
            {t('experience.title')} <span className="text-emerald-500">{t('experience.titleHighlight')}</span>
          </h2>
          <div className="w-12 md:w-16 h-1 bg-emerald-500 mx-auto rounded-full mb-3 md:mb-4"></div>
          <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto px-4">
            {t('experience.subtitle')}
          </p>
        </div>

        {/* Timeline alternée : chaque carte occupe deux rangées, décalées d'une rangée. */}
        <div className="relative max-w-6xl mx-auto">
          <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 w-0.5 h-full bg-gradient-to-b from-emerald-500 via-emerald-500/50 to-transparent"></div>

          <div className="grid grid-cols-1 gap-y-6 max-w-2xl mx-auto lg:max-w-none lg:grid-cols-2 lg:gap-x-20 lg:gap-y-0 lg:auto-rows-[14.75rem]">
            {experiences.map((exp, index) => {
              const isLeft = index % 2 === 0;

              return (
                <div
                  key={exp.company}
                  data-index={index}
                  className={`min-w-0 lg:[grid-column:var(--column)] lg:[grid-row:var(--row)] transition-all duration-700 ${
                    visibleItems.includes(index) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                  }`}
                  style={{
                    ['--column' as string]: isLeft ? 1 : 2,
                    ['--row' as string]: `${index + 1} / span 2`,
                  }}
                >
                  <div className="relative">
                    {renderCard(exp)}

                    {/* Repère sur la ligne centrale, entièrement hors de la carte */}
                    <div
                      aria-hidden="true"
                      className={`hidden lg:flex absolute top-1/2 -translate-y-1/2 items-center w-[3.25rem] ${
                        isLeft ? 'left-full flex-row' : 'right-full flex-row-reverse'
                      }`}
                    >
                      <ArrowRight size={16} className={`flex-shrink-0 text-emerald-500 ${isLeft ? 'rotate-180' : ''}`} />
                      <span className="h-0.5 flex-1 -mx-1 bg-emerald-500/60"></span>
                      <span
                        className={`w-6 h-6 flex-shrink-0 rounded-full border-4 border-gray-950 shadow-lg shadow-emerald-500/50 ${
                          index === 0 ? 'bg-emerald-500' : 'bg-emerald-600'
                        }`}
                      ></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Légende */}
        <div className="mt-12 md:mt-16 flex justify-center items-center gap-6 md:gap-8 text-xs md:text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-2.5 md:w-3 h-2.5 md:h-3 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50"></div>
            <span>{t('experience.currentExperience')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 md:w-3 h-2.5 md:h-3 bg-emerald-500/50 rounded-full"></div>
            <span>{t('experience.pastExperiences')}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
