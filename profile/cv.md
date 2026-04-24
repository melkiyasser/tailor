# Master CV — Yassine KHAROUBI

<!-- ─────────────────────────────────────────────────────────────────
  SOURCE OF TRUTH — never edit generated outputs, edit here.
  After any significant update: npm run build-profile
  History: v1.0 — 2026-04-20 — built from 3 CV versions + proof points
──────────────────────────────────────────────────────────────── -->

## Contact

name: Yassine KHAROUBI
title: Frontend Engineer
email: y.abdelkaderkharoubi@gmail.com
phone: +33 7 48 20 24 28
location: Paris, France
linkedin: linkedin.com/in/yacineKharo
github: github.com/Neoxs
website: www.neoxs.me

## Summary

Ingénieur frontend spécialisé en React/Next.js et TypeScript, avec une expérience solide en architecture frontend, CI/CD, et qualité logicielle.
Actuellement ingénieur frontend CDI chez Rakuten France, responsable du micro-frontend C2C sur une plateforme e-commerce à fort trafic.
À l'aise sur des sujets variés : design systems, pipelines de test, migrations d'infrastructure, et intégration LLM.
Co-fondateur de Recrovia (AI interview platform) et auteur technique avec 24K+ vues cumulées sur neoxs.me.

## Proof Points

### [PP001] CI/CD Pipeline Migration Jenkins → GitHub Actions
tags: ci/cd, github-actions, jenkins, migration, devops, docker, kubernetes, helm, next.js, testing
scope: work
impact: Conçu et migré le pipeline CI/CD de c2c-fo de Jenkins vers GitHub Actions, implémentant des workflows PR/release parallèles avec rollbacks versionnés, réduisant les temps de build et les coûts opérationnels sur 4+ environnements.
context: Full ownership du pipeline CI/CD du micro-frontend c2c-fo chez Rakuten France. Système gérant la validation PR, le versioning sémantique, les déploiements Docker/Kubernetes, et l'automatisation QA.
stack: GitHub Actions, Jenkins, Next.js, Jest, ESLint, Cypress, Storybook, Docker, Kubernetes, Helm, Git

### [PP002] Architecture de traduction LLM temps réel — impact 3M€
tags: llm, openai, architecture, translation, performance, caching, node.js, tolgee, fullstack
scope: work
impact: Conçu l'architecture globale de traduction à la volée des réponses API avec OpenAI et Tolgee, permettant l'expansion internationale de la marketplace avec un impact estimé à 3M€ de revenus.
context: Projet marketplace international chez Rakuten France. Conception et implémentation de l'architecture de bout en bout, coordination avec les équipes backend et produit.
stack: OpenAI API, Tolgee, Next.js, Node.js, TypeScript

### [PP003] Cache LLM sur mesure — 10x performance
tags: caching, llm, performance, node.js, redis, api-optimization
scope: work
impact: Développé une solution de cache personnalisée pour les réponses LLM, améliorant les performances de 10x et réduisant significativement les coûts API.
context: Chez Rakuten France, en complément de l'architecture de traduction temps réel. Conception autonome de la stratégie de cache.
stack: Node.js, Redis, TypeScript

### [PP004] Monitoring Grafana/Prometheus — métriques LLM
tags: monitoring, grafana, prometheus, observability, devops, metrics
scope: work
impact: Intégré des tableaux de bord Grafana/Prometheus pour le suivi des taux de cache hit/miss et des métriques de traduction, donnant une visibilité complète sur le système LLM en production.
context: Chez Rakuten France, setup monitoring from scratch pour le nouveau périmètre traduction LLM.
stack: Grafana, Prometheus, Docker

### [PP005] Design System MUI — 75+ composants, monorepo Lerna
tags: design-systems, material-ui, component-library, monorepo, lerna, storybook, typescript, accessibility, versioning
scope: work
impact: Maintenu @rakutenfrance/mui (75+ composants MUI) dans un monorepo Lerna de ~50 packages, en établissant une discipline de versioning via Conventional Commits + automatisation Lerna, centralisant les design tokens, et documentant chaque composant dans Storybook avec tracking a11y explicite.
context: Gestion de @rakutenfrance/mui (v14.4.x) chez Rakuten France. Composants : Button, Dialog, ProductCard, Carousel et 70+ autres. Utilisé par plusieurs équipes frontend.
stack: Material UI v5, React 18/19, TypeScript, Lerna, Storybook, Jest, Cypress

### [PP006] Test pyramid — réduction CI de 10min à 2-3min
tags: testing, jest, cypress, storybook, playwright, ci/cd, test-pyramid, performance
scope: work
impact: Conçu et implémenté une stratégie de test pyramid complète, réduisant le runtime CI de 10 minutes à 2-3 minutes en migrant les tests de composants de Cypress vers les Storybook interaction tests sur l'équipe C2C.
context: En tant que principal développeur frontend de l'équipe C2C chez Rakuten France. Responsable de la stratégie de test couvrant unit, component, interaction, et e2e tests.
stack: Jest, Cypress, Storybook, Playwright

