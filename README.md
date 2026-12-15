# Eco-Sea – Zéro déchets en rade

> *Agir aujourd'hui, préserver demain*

Plateforme web (installable sur téléphone) pour fédérer les bénévoles du littoral de la rade de Brest :
trouver un ramassage, s'y inscrire, signaler une zone polluée, déclarer ses déchets ramassés et suivre
l'impact de la communauté. Projet réalisé en Scrum dans le cadre du module « Gestion de projet et méthode
agile » (M2 ISEN, 2026-2027).

Site en ligne : https://eco-sea.netlify.app

## Équipe

| Rôle | Membre |
|---|---|
| Product Owner | LE GOFF Paul |
| Scrum Master | WOLFF Nicolas |
| Équipe de réalisation | BORDEUX Eliot, BOUDRAA Virgile, TOURNEUX Antoine |

## Fonctionnalités

| ID | Fonctionnalité | Page |
|---|---|---|
| US1 / US2 | Carte des ramassages et fiche détaillée | `/`, `/ramassages/[id]` |
| US0 | Création de compte et connexion | `/connexion` |
| US3 / US8 | Inscription à un ramassage, matériel apporté | `/ramassages/[id]` |
| US4 | Création d'un ramassage (organisateurs) | `/ramassages/nouveau` |
| US5 / US9 | Signalement d'une zone polluée (photo, position, consentement), confirmation | `/signaler`, `/signalements/[id]` |
| US6 | Déclaration des déchets ramassés | `/declarer` |
| US7a / US7b | Impact individuel et collectif, évolution sur 8 semaines | `/impact` |
| US10 | Météo des déchets (tendance, carte de chaleur, types de déchets) | `/meteo` |
| US15 | Politique de confidentialité et consentements | `/confidentialite` |
| US16 / US14 | Page de présentation, installation sur l'écran d'accueil | `/decouvrir` |

## Technologies

- **Next.js 16** (React, TypeScript) et **Tailwind CSS**, interface pensée d'abord pour le téléphone
- **Supabase** : base PostgreSQL, authentification, stockage des photos, règles d'accès (RLS)
- **Leaflet** et **OpenStreetMap** pour les cartes
- **Netlify** pour l'hébergement (déploiement automatique à chaque fusion sur `main`)

## Installation en local

1. `npm install`
2. Créer un fichier `.env.local` à la racine :
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<projet>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<clé publique>
   ```
3. Dans Supabase > SQL Editor, exécuter dans l'ordre les scripts du dossier `supabase/` :
   1. `schema.sql` – tables, règles d'accès et droits de l'API
   2. `storage_photos.sql` – stockage des photos de signalement
   3. `sprint3_us9_us8.sql` – confirmations et matériel
   4. `donnees_demo_T2.sql` – données de démonstration (facultatif, nécessite un compte organisateur)
4. `npm run dev`, puis ouvrir http://localhost:3000

Pour donner le rôle organisateur à un compte :
```sql
update profils set role = 'organisateur'
where id = (select id from auth.users where email = 'adresse@exemple.fr');
```

## Organisation du code

```
src/app/
├── page.tsx                  Carte d'accueil
├── components/               Carte, carte de chaleur, choix de position, barre et pied de page
├── lib/supabase.ts           Connexion à Supabase
├── connexion/  declarer/  impact/  meteo/  signaler/  decouvrir/  confidentialite/
├── ramassages/[id]/  ramassages/nouveau/  signalements/[id]/
└── manifest.ts               Installation sur l'écran d'accueil
supabase/                     Scripts SQL versionnés
```

## Méthode de travail

Une branche et une Pull Request par User Story, aperçu Netlify de chaque Pull Request, puis fusion sur
`main`. Le déroulé des sprints, les décisions et les rétrospectives sont détaillés dans le rapport du TP.
