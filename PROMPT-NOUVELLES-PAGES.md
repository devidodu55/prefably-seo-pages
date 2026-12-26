# Prompt : générer de nouvelles pages SEO pour prefably.app

Tu écris 10 pages web pour le site prefably.app. Types possibles : « alternatives », « comparatif », « guide » et « classement ». Répartis-les librement entre ces types, en gardant au moins une page de chaque type demandé.

Avant d'écrire quoi que ce soit, regarde ce qui est déjà fait : ouvre le dépôt `prefably-seo-pages` (dossiers `alternatives/`, `compare/` et le guide à la racine) et lis les pages existantes. Ne refais pas un sujet déjà traité, et ne copie aucun de leurs passages.

Tu n'as pas accès au code du site : tout ce dont tu as besoin est dans ce prompt. Tu fais les recherches sur les concurrents, puis tu écris chaque page en HTML complet.

## 1. Ce que Prefably est (seule source sur notre produit)
- Générateur d'assets IA pour jeux vidéo : 9 types d'assets (icônes, textures avec normal maps, props 3D exportés en GLB, terrains, scripts C#, menus UI Toolkit, musiques, effets sonores, voix).
- Une charte graphique (style guide) par projet pour garder la cohérence.
- Travail en workflows visuels par nœuds, ou par un agent IA qui utilise des outils MCP.
- Plugin Unity gratuit sur tous les plans (Unity 2022.3 LTS et Unity 6). Plugin Godot en bêta.
- Plan gratuit : 100 crédits par mois, sans carte, 3 projets, usage commercial autorisé.
- Pro : 19,99 € TTC par mois, 2 000 crédits. Ultra : 59,99 € TTC par mois, 6 000 crédits. Packs : 1 000 crédits 12,99 €, 5 000 crédits 54,99 €.
- Remboursement des générations échouées.
- Pas d'API publique annoncée. Les plans Pro et Ultra peuvent brancher leurs propres clés de fournisseur IA : ce n'est PAS une API Prefably. Ne dis jamais que Prefably a une API.
- Pas de rigging ni d'animation 3D, pas d'outil d'animation de sprites, pas d'entraînement de modèle sur mesure.

## 2. Pages déjà publiées (à lire dans le dépôt avant de commencer)
- Alternatives : /alternatives/ludo-ai, /alternatives/meshy, /alternatives/scenario, /alternatives/leonardo, /alternatives/midjourney, /alternatives/recraft, /alternatives/tripo, /alternatives/layer, /alternatives/pixellab
- Comparatifs : /compare/meshy, /compare/ludo-ai, /compare/scenario, /compare/layer, /compare/pixellab, /compare/leonardo, /compare/midjourney, /compare/tripo
- Guide : /best-ai-game-asset-generators

Choisis des concurrents ou des sujets absents de cette liste (par exemple un outil de sprites, un outil d'animation, un générateur de sons ou de musique, un guide par moteur), pour éviter de faire doublon.

## 3. Recherche obligatoire
Pour chaque concurrent, va chercher sur son site officiel : types d'assets, moteurs supportés (plugins), API, plans et prix, usage commercial sur le plan gratuit, droits sur les sorties. Si une information n'est pas sur la page officielle, écris « non précisé » ou « à vérifier » plutôt que de la deviner. Si tu utilises un site tiers, signale-le dans la page.

## 4. Règles de qualité
- Aucun chiffre, prix, fonction ou licence qui ne vient pas d'une source que tu as lue.
- Pas de « n°1 » ou de « meilleur » sans critère. Chaque outil est recommandé pour un cas précis (« Best for : … »).
- Prefably est présenté honnêtement, avec ses limites (pas de rigging, pas d'API publique). Il est signalé comme notre produit.
- Pas de comparaison de crédits entre deux services : les unités sont différentes.
- Les pages ne se copient pas : chapô, raisons, conseils et FAQ différents d'une page à l'autre.
- Ton : français clair, phrases courtes, pas de jargon inutile.

## 5. Structure à respecter

### Page « alternatives » (1 200 à 1 500 mots)
1. Fil d'Ariane, H1 (avec le mot-clé), chapô de 3 ou 4 phrases.
2. « Written by the Prefably team. Facts checked on [date] on each product's public pages. »
3. Short answer : une liste « Best for … : outil ».
4. Why look for a [outil] alternative : 4 ou 5 raisons factuelles.
5. Cinq alternatives, une section chacune (150 à 200 mots) : description, points forts, limites, prix, « Best for ». Prefably est une des cinq, en premier, identifié comme notre produit.
6. Tableau comparatif (types d'assets, moteurs, API, plan gratuit, premier prix payant).
7. How to choose : une phrase par cas d'usage.
8. FAQ de 5 ou 6 questions.
9. Sources et marques, puis un bouton vers l'application.

### Page « comparatif » (800 à 1 000 mots)
1. Fil d'Ariane, H1, chapô.
2. Verdict en bref : qui gagne sur quoi, en deux paragraphes.
3. Tableau de 10 à 15 lignes, groupées (création, moteurs, API, licence, prix). « Non précisé » si absent.
4. Where [concurrent] is stronger ; Where Prefably is stronger.
5. Exemple de workflow pour chacun.
6. Choose [concurrent] if … ; Choose Prefably if …
7. FAQ de 4 ou 5 questions.
8. Sources et marques.

### Page « classement » (1 000 à 1 400 mots)
Une liste classée d'outils pour un besoin précis (par exemple « meilleurs générateurs de sprites pour Unity » ou « meilleurs outils de musique pour jeux indés »).
1. Fil d'Ariane, H1 avec le besoin, chapô qui dit sur quels critères on classe.
2. Critères : une liste courte (4 ou 5), chacun avec sa définition et la source où on le vérifie.
3. Classement : de 5 à 7 outils, un par section (150 à 200 mots) : ce qu'il fait bien, ses limites, son prix, « Best for ». Pas de note chiffrée inventée : l'ordre suit les critères, et le texte le justifie.
4. Tableau récapitulatif, une colonne par critère.
5. Prefably figure dans le classement quand il est pertinent, identifié comme notre produit, avec ses limites.
6. FAQ de 4 ou 5 questions. Sources et marques.

### Page « guide » (1 800 à 2 200 mots)
1. Comment on a choisi les outils (et le fait que Prefably en fait partie).
2. Liste par besoin (une ligne par cas d'usage).
3. Tableau de comparaison de tous les outils cités.
4. Une section par thème (images ou assets de jeu, licences, moteurs et formats, comment choisir en quatre étapes).
5. Ce que Prefably ne fait pas.
6. FAQ de 5 questions. Sources.

## 6. Format de livraison
- Un fichier HTML complet par page, avec `<!doctype html>`, `<head>` (title de 60 caractères environ, meta description de 150 à 160, canonical, Open Graph, JSON-LD BreadcrumbList et FAQPage) et `<body>`.
- Feuille de style : `/assets/css/site.css`. Scripts : `/assets/js/site.js`. Logo : `/assets/img/logo.svg`. Chemins absolus à la racine.
- Un seul `<h1>` par page. Vrai texte, pas d'image de texte. Tableaux en `<table>`.
- Lisible sans défilement horizontal à 390 px de large.
- Nom du fichier : le slug de l'URL, par exemple `alternatives/nom.html` ou `compare/nom.html`.
- Livre les pages une par une. Après chaque page, liste les informations que tu n'as pas pu vérifier.

## 7. Avant de rendre une page, vérifie
- Aucun crochet ou jeton `{{…}}` restant.
- Un seul H1, JSON-LD valide, FAQ identique entre le JSON-LD et le texte visible.
- Les faits correspondent à la section 1 et aux sources lues.
- Aucune phrase qui affirme une API Prefably.