### [PP007] Performance monorepo — bundle size et Core Web Vitals
tags: performance, bundle-size, core-web-vitals, monorepo, code-splitting, frontend-architecture, cls
scope: work
impact: Réduit le bundle size et les problèmes de CLS sur plusieurs équipes via scripts de tracking, code splitting, et optimisation de fonts, améliorant la stabilité des pages et la performance perçue.
context: En collaboration avec l'architecte frontend chez Rakuten France sur la UI library partagée utilisée par plusieurs équipes produit.
stack: Bundlephobia, CSS Modules, JavaScript, Next.js

### [PP008] Standards cross-équipes — micro-frontends monorepo
tags: monorepo, micro-frontends, developer-experience, configuration, collaboration, frontend-architecture
scope: work
impact: Architecturé et maintenu les standards de configuration frontend dans le monorepo partagé, améliorant le developer onboarding et l'intégration fluide entre micro-frontends sur plusieurs équipes.
context: Chez Rakuten France, coordination cross-équipes sur les conventions ESLint, TypeScript, et tooling partagé.
stack: Nx, Lerna, ESLint, TypeScript, Pnpm

### [PP009] Livraison autonome en sprints agiles
tags: agile, autonomy, ticket-ownership, problem-solving, sprint, communication
scope: work
impact: Livré des commitments de sprint de manière consistante en prenant full ownership des tickets, déboguant en autonomie, et débloquant le travail proactivement tout en maintenant l'alignement équipe.
context: Chez Rakuten France dans un environnement agile structuré (PM, sprints, daily standups, refinement sessions).
stack: Agile, debugging, root cause analysis

### [PP010] Plateforme éducative ARAMCO — composants UI et performance
tags: vue, typescript, tailwind, components, performance, profiling, api-integration, swagger
scope: work
impact: Développé des composants UI complexes et identifié des goulots d'étranglement critiques via profiling sur la plateforme éducative interne d'ARAMCO (5 000+ utilisateurs/jour en multi-région).
context: Frontend Developer chez Alwasaet (remote, full-time). Intégration d'APIs REST documentées Swagger.
stack: Vue.js, TypeScript, Tailwind CSS, Swagger, REST APIs

### [PP011] Bibliothèque de composants partagés — +40% vélocité équipe
tags: component-library, shared-components, developer-experience, vue, frontend-architecture
scope: work
impact: Développé une bibliothèque de composants partagés adoptée par plusieurs équipes feature, augmentant la vélocité de développement de 40%.
context: Chez Alwasaet, initiative transverse pour réduire la duplication entre équipes.
stack: Vue.js, TypeScript, Storybook

### [PP012] Refactoring app mobile — 1M+ téléchargements
tags: react-native, mobile, refactoring, deep-linking, push-notifications, legacy
scope: work
impact: Refactorisé les composants core d'une app mobile legacy (1M+ téléchargements) avec React Native, en implémentant le deep linking et les push notifications temps réel.
context: Frontend Developer chez Lasting Dynamics (remote, Espagne).
stack: React Native, TypeScript, Jest, Storybook

### [PP013] React hooks custom — 85% couverture, patterns adoptés
tags: react, hooks, state-management, api-integration, architecture-patterns, reusability, testing
scope: work
impact: Développé des React hooks custom pour state management et intégration API, créant des patterns d'architecture scalables adoptés sur plusieurs features de l'app avec 85% de couverture de tests.
context: Chez Lasting Dynamics, standardisation des patterns de state management dans l'équipe.
stack: React, TypeScript, Jest, MSW

### [PP014] Tech lead nouveau produit Vue.js — Porsay
tags: tech-lead, vue, node.js, product, fullstack, leadership
scope: work
impact: Techniquement dirigé l'équipe dev dans la construction d'un nouveau produit Vue.js, participant aux décisions produit et au design technique end-to-end.
context: Full Stack Developer part-time chez Porsay (Paris, 2020–2022). Responsabilité technique progressive.
stack: Vue.js, Node.js, JavaScript

### [PP015] Outil rétro-ingénierie Android — LIRMM (mention)
tags: security, rust, android, static-analysis, dynamic-analysis, reverse-engineering, research
scope: work
impact: Développé un outil de rétro-ingénierie en Rust pour détecter et corriger des vulnérabilités dans des APK Android via analyse statique/dynamique — mémoire soutenu avec mention.
context: Stage de recherche au LIRMM Montpellier, Fév–Juil 2023. Collaboration avec l'équipe recherche sécurité mobile.
stack: Rust, Smali, Android, static analysis, dynamic analysis

### [PP016] Recrovia — Co-fondateur & CTO, AI interview platform
tags: ai, llm, openai, python, next.js, shadcn, tailwind, startup, fullstack, product, fraud-detection
scope: side
impact: Co-fondé et développé une plateforme AI automatisant l'analyse d'entretiens RH, avec un agent IA transcrivant et analysant les réponses orales en temps réel et une couche de détection de fraude anti-jailbreak.
context: Co-fondateur & CTO de Recrovia (2025). Responsable du frontend (Next.js/Shadcn) et de l'agent IA (Python/OpenAI/Deepgram).
stack: Next.js, Shadcn, Tailwind CSS, Python, OpenAI API, Deepgram API

### [PP017] Article — ESLint v9 Migration Guide (14K+ vues)
tags: technical-writing, eslint, typescript, migration, knowledge-sharing, community
scope: side
impact: Publié un guide de migration TypeScript vers ESLint v9 flat config — 14K+ vues, référence communautaire sur le sujet au moment de la sortie d'ESLint v9.
context: Blog personnel neoxs.me. Article répondant à un pain point réel de l'écosystème.
stack: TypeScript, ESLint v9, Node.js

