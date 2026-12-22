# KAKÈLAB « situation concrète » — prototype local du 22 décembre 2026

**État : local uniquement. Rien publié, rien fusionné, personne contacté. KAKÈLAB existant intact.**

Kevin : « Je veux ça pour la recherche clinique avec KAKÈLAB », « Base toi sur ce qui est déjà fait », « Récupérer tout ».

## 1. Audit VIHINTOH (pages publiques, https://vihintoh.bj/)

Ce qui fait sa force, transposable sans copier identité ni contenu :

- **Entrée par situation concrète** : « Quelle situation vous concerne ? » — pharmacie de garde, clinique, soins à domicile, urgence, « je ne sais pas quoi faire » avec l’assistant OLA.
- **Annuaires par ville** : pharmacies de garde ville par ville (Cotonou, Porto-Novo, Abomey-Calavi, Parakou…), filtre « garde confirmée » relié à une fiche officielle.
- **Page urgence publique** : numéros prioritaires (SAMU 112, pompiers 118, ministère 136) sans compte.
- **Confiance par les limites** : « Une fiche d’annuaire ne prouve ni une garde ni une ouverture en temps réel » ; OLA oriente sans diagnostic et sans remplacer un professionnel.
- **Public sans compte / services protégés** : la page d’accueil guide vers les parcours publics et les services protégés.

Limites observées : l’assistant exige une connexion ; la fraîcheur réelle des fiches n’est pas affichée fiche par fiche sur les pages publiques lues ; pas de date de vérification visible par fiche.

## 2. Audit KAKÈLAB existant (https://kakelab-africa.pages.dev/)

- Positionnement déjà juste : « le pont de la recherche clinique, du Bénin à l’Afrique de l’Ouest », sources d’abord, limites aussi, sans données patient.
- **Compteurs conservés : 31 modules, 44 scénarios, 13 outils** ; base pédagogique bilingue 174 entrées, 11 catégories.
- Parcours déjà publiés : « J’ai un problème » (8 étapes), « Concevoir un essai », auditer un essai, campus, Afrique de l’Ouest (structures, dossier, langues, vérifications).
- Outils : fenêtre de visite, CAPA, checklists monitoring/activation/clôture, calendrier de repères, suivi d’actions, pilotage qualité, modèles, entraînement/quiz, consentement audio et cas.
- Confiance : méthode éditoriale, limites, confidentialité, registre des données, veille datée, newsletter sans collecte pour l’instant.
- **Manque par rapport à VIHINTOH** : pas de porte d’entrée unique « quelle situation vous concerne ? » couvrant patient, centre, formation, éthique, financement, mentor, emploi, partenaire ; pas d’annuaire sourcé et daté des registres/autorités/formations ; pas d’assistant d’orientation grand public.

## 3. Concept construit : la porte « situation » par-dessus l’existant

Prototype : `index.html` (un fichier, vanilla, aucune donnée envoyée).

- **10 situations** cliquables, chacune avec parcours en 4 étapes, documents à préparer, liens officiels, limite honnête :
  1. Je cherche un essai clinique
  2. Je cherche un centre ou un investigateur
  3. Formation GCP gratuite
  4. Poste ARC/CRA ou data
  5. Éthique et réglementation au Bénin (CNERS, ABMed)
  6. Financement
  7. Mentor ou expert
  8. Emploi et opportunités
  9. Partenaire d’étude
  10. Urgence protocole / problème terrain
- **Encadré urgence protocole** dès l’accueil, renvoyant au parcours existant « J’ai un problème ».
- **Annuaire vérifié** avec recherche insensible aux accents et filtres pilules (registres, éthique/réglementation, formations, financement) ; chaque fiche affiche source et date/statut de vérification.
- **Assistant d’orientation prudent** : 3 questions, recommandation déterministe, aucun envoi, aucun diagnostic, aucun conseil médical individuel.
- **Pilules pliables** « Tout l’existant, récupéré et réorganisé » : parcours, connaissance, outils, confiance — liens vers les pages publiées.
- **DA KAKÈLAB respectée** : bleu #17419c, encre #0d2b36, crème, ochre rare, titres serif éditoriaux, cartes 12 px, badges pilules (DESIGN.md du dépôt).
- Accessibilité : lien d’évitement, focus visible, `aria-pressed`, zones `aria-live`, cibles tactiles larges, `prefers-reduced-motion`, aucun débordement horizontal mesuré desktop/mobile.

## 4. Inventaire avant / après — preuve rien perdu

| Élément existant | Avant | Dans le prototype |
|---|---|---|
| Compteurs 31 / 44 / 13 | Publiés | Affichés tels quels en accueil |
| Base 174 entrées, 11 catégories | Publiée | Mentionnée, liée via modules/formation |
| « J’ai un problème » 8 étapes | /fr/probleme | Encadré urgence + situation 10 |
| Concevoir / auditer un essai | Publiés | Pilule existant + situations |
| Campus, rôles, entraînement | Publiés | Situations ARC, formation, mentor |
| Afrique de l’Ouest (structures…) | Publié | Situations centre, partenaire |
| Outils (CAPA, monitoring…) | Publiés | Pilule outils + liens directs |
| Modèles, consentement cas/audio | Publiés | Pilule outils |
| Limites, méthode, confidentialité | Publiés | Section limites + pilule confiance |
| FR/EN, PWA, newsletter | Publiés | Non touchés ; prototype FR seul, à décliner EN |

