# Master CV — Yacine

<!-- ─────────────────────────────────────────────────────────────────
  This is your single source of truth. Never edit outputs directly.
  Edit here, then run: npm run build-profile
  
  RULES:
  - Be exhaustive — add every story, even small ones
  - The LLM selects and filters — your job is just to document
  - Proof point IDs must be unique (PP001, PP002...)
  - Tags are lowercase, comma-separated, used for JD matching
  - Impact = one sentence: action verb + what + measurable result
────────────────────────────────────────────────────────────────── -->

## Contact

name: Yacine [Lastname]
title: Frontend Engineer
email: yacine@example.com
phone: +33 6 XX XX XX XX
location: Paris, France
linkedin: linkedin.com/in/yacine
github: github.com/yacine
website:

## Summary

Développeur frontend avec X ans d'expérience, spécialisé en React et TypeScript. 
Expérience sur des projets d'envergure [ajouter contexte]. 
À l'aise sur des environnements fullstack Node.js et des pipelines CI/CD.
Basé à Paris, ouvert au remote et au hybride.

## Proof Points

<!-- 
  Format strict — le parser LLM en dépend.
  Ne pas supprimer les champs même si vides.
  scope: work | side | open-source | freelance
-->

### [PP001] [Titre court de l'histoire]
tags: react, typescript, frontend, [ajouter tags]
scope: work
impact: [Verbe d'action] + [ce que tu as fait] + [résultat mesurable, ex: réduisant le temps de X de Y%]
context: [Taille d'équipe, timeline, niveau d'ownership — ex: "Solo, 3 mois, full ownership"]
stack: [React, TypeScript, ...]

### [PP002] [Titre court]
tags: [tags]
scope: work
impact: [impact]
context: [context]
stack: [stack]

### [PP003] [Titre court]
tags: [tags]
scope: work
impact: [impact]
context: [context]
stack: [stack]

<!-- Ajouter autant de proof points que nécessaire -->
<!-- Projets perso, contributions open-source, formations significatives -->

### [PP010] [Projet side / open-source]
tags: [tags]
scope: side
impact: [impact]
context: [context]
stack: [stack]

## Experience

<!--
  Format strict pour le parser.
  bullets = 3-4 max par rôle, impact-first
  Garder TOUS les rôles ici — même les moins pertinents
  Le LLM sélectionne ce qui est pertinent par JD
-->

### [Company Name A]
role: [Titre du poste]
location: Paris, France
period: Jan. 2024 – Présent
tags: react, typescript, [ajouter tags du rôle]
bullets:
  - [Verbe] [ce que tu as fait] ([stack utilisé]), [résultat mesurable]
  - [Verbe] [ce que tu as fait], [résultat ou contexte]
  - [Verbe] [ce que tu as fait] avec [contexte équipe/produit]

### [Company Name B]
role: [Titre]
location: Paris, France
period: Mar. 2022 – Dec. 2023
tags: [tags]
bullets:
  - [bullet]
  - [bullet]

### [Company Name C]
role: [Titre]
location: [Ville], France
period: Sep. 2020 – Feb. 2022
tags: [tags]
bullets:
  - [bullet]

## Skills

<!--
  Liste complète et non filtrée.
  Le LLM réordonne et filtre par pertinence selon le JD.
  Toujours utiliser les noms exacts des technologies.
-->

Frontend: React, Next.js, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Sass, Redux, Zustand, Storybook, Playwright, Jest, Vitest, React Testing Library
Backend: Node.js, Express, NestJS, REST API, GraphQL (notions)
DevOps: Docker, GitHub Actions, CI/CD, Linux, Nginx, notions AWS (S3, EC2)
Databases: PostgreSQL, MySQL, MongoDB, Redis (notions)
Tools: Git, Figma, Webpack, Vite, VS Code

## Education

### [Diplôme / Titre]
institution: [École / Université]
location: Paris, France
period: 2018 – 2021
bullets:
  - [optionnel: mention, projet notable, bourse]

## Certifications

<!-- Optionnel — inclure seulement si tu en as -->

<!-- 
- name: [Nom de la certification]
  issuer: [Organisme]
  date: 2024
-->

## Projects

<!-- Projets perso significatifs, contributions open-source -->
<!-- Inclure seulement si le projet a un résultat observable -->

<!--
### [PP010] [Nom du projet]
tags: [tags]
scope: side
bullets:
  - [ce que tu as construit et pourquoi c'est notable]
url: github.com/yacine/[project]
-->

## Languages

<!--
  Format utilisé dans skillCategories["Languages"]
  Inclus automatiquement dans la section Skills du CV généré
-->

French: native
English: C1
Arabic: native

## Notes for LLM

<!--
  Instructions permanentes pour la génération de CV.
  Modifier ici pour changer le comportement global.
-->

- Pour les rôles frontend: mettre en avant React, TypeScript, performance, DX
- Pour les rôles fullstack: équilibrer frontend et Node.js
- Pour les rôles devops: mettre en avant GitHub Actions, Docker, CI/CD
- Toujours mentionner l'expérience multi-archetype comme un atout
- Ne pas mentionner le salaire dans le CV