### [PP018] Article — CVE-2025-29927 Next.js Security (10K+ vues)
tags: technical-writing, next.js, security, cve, vulnerability-analysis, knowledge-sharing
scope: side
impact: Analysé et publié une analyse de la CVE-2025-29927 (bypass d'authentification Next.js via manipulation d'en-têtes) — 10K+ vues.
context: Blog personnel neoxs.me. Article de sécurité appliquée sur une CVE critique de l'écosystème Next.js.
stack: Next.js, TypeScript, Security analysis

### [PP019] Pragmatic Accessibility Integration
tags: wcag 2.1, aria labels, screen reader support, keyboard navigation, a11y testing, storybook
scope: work
impact: Established visibility into component accessibility coverage by tagging 100+ Storybook stories with explicit a11y markers, surfacing previously unmeasured gaps in screen reader support and keyboard navigation.
context: Integrated accessibility into component library without formal audit process. Implemented WCAG 2.1 SC 4.1.2 labeling across UI components (LoadingScreen, Dropzone, Modal, DrawerTabs, ToggleButton, ReviewCard). Added WAI-ARIA patterns (tabs, menus) and color contrast baseline in theme tokens.
stack: Storybook, addon-a11y, WCAG 2.1, WAI-ARIA, Material-UI, aria-label, aria-controls

### [PP020] Accessibility Validation & Tooling
tags: accessibility, wcag, testing, qa, tooling, production
scope: work
impact: Implemented continuous accessibility validation and tooling to ensure WCAG compliance across production environments.
context: Worked extensively on accessibility in production through ongoing validation practices rather than formal third-party audits.
stack: WCAG

### [PP021] Frontend Team Technical Leadership
tags: mentoring, code review, architecture, frontend, onboarding, ci/cd, design systems
scope: work
impact: Guided new engineers to productivity in complex micro-frontend ecosystem while enforcing architecture consistency and testing standards across team code reviews.
context: Rakuten France frontend team, embedded technical leadership through daily PR reviews and engineer onboarding across cross-team micro-frontend architecture.
stack: frontend, CI/CD, design systems, micro-frontends

### [PP022] Next.js Marketplace CI/CD Pipeline
tags: ci/cd, github-actions, docker, kubernetes, testing-automation, devops
scope: work
impact: Automated multi-stage CI/CD pipeline processing every PR with parallel Jest, ESLint, Cypress, and production builds, plus full deployment workflow from code push to E2E testing with Slack notifications.
context: At Rakuten France, built comprehensive pipeline for Next.js C2C marketplace handling PR validation and automated deployments to QA with intelligent job concurrency management.
stack: GitHub Actions, Next.js, Jest, ESLint, Cypress, Storybook, Docker, Nexus, Helm, Playwright, Slack, pnpm

### [PP023] Cross-functional design collaboration
tags: design-handoff, cross-functional, product-delivery, uiux, stakeholder-management
scope: work
impact: Reduced design-to-implementation misalignment by maintaining designer involvement throughout feature delivery and soliciting feedback at validation checkpoints.
context: At Rakuten France, worked within UIUX team to coordinate design validation, developer feasibility assessment, and implementation review for new features across multiple tickets.
stack: design-systems, agile-workflow

### [PP024] config-unified — Migration Kubernetes via Helmfile (GitOps)
tags: kubernetes, helm, helmfile, gitops, sops, go-templating, docker, consul, ci/cd, github-actions, spring-boot, next.js, devops, infra
scope: work
impact: Migré deux applications de production (c2c-fo Next.js et gateway Java Spring Boot) depuis le système de déploiement legacy Tatara vers une infrastructure Kubernetes centralisée via Helmfile, en prenant ownership complet de la définition de déploiement des deux services.
context: Projet config-unified chez Rakuten France. Dépôt centralisé gérant les déploiements Kubernetes de 50+ services via Helmfile, Helm charts, et Go templating. Source of truth unique pour les déploiements de production.
stack: Kubernetes, Helm, Helmfile, Go templating, SOPS, Docker, GitHub Actions, Consul, Java Spring Boot, Next.js, Nexus

### [PP025] Gestion multi-environnements — 15+ namespaces (GitOps)
tags: kubernetes, helmfile, gitops, go-templating, multi-environment, devops, deployment, namespaces, feature-flags
scope: work
impact: Géré les déploiements sur 15+ namespaces (dev0/dev1, qa0–qa9, staging, prod) via GitOps avec Helmfile et Go templating, incluant un système d'app-flipping par namespace permettant d'activer/désactiver les services sans changement de code.
context: Dans le cadre du projet config-unified chez Rakuten France. Chaque application déclarée dans 19 fichiers d'environnement avec contrôle granulaire de l'activation par namespace.
stack: Helmfile, Go templating, Kubernetes, GitHub Actions, YAML

### [PP026] Secrets chiffrés SOPS & Service Discovery Consul
tags: sops, secrets-management, security, consul, service-discovery, health-checks, docker, devops, infra
scope: work
impact: Intégré la gestion des secrets chiffrés SOPS pour la configuration sensible multi-environnements et configuré la service discovery Consul avec health checks pour les services déployés via Docker.
context: Chez Rakuten France sur le projet config-unified. Secrets SOPS pour QA/staging/prod, secrets en clair pour dev. Consul assurant la découverte de services et les health checks dans l'infrastructure Docker parallèle à Kubernetes.
stack: SOPS, Consul, Docker, Kubernetes, YAML, Bash