Le prototype **ajoute une porte**, il ne remplace aucune page. Intégration réelle recommandée : nouvelle page d’accueil ou section en tête de l’accueil actuel, routes existantes inchangées.

## 5. Données vérifiées le 22/12/2026 (sources officielles)

- **ABMed** : supervision des essais cliniques au Bénin, lignes directrices EC-LD-0001 applicables depuis le 12/09/2025, autorisation d’essai clinique (AEC), avis éthique CNERS, soumission parallèle ou séquentielle.
- **CNERS** : décret 2013-48, loi 2010-40 code d’éthique. Coordonnées officielles actuelles **à confirmer** avant publication.
- **PACTR** : registre primaire OMS pour l’Afrique, gratuit, alimente ICTRP.
- **OMS ICTRP** : portail de recherche, pas un registre.
- **The Global Health Network** : ICH GCP E6(R3) gratuit, en français, certificat.
- **Global Health EDCTP3** : appels 2027, 35 M€ compétitifs, ouverture 19/01/2027, première étape 09/03/2027.

## 6. Limites légales tenues

- Pas de CRO fictive, pas de recrutement de participants, pas de jugement d’éligibilité.
- Aucune promesse d’emploi, de financement, d’inclusion ou d’autorisation.
- Données personnelles minimales : parcours publics sans compte, aucun identifiant patient, assistant sans transmission.
- Fiches centres/experts/emplois : seulement avec accord et source officielle datée, jamais inventées.

## 7. Roadmap données à vérifier avant toute publication

1. CNERS : contact officiel, modalités et délais de soumission actuels.
2. ABMed : portail de soumission AEC, pièces et délais en vigueur, frais éventuels.
3. Centres béninois : liste sourcée (CNHU-HKM, CHU, instituts, universités) avec accord de référencement.
4. Essais ouverts au Bénin : extraction PACTR/ICTRP datée, statut revérifié, jamais de copie figée sans date.
5. Formations : catalogue gratuit FR à jour (GCP, éthique, data, pharmacovigilance).
6. Financements : EDCTP3, ANRS MIE, Wellcome, NIH — éligibilité Bénin vérifiée appel par appel.
7. Emplois/mentors : charte de publication, expiration automatique des offres, accord écrit des experts.
8. Version EN, intégration au dépôt KAKÈLAB (branche + PR), tests `pnpm verify`, puis publication seulement sur accord explicite de Kevin.

## 8. Vérifications du prototype

- Playwright headless, desktop 1440×1000 et mobile 390×844 : 10 situations, 8 fiches annuaire, 0 erreur JS, 0 débordement horizontal.
- Interactions testées : clic situation « Éthique et réglementation », recherche « gcp » → 1 fiche.
- Captures relues visuellement : `prototype-desktop.png`, `prototype-mobile.png`, variantes parcours.

## Enrichissement maximal — 22/12/2026 soir (local, non publié)
- Situations : 10 → 16 (data/biostat, pharmacovigilance, qualité/audit, consentement/communauté, publication, reconversion).
- Annuaire : 8 → 16 fiches (AVAREF, WANETAM, EDCTP3 outils, NIH IPPCR, CDISC, ICH, CTIS, Wellcome) avec statut de vérification.
- Nouveau : recherche globale, métiers/compétences/CV (8 rôles), tableau pays Afrique de l'Ouest éthique/réglementation, checklists interactives (activation, consentement, SAE, clôture) avec progression, modèles, glossaire FR/EN cherchable (12 termes), FAQ, bascule FR/EN du titre principal.
- Existant récupéré intact : compteurs 31/44/13, liens parcours/modules/outils/confiance.
- Vérifié Playwright desktop+mobile : 16 situations, 16 fiches, 8 métiers, 12 termes, recherche globale SAE = 4 résultats, 0 erreur JS, 0 débordement horizontal.
- Limites : pas CRO fictive, pas recrutement patients, aucune promesse emploi/financement, fiches pays à revérifier à la source avant publication.

## Boîte à outils de toute la chaîne — ajout 22/12/2026

16 outils interactifs locaux ajoutés en pilules, recherche et filtres par rôle/phase, copier et imprimer/PDF, aucun envoi de données : fenêtre de visite ; échéance SAE/SUSAR avec délai saisi depuis protocole/SOP/réglementation ; suivi actions/CAPA ; matrice risques RBQM ; RACI ; budget simple ; projection recrutement ; taille d’échantillon deux proportions avec limites ; randomisation pédagogique non réglementaire ; checklist par rôle/moment ; pilotage queries/gel ; stock produit/chaîne du froid ; flux échantillons laboratoire ; suivi soumissions éthique/autorité ; checklist publication ; modèles messages/rapports.

Rôles couverts : promoteur, chef de projet, ARC/CRA, coordinateur, investigateur, pharmacien, data manager, biostatisticien, pharmacovigilance, qualité/audit, réglementaire/éthique, recrutement, laboratoire, logistique, finance/contrats, publication.

Vérification Playwright desktop/mobile : 16 outils, filtre ARC/CRA = 9, recherche SAE = 3, calcul visite et échantillon testés, 0 erreur console, 0 débordement horizontal. Captures `outils-chaine-desktop.png` et `outils-chaine-mobile.png`. Rien publié ; existant conservé.
