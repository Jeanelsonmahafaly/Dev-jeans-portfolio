import React, { useEffect, useRef, useState } from 'react';
import { Calendar, MapPin, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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
      'Ollama': 'https://cdn.simpleicons.org/ollama',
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
        company: "VISION COMPTE",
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
        tasks: isFrench ? [
          "Extraction et collecte de données (Selenium, Beautiful Soup) pour alimenter les pipelines de données métier",
          "Développement de services applicatifs et d'API orientés données avec FastAPI",
          "Conception d'agents RAG et d'agents IA intégrés aux applications existantes",
          "Intégration de moteurs IA locaux (Ollama, VLM / Llama) pour des déploiements on-premise",
          "Mise en place de la facturation électronique : API PISTE, Chorus Pro, formats Factur-X / UBL / CII et flux PDP agréée par l'État français",
          "Automatisation des workflows métier pour améliorer la productivité opérationnelle",
          "Optimisation des applications existantes pour réduire la latence et améliorer les performances",
          "Mise en place de RabbitMQ pour l'orchestration des messages entre services et intégration d'OpenSearch pour accélérer la recherche et l'exécution des requêtes",
          "Sécurisation : OpenBao pour la gestion sécurisée des secrets, Keycloak pour la gestion des rôles et des permissions"
        ] : [
          "Data extraction and collection (Selenium, Beautiful Soup) to feed business data pipelines",
          "Development of data-oriented application services and APIs with FastAPI",
          "Design of RAG agents and AI agents integrated into existing applications",
          "Integration of local AI engines (Ollama, VLM / Llama) for on-premise deployments",
          "E-invoicing implementation: API PISTE, Chorus Pro, Factur-X / UBL / CII formats and PDP flow approved by the French State",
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
        period: isFrench ? "Mai - Oct 2023" : "May - Oct 2023",
        company: "LAZAN'I BETSILEO",
        position: isFrench ? "Développeur .NET" : ".NET Developer",
        location: "Madagascar",
        type: isFrench ? "Stage" : "Internship",
        description: isFrench
          ? "Plateforme e-commerce de vente de vin."
          : "E-commerce platform for wine sales.",
        tasks: isFrench
          ? ["Développement de la gestion des catégories, du panier et des achats"]
          : ["Development of category, shopping cart and purchase management"],
        technologies: [".NET", "jQuery", "MySQL"],
        duration: isFrench ? "6 mois" : "6 months",
        startDate: new Date('2023-05-01')
      }
    ];
  };

  const experiences = getExperiences().sort((a, b) => b.startDate.getTime() - a.startDate.getTime());

  // Composant de carte réutilisable
  const ExperienceCard = ({ exp }) => (
    <div className="bg-gray-900 rounded-2xl p-6 md:p-8 border border-gray-800 hover:border-emerald-500 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/10">
      <div className="flex items-start justify-between mb-4 md:mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Building2 size={20} className="text-emerald-500 flex-shrink-0 md:w-[22px] md:h-[22px]" />
          <h3 className="text-lg md:text-xl font-bold text-white">{exp.company}</h3>
        </div>
        <span className="px-3 md:px-4 py-1 md:py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs md:text-sm font-semibold border border-emerald-500/30">
          {exp.type}
        </span>
      </div>

      <h4 className="text-emerald-400 font-bold text-base md:text-lg mb-4 md:mb-5">{exp.position}</h4>

      <div className="space-y-2 md:space-y-3 mb-4 md:mb-6">
        <div className="flex items-center gap-2 md:gap-3 text-gray-400 flex-wrap">
          <Calendar size={14} className="text-emerald-500 flex-shrink-0 md:w-4 md:h-4" />
          <span className="text-xs md:text-sm font-medium">{exp.period}</span>
          <span className="text-emerald-500 mx-1 md:mx-2">•</span>
          <span className="text-xs md:text-sm">{exp.duration}</span>
        </div>
        <div className="flex items-center gap-2 md:gap-3 text-gray-400">
          <MapPin size={14} className="text-emerald-500 flex-shrink-0 md:w-4 md:h-4" />
          <span className="text-xs md:text-sm">{exp.location}</span>
        </div>
      </div>

      <p className="text-gray-300 text-xs md:text-sm leading-relaxed mb-4 md:mb-6 bg-gray-950/50 p-3 md:p-4 rounded-lg border border-gray-800">
        {exp.description}
      </p>

      <div className="mb-4 md:mb-6">
        <h5 className="text-white font-bold text-xs md:text-sm mb-3 md:mb-4 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-500 md:w-[18px] md:h-[18px]" />
          {t('experience.missionsCompleted')}
        </h5>
        <ul className="space-y-2 md:space-y-3">
          {exp.tasks.map((task, taskIndex) => (
            <li key={taskIndex} className="text-gray-400 text-xs md:text-sm flex items-start gap-2 md:gap-3">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 md:mt-2 flex-shrink-0"></span>
              <span className="leading-relaxed">{task}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h5 className="text-white font-bold text-xs md:text-sm mb-3 md:mb-4">{t('experience.technologies')}</h5>
        <div className="flex flex-wrap gap-2 md:gap-3">
          {exp.technologies.map((tech, techIndex) => (
            <div
              key={techIndex}
              className="flex items-center gap-1.5 md:gap-2 bg-gray-950 px-2 md:px-3 py-1.5 md:py-2 rounded-lg border border-gray-800 hover:border-emerald-500 transition-all group"
            >
              <img 
                src={getTechIcon(tech)} 
                alt={tech}
                className="w-4 h-4 md:w-5 md:h-5 object-contain group-hover:scale-110 transition-transform"
              />
              <span className="text-xs text-gray-300 group-hover:text-emerald-400 transition-colors font-medium">
                {tech}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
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

        {/* Version Mobile - Liste simple */}
        <div className="md:hidden space-y-8">
          {experiences.map((exp, index) => (
            <div
              key={index}
              data-index={index}
              className={`transition-all duration-700 ${
                visibleItems.includes(index) 
                  ? 'opacity-100 translate-y-0' 
                  : 'opacity-0 translate-y-10'
              }`}
            >
              <ExperienceCard exp={exp} />
            </div>
          ))}
        </div>

        {/* Version Desktop - Timeline avec alternance */}
        <div className="hidden md:block max-w-7xl mx-auto relative">
          {/* Ligne centrale verticale */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-0.5 h-full bg-gradient-to-b from-emerald-500 via-emerald-500/50 to-transparent z-10"></div>
          
          <div className="space-y-0">
            {experiences.map((exp, index) => {
              const isLeft = index % 2 === 0;
              
              return (
                <div
                  key={index}
                  data-index={index}
                  className={`relative transition-all duration-700 ${
                    visibleItems.includes(index) 
                      ? 'opacity-100 translate-y-0' 
                      : 'opacity-0 translate-y-10'
                  }`}
                  style={{ 
                    marginTop: index === 0 ? '0' : '-32%',
                    marginBottom: index === experiences.length - 1 ? '0' : '6rem'
                  }}
                >
                  {/* Conteneur avec grid */}
                  <div className="grid grid-cols-2 gap-16 items-center">
                    {/* Colonne gauche */}
                    <div className={`${isLeft ? 'block' : 'invisible'}`}>
                      {isLeft && <ExperienceCard exp={exp} />}
                    </div>

                    {/* Point central avec flèche */}
                    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 flex items-center">
                      <div className={`flex items-center ${isLeft ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className="w-6 h-6 bg-emerald-500 rounded-full border-4 border-gray-950 shadow-lg shadow-emerald-500/50"></div>
                        <div className={`w-16 h-0.5 bg-emerald-500/60 ${isLeft ? 'mr-1' : 'ml-1'}`}></div>
                        <ArrowRight className={`text-emerald-500 ${isLeft ? 'rotate-180' : ''}`} size={24} />
                      </div>
                    </div>

                    {/* Colonne droite */}
                    <div className={`${!isLeft ? 'block' : 'invisible'}`}>
                      {!isLeft && <ExperienceCard exp={exp} />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Légende */}
        <div className="mt-12 md:mt-20 flex justify-center items-center gap-6 md:gap-8 text-xs md:text-sm text-gray-400">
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