### [PP027] Déploiement Java Spring Boot sur Kubernetes — gateway
tags: java, spring-boot, kubernetes, helm, helmfile, docker, rest-api, devops, backend
scope: work
impact: Pris en charge la migration et le déploiement du service backend gateway (Java Spring Boot, REST API) sur Kubernetes via Helmfile — définition complète de la configuration de déploiement : resource limits, ConfigMaps, variables par environnement, injection de secrets, et gates de promotion Img2Prod.
context: Service gateway chez Rakuten France, faisant partie d'une architecture microservices de 50+ services. L'un des deux services migrés dans config-unified.
stack: Java, Spring Boot, Docker, Kubernetes, Helm, Helmfile, SOPS, GitHub Actions

### [PP028] Architecture microservices distribuée — 50+ services
tags: microservices, distributed-systems, rabbitmq, rest-api, java, node.js, spring-boot, backend, architecture
scope: work
impact: Évolué dans une architecture microservices de 50+ services interdépendants (Java Spring Boot, Node.js) communicant via APIs REST internes et RabbitMQ — compréhension des patterns de communication asynchrone et synchrone en production à fort trafic.
context: Chez Rakuten France, plateforme e-commerce B2C. Exposition quotidienne aux patterns de systèmes distribués : gestion des dépendances inter-services, debugging cross-services, et coordination des déploiements.
stack: Java, Spring Boot, Node.js, RabbitMQ, REST APIs, Kubernetes, Docker

### [PP029] Messaging asynchrone avec Kafka — migration LIRMM
tags: kafka, distributed-systems, messaging, microservices, spring-boot, kubernetes, docker, java, research
scope: work
impact: Introduit Apache Kafka pour découpler les microservices d'une application scientifique distribuée, remplaçant les appels REST synchrones à fort couplage par un modèle publish/subscribe asynchrone avec Kafka Connect.
context: Stage R&D au LIRMM, Université de Montpellier. Migration d'une application de gestion de données de recherche de Docker Compose + Spring Cloud vers Kubernetes + Kafka.
stack: Apache Kafka, Kafka Connect, Spring Boot, Java, Kubernetes, Helm, Minikube, Docker, Zookeeper

### [PP030] Service Discovery Kubernetes — migration Spring Cloud → CoreDNS
tags: kubernetes, coredns, service-discovery, spring-cloud, eureka, migration, microservices, java, distributed-systems
scope: work
impact: Supprimé la dépendance à Spring Cloud Service Registry (Eureka) en migrant vers la service discovery native Kubernetes via CoreDNS, et migré toutes les configurations Spring Cloud Config vers ConfigMaps et Secrets Kubernetes.
context: Stage R&D au LIRMM. Migration complète d'une stack Spring Cloud (Eureka, Config Server, Zuul) vers Kubernetes — réduction de la complexité opérationnelle et alignement avec les patterns cloud-native.
stack: Kubernetes, CoreDNS, Spring Cloud, Eureka, ConfigMaps, Secrets, Java, Helm, Minikube

### [PP031] Pipeline GitHub Actions — premier setup from scratch (Alwasaet)
tags: github-actions, ci/cd, docker, aws-ecr, aws-ecs, jest, testing, devops, node.js
scope: work
impact: Conçu et mis en place les premiers pipelines GitHub Actions de l'entreprise — de zéro — couvrant lint, tests automatisés, build Docker, push vers ECR, et déploiement ECS, avec tests d'intégration sur base de données éphémère Docker Compose in CI.
context: Chez Alwasaet (plateforme éducative ARAMCO). Initiative autonome pour industrialiser les pratiques de déploiement d'une équipe sans CI/CD existant.
stack: GitHub Actions, Docker, AWS ECR, AWS ECS, Jest, Supertest, Node.js, TypeScript, NestJS, PostgreSQL

### [PP032] Monitoring production — Grafana, Prometheus, Kibana
tags: monitoring, grafana, prometheus, kibana, observability, logs, alerting, devops, production
scope: work
impact: Suivi de la supervision des services en production via Grafana/Prometheus (métriques système LLM : cache hit/miss, latences, coûts API) et Kibana (dashboards de logs applicatifs et alerting).
context: Chez Rakuten France. Monitoring du système de traduction LLM en production (PP002/PP003) et supervision générale de l'infrastructure microservices.
stack: Grafana, Prometheus, Kibana, Docker, Kubernetes

### [PP033] ESLint v9 flat config migration — 50 packages monorepo
tags: eslint, eslint-v9, flat-config, typescript, monorepo, lerna, developer-experience, tooling, configuration
scope: work
impact: Migrated a 50-package monorepo from legacy ESLint config to ESLint v9 flat config, refactoring the shared eslint-config-rakuten package and rolling it out across all 50 packages in a single coordinated effort.
context: At Rakuten France, solo initiative to unblock the pipeline and align the monorepo with ESLint v9 breaking changes. Full ownership from shared config rewrite to per-package rollout.
stack: ESLint v9, TypeScript, Lerna, pnpm, Node.js

### [PP034] PR validation GitHub Actions — Cypress, Jest, automated comment reporting
tags: github-actions, cypress, jest, ci/cd, monorepo, testing-automation, pr-automation, jenkins-migration, workflow-orchestration
scope: work
impact: Built the @rakutenfrance monorepo monorepo PR validation workflow from scratch — orchestrating headless Cypress and Jest in CI, posting structured test summaries as live PR comments via GitHub API, and deleting 353 lines of legacy Jenkinsfiles.
context: At Rakuten France, sole owner of the @rakutenfrance monorepo CI infrastructure. Required solving self-hosted runner Cypress deps, pnpm caching, disk space management, and GitHub bot comment deduplication across 44 commits.
stack: GitHub Actions, Cypress, Jest, pnpm, GitHub API, Node.js, Chrome headless

### [PP035] GroupedDropzone + GroupedSortableGallery — new MUI components (RFR-4194)
tags: react, material-ui, component-library, storybook, jest, cypress, typescript, drag-and-drop, file-upload, monorepo
scope: work
impact: Shipped two net-new MUI components — GroupedDropzone (photo placeholders, drag-and-drop reorder) and GroupedSortableGallery — delivering 2000+ lines of component code, Storybook stories, and Jest + Storybook interaction tests in a single ticket.
context: At Rakuten France, built for the C2C marketplace listing flow. Full ownership from component design to test coverage.
stack: React, Material UI v5, TypeScript, Storybook, Jest, CSS Modules

### [PP036] Design tokens → MUI Typography component
tags: design-systems, design-tokens, material-ui, typography, css-variables, storybook, typescript, figma
scope: work
impact: Created a Typography wrapper component that maps Figma DSM tokens to CSS custom properties, delivering 510 lines of typed token definitions and component code with Storybook stories for all variants.
context: At Rakuten France, first integration of the Design System Manager (DSM) token layer into the @rakutenfrance/mui library. Piloted cross-package reuse via a ClubRTransfer proof-of-concept.
stack: Material UI v5, TypeScript, CSS custom properties, Storybook, Figma DSM

### [PP037] MarketplaceContext provider + Tolgee locale detectors
tags: react, context-api, tolgee, i18n, typescript, storybook, internationalization, feature-flags, monorepo
scope: work
impact: Architected MarketplaceContext (React provider + feature flags + locale detectors) inside the tolgee-provider package, enabling marketplace-scoped translation behavior across consuming apps without per-app config.
context: At Rakuten France, foundational piece of the international marketplace expansion. Designed the full abstraction — MarketplaceContext, MarketplaceFeature, and refactored detectors.ts — and documented the integration in the header Storybook.
stack: React, TypeScript, Tolgee, Context API, Storybook

### [PP038] Translation cache config in config-service
tags: caching, config, typescript, performance, monorepo, lerna, llm, translation, tuning
scope: work
impact: Exposed TTL, maxCacheItems, and maxCacheSizeBytes (defaulting to 300MB / 100K items / 10min) as env-driven config in the shared config-service, letting any consuming app tune the LLM translation cache without touching the library.
context: At Rakuten France, complementing the LLM translation architecture (PP002/PP003). Config-service is the shared runtime config layer consumed by all Next.js apps in the monorepo.
stack: TypeScript, Node.js, config-service, environment variables

### [PP039] Race condition fix — GTM sendEvent duplicate API calls
tags: react, hooks, race-condition, bug-fix, gtm, analytics, cypress, concurrency, testing
scope: work
impact: Fixed a concurrency bug in the gtm-provider React hook causing duplicate API calls when multiple sendEvent executions fired simultaneously, adding a Cypress assertion (should have length 1) to lock the fix against regression.
context: At Rakuten France, the gtm-provider is shared across all teams — a silent duplicate-call bug was inflating analytics data. Diagnosed and fixed the queuing logic in hooks.tsx.
stack: React, TypeScript, Cypress, GTM, hooks

### [PP040] Marketing Banner component + MSW migration in Storybook (header)
tags: react, material-ui, storybook, msw, mocking, component-library, marketing, api-integration, typescript
scope: work
impact: Built the MarketingBanner component (page-targeting logic, getActiveBanner utility, 227 lines across 11 files) integrated into the shared header, and migrated Storybook API mocking from fetch-mock to MSW for reliable handler isolation.
context: At Rakuten France, the header package is shared across all product teams. The MSW migration unblocked reliable Storybook interaction testing for any component that depends on marketing API responses.
stack: React, TypeScript, Material UI, MSW, Storybook, Next.js

### [PP041] TypeScript "jump to source" fix — 49-package tsconfig
tags: typescript, monorepo, developer-experience, tsconfig, declarationmap, tooling, dx
scope: work
impact: Restored VS Code "Go to Definition" navigation to TypeScript source files across all 49 packages in @rakutenfrance monorepo by fixing declarationMap inheritance in the shared tsconfig.base.json.
context: At Rakuten France, the bug forced developers to land on .d.ts declaration files instead of source — silently degrading DX across every team consuming @rakutenfrance monorepo packages. Root-caused to a missing tsconfig inheritance chain.
stack: TypeScript, tsconfig, VS Code, monorepo

### [PP042] GitHub Copilot auto-reviewer in PR validation pipeline
tags: github-actions, github-copilot, ai, automation, developer-experience, code-review, ci/cd
scope: work
impact: Automated GitHub Copilot as a mandatory PR reviewer in the @rakutenfrance monorepo validation workflow, adding AI code review to every pull request without manual assignment.
context: At Rakuten France, as part of PR automation effort. Extended the pr-validation.yml to call the GitHub API for reviewer assignment on every opened PR.
stack: GitHub Actions, GitHub API, GitHub Copilot

## Experience

### Rakuten France
role: Software Engineer (CDI)
role_variants:
  frontend: Frontend Engineer (CDI)
  fullstack: Software Engineer (CDI)
  devops: DevOps Engineer (CDI)
  backend: Software Engineer (CDI)
location: Paris, France
period: Jan. 2025 – Présent
tags: react, next.js, typescript, ci/cd, github-actions, llm, openai, monorepo, micro-frontend, storybook, jest, cypress, docker, kubernetes, grafana, prometheus, design-system, material-ui, java, spring-boot, helm, helmfile, jenkins, consul, sops, go-templating, gitops, kibana, rabbitmq
bullets:
  - [frontend,fullstack] Architecturé la traduction LLM temps réel (OpenAI + Tolgee) pour le lancement international de la marketplace, avec impact estimé à 3M€ de revenus, incluant une solution de cache Redis améliorant les performances de 10x
  - [frontend,fullstack] Maintenu @rakutenfrance/mui (75+ composants MUI) dans un monorepo Lerna de ~50 packages, établissant les standards de configuration cross-équipes sur les micro-frontends
  - [frontend,fullstack] Réduit le runtime CI de 10 min à 2-3 min via une stratégie de test pyramid (Jest, Storybook interaction tests, Cypress E2E) sur l'équipe C2C
  - [frontend,fullstack,devops] Conçu et migré le pipeline CI/CD Jenkins → GitHub Actions du micro-frontend c2c-fo avec workflows parallèles PR/release et rollbacks automatisés sur 4+ environnements
  - [devops] Containerisé et déployé les applications Next.js sur Kubernetes via Helm charts écrits from scratch, avec gestion des values par environnement (dev / staging / prod)
  - [devops] Contribué au projet config-unified : migré c2c-fo (Next.js) et gateway (Java Spring Boot) depuis le système legacy Tatara vers Kubernetes via Helmfile — définition complète des values.yaml.gotmpl (resource limits, ConfigMaps, variables par env, injection de secrets SOPS)
  - [devops] Géré les déploiements multi-environnements sur 15+ namespaces (dev, QA, staging, prod) via GitOps avec Helmfile et Go templating, incluant un système d'app-flipping par namespace
  - [devops] Configuré la service discovery Consul avec health checks pour les services Docker et contribué aux pipelines GitHub Actions avec gates de promotion (Img2Prod)
  - [devops,fullstack] Intégré des dashboards Grafana/Prometheus pour la supervision du système LLM en production et Kibana pour les logs applicatifs
  - [backend,fullstack] Développé les APIs REST Java 17 / Spring Boot et interfaces Next.js / TypeScript SSR dans une architecture microservices de 50+ services (REST, RabbitMQ)
  - [frontend,fullstack] Migrated the 50-package monorepo to ESLint v9 flat config — rewrote the shared eslint-config-rakuten package from scratch and rolled out eslint.config.mjs across every package, unblocking the CI pipeline
  - [frontend,fullstack] Built two net-new MUI components including Jest and Storybook interaction tests
  - [frontend,fullstack] Architected MarketplaceContext (provider + feature flags + locale detectors) in tolgee-provider for marketplace-scoped i18n, and built the MarketingBanner component with MSW migration from fetch-mock in Storybook
  - [frontend,fullstack] Created the DSM Typography component mapping 130+ Figma design tokens to CSS custom properties, establishing the first token-driven component in @rakutenfrance/mui
  - [frontend,fullstack,devops] Built the @rakutenfrance monorepo PR validation GitHub Actions workflow from scratch — headless Cypress + Jest orchestration, live test summaries posted as PR comments via GitHub API, and deleted 353 lines of legacy Jenkinsfiles
  - [frontend,fullstack] Fixed a concurrency race condition in gtm-provider causing duplicate analytics API calls under simultaneous sendEvent executions, adding a Cypress regression guard
  - Restored VS Code "jump to source" navigation to TypeScript source files across all 49 packages by fixing declarationMap inheritance in the shared tsconfig.base.json

### Alwasaet
role: Full Stack Developer (Full-time, Remote)
role_variants:
  frontend: Frontend Developer (Full-time, Remote)
  fullstack: Full Stack Developer (Full-time, Remote)
  backend: Backend Developer (Full-time, Remote)
  devops: Full Stack Developer (Full-time, Remote)
location: Riyadh, Saudi Arabia
period: Sep. 2023 – Sep. 2024
tags: vue, typescript, tailwind, component-library, performance, profiling, swagger, rest-api, nestjs, postgresql, github-actions, docker, aws-ecr, aws-ecs, jest, supertest, redis, bull, eslint, prettier
bullets:
  - [frontend,fullstack] Développé des composants UI complexes pour la plateforme éducative d'ARAMCO (5 000+ utilisateurs/jour, multi-région) et créé une bibliothèque de composants partagés augmentant la vélocité de 40%
  - [frontend,fullstack] Identifié et résolu des goulots d'étranglement critiques via profiling sur une plateforme internationale multi-région
  - [frontend,fullstack] Établi les standards de qualité de code : code review, ESLint, Prettier, hooks pre-commit (Husky)
  - [backend,fullstack] Développé les APIs REST NestJS / TypeScript d'une plateforme de mise en relation professionnelle en architecture microservices (PostgreSQL)
  - [backend,fullstack] Développé un service de notifications asynchrones via Bull / Redis pour le messaging distribué
  - [devops,fullstack,backend] Conçu et mis en place les premiers pipelines GitHub Actions de l'entreprise : lint, tests automatisés (Jest / Supertest), build Docker, push ECR, déploiement ECS

### LIRMM — Université de Montpellier
role: Stagiaire Ingénieur R&D (Stage)
role_variants:
  backend: Stagiaire Ingénieur R&D — Backend & Infra (Stage)
  devops: Stagiaire Ingénieur R&D — Kubernetes & Distributed Systems (Stage)
  fullstack: Stagiaire Ingénieur R&D (Stage)
location: Montpellier, France
period: Fév. 2023 – Août 2023
tags: kubernetes, helm, kafka, docker, spring-boot, spring-cloud, java, minikube, coredns, microservices, distributed-systems
bullets:
  - [devops,backend,fullstack] Première expérience Kubernetes hands-on : déploiement complet d'une stack distribuée (app + Kafka + Zookeeper + PostgreSQL) sur cluster local Minikube via Helm charts
  - [devops,backend,fullstack] Migré une application microservices de Docker Compose + Spring Cloud (Eureka, Config Server, Zuul) vers Kubernetes, supprimant le service registry au profit de la service discovery native CoreDNS
  - [devops,backend,fullstack] Migré les configurations applicatives (Spring Cloud Config) vers ConfigMaps et Secrets Kubernetes
  - [backend,fullstack,devops] Introduit Apache Kafka (topics, consumer groups, Kafka Connect) pour découpler les microservices et remplacer les appels REST synchrones à fort couplage
  - Rédigé la documentation d'architecture et présenté les résultats à l'équipe de recherche du laboratoire

### Porsay — Plateforme logistique de livraison
role: Backend Developer (Freelance)
role_variants:
  backend: Backend Developer (Freelance)
  fullstack: Full Stack Developer (Freelance)
  devops: Backend Developer (Freelance)
location: Paris, France
period: Sep. 2023 – Août 2024
tags: node.js, typescript, express, postgresql, redis, rest-api, docker, github-actions, jest, supertest, swagger, openapi, cron, jwt, prisma, aws-s3
bullets:
  - [backend,fullstack] Développé et maintenu les APIs REST Express / TypeScript du core logistique : création de colis, suivi de statut (pickup → transit → delivered → failed) pour 1 000+ expéditions/jour
  - [backend,fullstack] Implémenté l'authentification JWT + refresh tokens avec middleware de rôles (client/admin/transporteur) et rate limiting par API key pour les intégrateurs e-commerce
  - [backend,fullstack] Développé un service de génération d'étiquettes PDF (bon de transport, code-barres GS1-128) avec archivage AWS S3 et liens signés temporaires
  - [backend,fullstack] Conçu un moteur de règles de routage automatique affectant les colis aux transporteurs (Colissimo, Chronopost, DPD) selon le poids, la destination et les SLAs contractuels
  - [backend,fullstack] Mis en place des jobs planifiés (cron) pour la relance des livraisons en échec, la purge des données expirées et l'envoi des rapports quotidiens
  - [devops,backend,fullstack] Mis en place les pipelines GitHub Actions : tests automatisés (Jest / Supertest), lint, build Docker, déploiement avec base PostgreSQL éphémère in CI

### Lasting Dynamics
role: Frontend Developer (Freelance, remote)
role_variants:
  frontend: Frontend Developer (Freelance, remote)
  mobile: React Native Developer (Freelance, remote)
  fullstack: Frontend & Mobile Developer (Freelance, remote)
location: Spain
period: Mar. 2022 – Juil. 2023
tags: react, react-native, typescript, react-navigation, react-query, styled-components, jest, react-testing-library, storybook, figma, rest-api, expo, ios, android
bullets:
  - [mobile,frontend,fullstack] Développé les écrans principaux de l'application mobile React Native (iOS + Android) : onboarding, home feed, fiche détail service, panier, et suivi de commande — à partir des maquettes Figma
  - [frontend,mobile,fullstack] Participé aux sessions de design review avec le designer et le PM pour challenger la faisabilité technique et proposer des ajustements d'UX avant le développement
  - [frontend,mobile,fullstack] Intégré les APIs REST backend (Node.js) en coordination avec l'équipe backend : alignement sur les contrats de données et gestion des états loading/error/empty dans l'UI
  - [frontend,mobile,fullstack] Écrit les tests unitaires et de composants (Jest + React Testing Library) sur les composants clés avec approche TDD sur plusieurs features
  - [frontend,mobile,fullstack] Documenté les composants UI réutilisables dans Storybook (Button, Card, InputField, BottomSheet) pour faciliter la réutilisation cross-features
  - [mobile,frontend] Corrigé des bugs remontés par QA et production : problèmes de navigation (React Navigation), gestion du clavier iOS, et comportements de scroll Android
  - Participé activement aux cérémonies agiles : daily standup, sprint planning, refinement, et rétrospectives — avec contribution à l'estimation des tickets via story points

## Skills

Frontend: React, Next.js, TypeScript, JavaScript, React Query, Redux, SWR, Zod, Tailwind CSS, Material UI, Shadcn, HTML5, CSS3, ESLint, Prettier
Testing: Jest, Cypress (unit, component, integration, E2E), Storybook, Playwright, MSW, Artillery, K6
CI/CD & DevOps: GitHub Actions, Jenkins, Docker, Kubernetes, Helm, Helmfile, GitOps, SOPS, Go templating, Consul, Nginx, Nx, Lerna, Pnpm
Monitoring: Grafana, Prometheus, Kibana
Messaging: Apache Kafka, RabbitMQ, Redis (Bull queues)
Backend: Node.js, Express, Java (Spring Boot), PostgreSQL, MongoDB, Redis, REST APIs, Swagger, OpenAPI
Mobile: React Native
Other: Vue.js, Python, Rust (notions), SQL
Tools: Figma, Git, Chromatic, Bundlephobia

## Education

### Master 2 Informatique – Génie Logiciel
institution: Université de Montpellier
location: Montpellier, France
period: 2024 – 2025
bullets:
  - Architecture logicielle, tests, développement collaboratif
  - Projet ML avec TensorFlow/Keras (transfer learning, W&B)

### Master 2 + Diplôme d'Ingénieur — Informatique
institution: École Supérieure en Informatique (ESI SBA)
location: Sidi Bel Abbès, Algeria
period: 2018 – 2023
bullets:
  - Diplômé avec mention
  - Mémoire LIRMM Montpellier : détection de vulnérabilités Android (Rust, Smali, analyse statique/dynamique)

## Projects

### Recrovia — AI Interview Platform
tags: ai, llm, openai, next.js, python, startup, fullstack, fraud-detection
scope: side
bullets:
  - Plateforme AI automatisant l'analyse d'entretiens RH (transcription + analyse temps réel via OpenAI + Deepgram)
  - Couche de détection de fraude anti-jailbreak pour des outputs IA fiables et conformes
  - Frontend Next.js/Shadcn/Tailwind, agent IA Python
url: recrovia.com

## Writing

### Blog technique — neoxs.me
role: Auteur technique
event: neoxs.me/blog
location: Paris, France
period: 2024 – Présent
bullets:
  - "The Great ESLint v9 Migration Adventure" — guide TypeScript → ESLint v9 flat config (14K+ vues)
  - "Critical Next.js Vulnerability (CVE-2025-29927)" — analyse bypass d'authentification (10K+ vues)

## Languages

French: C1
English: C1 (IELTS 7.5)
Arabic: native

## Notes for LLM

- CDI Frontend Engineer chez Rakuten France depuis Jan 2025, équipe C2C, micro-frontend c2c-fo
- Pour les rôles frontend/React : mettre en avant PP001 (CI/CD), PP006 (test pyramid), PP005 (design system), PP007 (performance)
- Pour les rôles fullstack : équilibrer frontend (React/Next.js) et PP002/PP003 (LLM architecture + cache)
- Pour les rôles senior/tech lead : PP002 (architecture 3M€), PP001 (CI/CD ownership), PP008 (cross-team standards)
- Pour les rôles startup : PP016 (Recrovia CTO), full ownership, product decisions
- Pour les rôles DevOps-adjacent : PP001 (GitHub Actions/K8s), PP004 (Grafana/Prometheus)
- Recrovia démontre la capacité à livrer un produit AI complet en tant que CTO
- PP017 + PP018 démontrent la maîtrise technique et le partage de connaissance (24K+ vues)
- IELTS 7.5 = C1 anglais — équipes internationales sans problème
- Ne jamais mentionner le salaire dans le CV
- Toujours inclure Recrovia sauf si le rôle ne valorise pas les side projects

### [PP100] Frontend Mentoring & Code Review Leadership
tags: mentoring, onboarding, code review, team leadership, knowledge transfer, frontend
scope: work
impact: Developed and delivered onboarding sessions and conducted rigorous code reviews to accelerate junior developer and intern autonomy on the c2c-fo frontend application.
context: As primary frontend owner, led structured onboarding covering app scope, core modules, technical stack, and non-trivial implementation decisions. Conducted detailed code reviews with explicit feedback on team practice alignment and technical approach decisions.
stack: frontend



### [PP104] Cross-functional design reviews
tags: collaboration, technical leadership, design systems, stakeholder management, documentation
scope: work
impact: Aligned product decisions across PM, design, and engineering by conducting structured feasibility reviews and technical documentation, ensuring implementation clarity and component reuse.
context: At Rakuten France, collaborated with product managers and designers throughout the feature development lifecycle—from requirements scoping through post-design review—to validate technical feasibility and optimize architectural choices.
stack: design systems, component libraries



### [PP043] SQL Query Optimization
tags: sql, database, performance, optimization, orm, reporting, indexing
scope: work
impact: Optimized SQL queries across projects ranging from large-scale (Rakuten France) to smaller systems, eliminating N+1 query patterns and implementing multi-table joins with strategic indexing.
context: At Rakuten France, collaborated with DBAs on query optimization; on smaller projects, independently managed full SQL optimization including index strategies and aggregated reporting queries.
stack: SQL, ORM

