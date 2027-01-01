# Distant Table : macros Savage Worlds pour Foundry VTT

*[English version](README.md)*

**Distant Table** est un ensemble de macros pour jouer à **Savage Worlds (SWADE)** sur **Foundry VTT** : une palette de dés
pour les jets de trait et tous les autres, messages privés entre joueurs, jetons et aides de jeu. Les jets et les jetons s'affichent sous forme de cartes
« parchemin » dans le tchat, dans la langue de chaque joueur (français ou anglais).

Les macros sont développées avec Foundry v14, sur The Forge, avec le
[système SWADE](https://gitlab.com/peginc/swade).

## Intention

Ces macros limitent volontairement **l'assistance et l'automatisation**. Automatiser n'a rien de
répréhensible, mais j'ai remarqué que mes joueurs étaient moins créatifs avec les règles, et finissaient
par les méconnaître, parce qu'ils étaient devenus passifs.

Les macros visent à reproduire ce qui se passe autour d'une vraie table : lancer les dés, calculer les
modificateurs à la main, recevoir et dépenser des jetons, s'échanger des messages privés, se montrer une
carte ou une lettre. Le reste de notre
façon de jouer sur Foundry va dans le même sens :

- **L'initiative** est gérée par le système (tirage des cartes).
- Nous nous contentons de **déplacer des tokens** : nous ne choisissons pas de cible, et nous ne laissons pas
  le système déterminer si une attaque réussit, tirer les dégâts ni les appliquer.
- Nous utilisons la fonction native de Foundry, le **ping**, pour désigner un endroit à l'écran.
- Nous utilisons **SimpleFog** à la place du brouillard de guerre et de la gestion de la visibilité de
  Foundry.

Si tu cherches l'inverse, une table où le système fait les comptes à ta place, ces macros ne sont
probablement pas ce qu'il te faut.

## Ce qu'il faut

| | |
|---|---|
| Foundry VTT | v13 ou v14 |
| Système | Savage Worlds Adventure Edition (SWADE) |
| [Macro Runner](https://foundryvtt.com/packages/macro-runner) | Lance `start-session` au démarrage du monde (voir [Installation](#installation)) |
| [Dice So Nice](https://foundryvtt.com/packages/dice-so-nice) | Facultatif : dés en 3D, effet spécial sur un double 1, animation du jeton |

## Installation

1. Dans Foundry, en tant que meneur de jeu, crée une macro de type **script**, colle-y ce code et exécute-la.
   Elle télécharge [`install-macros.js`](install-macros.js) depuis ce dépôt et l'exécute ; tu peux la supprimer
   ensuite.

   ```js
   const url = "https://raw.githubusercontent.com/BenjaminLupu/distant-table/main/install-macros.js";
   const response = await fetch(url, { cache: "no-store" });
   if (!response.ok) return ui.notifications.error(`Download failed: HTTP ${response.status}`);
   new Function(await response.text())();
   ```

   Ce code exécute, avec tes droits de meneur de jeu, ce que contient le dépôt au moment où tu le lances. Si tu
   préfères le lire d'abord, ou si le téléchargement échoue, colle à la place le contenu de
   [`install-macros.js`](install-macros.js) dans la macro.
2. Rafraîchis la page (F5).
3. Configure **Macro Runner** pour qu'il lance la macro `start-session` au démarrage (réglages de Macro
   Runner, *Global Startup Macros*). Le nom doit être exactement `start-session`.

L'installeur crée les macros, les range dans un dossier **Distant Table** du répertoire des macros, leur donne
leurs icônes et les place dans la barre de raccourcis de **tous**
les utilisateurs du monde, connectés ou non :

| Emplacement | Macro | Pour |
|:---:|---|---|
| 1 | Lancer les dés (palette de dés) | Tout le monde |
| 2 | Dépenser un jeton | Tout le monde |
| 3 | Message privé | Tout le monde |
| 4 | Aides de jeu | Tout le monde |
| 5 | Distribuer des jetons | Meneur de jeu seulement |
| | `start-session` (sans emplacement) | Lancée au démarrage |
| | `distant-table-updater` (sans emplacement) | Meneur de jeu seulement |

<p align="center"><img src="screenshots/foundry-hotbar.png" alt="La barre de raccourcis après l'installation : la palette de dés, Dépenser un jeton, Message privé, Aides de jeu et, pour le MJ, Distribuer des jetons." width="520"></p>

Tu peux relancer `install-macros.js` à tout moment pour mettre les macros à jour : il ne renomme jamais une
macro que tu as renommée. Il retire aussi les macros de jet de trait installées par une version précédente. Pour tout retirer, exécute [`uninstall-macros.js`](uninstall-macros.js).
Rafraîchis la page (F5) après chaque installation.

### Mettre à jour

Une fois les macros installées, plus besoin de copier-coller : la macro `distant-table-updater`, dans le
dossier Distant Table (meneur de jeu seulement), télécharge le dernier `install-macros.js` de ce dépôt et
l'exécute. Si cette version est déjà installée, elle le dit et propose de la réinstaller. Un changement poussé sur
GitHub est vu en une minute au plus.

Elle exécute avec les droits du meneur de jeu tout ce que contient la branche `main` du dépôt. Si tu fais ta
propre copie du dépôt, change le nom du dépôt en tête de [`update-macros.js`](update-macros.js).

> **Astuce.** Le système SWADE poste son propre message dans le tchat quand un jeton est dépensé ou donné.
> Pour éviter un doublon avec les cartes ci-dessous, désactive le réglage de monde SWADE qui notifie les
> jetons dans le tchat (`notifyBennies`).

## Les macros

> Les captures d'écran montrent l'interface en français ; les cartes et les fenêtres suivent la langue de chaque joueur.

### Lancer les dés (palette de dés)

La fenêtre unique pour tous les jets : choisis combien de dés de chaque taille (d4, d6, d8, d10, d12), et
éventuellement le **dé Joker** (un d6).

- Chaque dé est lancé séparément, avec sa propre ligne et ses propres explosions (un dé qui explose
  s'affiche `8💥 + 3 = 11`).
- **Un dé et le dé Joker** font un **jet de trait** : le meilleur est gardé.
- Le dé Joker ne peut être ajouté que s'il y a **un seul** dé. Avec plusieurs dés, un dé sans le dé
  Joker, ou le dé Joker seul, le jet est un **jet libre** : les dés sont additionnés, le modificateur est
  ajouté une seule fois, et la difficulté est 0 par défaut (aucun résultat affiché tant que tu n'en fixes
  pas une).

<p align="center"><img src="screenshots/dice-palette.png" alt="La palette de dés" width="600"></p>

#### La carte de jet de trait

<p align="center"><img src="screenshots/trait-roll.png" alt="Un jet de trait : la carte telle qu'elle apparaît, avant le jet définitif" width="300"></p>

Sous le total, la personne qui a lancé (et le MJ) peut régler un **Modificateur** (−6 à +6) et une
**Difficulté** (4 par défaut) avec les boutons − et +, puis cliquer sur **Jet définitif**. La carte montre
alors les dés modifiés, **Réussite** ou **Échec** (en vert ou en rouge), et une **prouesse** par tranche
complète de 4 points au-dessus de la difficulté. Le bouton devient **Ajuster**, pour modifier de nouveau
les valeurs.

<p align="center"><img src="screenshots/roll-adjustments.png" alt="La carte après Jet définitif : dés modifiés, résultat, prouesse et bouton Ajuster" width="300"></p>

- Un dé ne descend jamais sous 1, quel que soit le modificateur (`5 − 6 → 1`).
- **Double 1** : si les deux dés montrent 1, le total est remplacé par un 💀 (échec critique). La carte ne
  peut pas être ajustée, et Dice So Nice joue son effet *Obscurité* sur les dés.

### Message privé

Envoie un message privé à un autre joueur connecté (ou au MJ). Il arrive sous forme de carte avec un bouton
**Répondre**. Le curseur va directement dans le champ de texte, pour écrire comme pour répondre. Le
destinataire, et lui seul, entend un court son.

<p align="center"><img src="screenshots/get-private-message.png" alt="Un message privé reçu, avec son bouton Répondre" width="330"> <img src="screenshots/reply-private-message.png" alt="La fenêtre de réponse" width="560"></p>

### Dépenser un jeton

Un clic dépense un jeton de ton personnage assigné (le MJ dépense ses propres jetons) avec le système SWADE :
le compte des jetons, l'animation Dice So Nice et les règles SWADE sont gérés par le système. Une carte
indique à tout le monde qui en a dépensé un et **combien de jetons il reste**, en gras quand il en reste un
et en rouge quand il n'en reste plus.

<p align="center"><img src="screenshots/spend-benny.png" alt="Un jeton dépensé, avec le nombre de jetons restants" width="300"></p>

Si tu es **propriétaire de plusieurs personnages**, une petite fenêtre te demande lequel dépense le jeton
(un personnage sans jeton est grisé ; ton personnage assigné est choisi par défaut).

### Distribuer des jetons (meneur de jeu seulement)

Une fenêtre avec les avatars des personnages des **joueurs connectés**. Clique les personnages qui reçoivent
un jeton, clique le nom d'un joueur pour choisir tous ses personnages, ou clique **Tous**, puis
**Distribuer**. Chaque personnage choisi reçoit un jeton, et une carte de tchat indique qui en a reçu un.

<p align="center"><img src="screenshots/give-benny.png" alt="Distribuer des jetons : les personnages à choisir et la case Tous" width="560"></p>

Les personnages proposés sont ceux dont un joueur connecté est **propriétaire** (un joueur peut en posséder
plusieurs). Donne aux joueurs la permission *Propriétaire* sur leurs personnages dans Foundry.

### Aides de jeu

Une carte à jouer, une lettre, un portrait, un plan : de quoi montrer quelque chose à la table, et permettre aux
joueurs de se le montrer entre eux. Rien n'est écrit dans le tchat.

**Préparer.** L'installeur crée un journal **Aides de jeu**, visible du MJ seulement. Ajoute-y une page de type
*image* par aide de jeu : le nom de la page est son titre, et l'ordre des pages est celui de la fenêtre, pour le MJ comme pour les
joueurs. Tu peux renommer le journal. Une image au fond
transparent (une carte détourée) reste détourée à l'écran.

**Diffuser.** Ouvre la fenêtre et clique une aide de jeu pour la choisir, ou coche-en plusieurs (la case apparaît au
survol) pour les montrer d'un coup, puis :

- **Afficher** (ou double-clic) l'ouvre sur ton écran seulement ;
- choisis des joueurs connectés (ou **Tous**), puis **Diffuser** l'ouvre chez eux et chez toi. Un joueur peut
  aussi diffuser au MJ.

<p align="center"><img src="screenshots/handouts-casting.png" alt="La fenêtre des aides de jeu vue par un joueur : ses aides de jeu à gauche, les destinataires à droite" width="600"></p>

L'aide de jeu flotte à l'écran, sans cadre ; au survol apparaissent sous elle le nom et l'avatar de qui la diffuse
(le nom de son personnage pour un MJ qui en a un). Chacun la déplace, l'agrandit ou la réduit (**loupes**) et la ferme sur son
propre écran. Les boutons apparaissent au survol ; sur une image qui n'est pas diffusée, l'un d'eux rouvre la
fenêtre pour la diffuser.

**Un seul diffuseur à la fois.** Tant que quelqu'un diffuse une image, personne d'autre ne peut la diffuser, MJ
compris (il peut d'abord arrêter cette diffusion). La fenêtre indique qui la diffuse, et dans une sélection multiple
les images ainsi prises sont laissées de côté. Qui la diffuse peut ajouter des destinataires depuis la fenêtre.

Plusieurs images à l'écran, PNJ compris, se rangent **sur une ligne**, au milieu de la hauteur, dans l'ordre où elles
ont été montrées ; une image seule est au centre. Elles rétrécissent si la largeur ne suffit pas. Une image que tu as
déplacée ou dont tu as changé la taille reste où elle est.

**Mettre en avant.** Au survol, le bouton en forme de cible donne le focus à une diffusion : elle grandit et passe
devant, les autres images diffusées s'assombrissent, chez tous ceux qui la reçoivent. Le MJ peut le faire sur toutes
les diffusions, un joueur sur les siennes. Il n'y en a qu'une à la fois ; un second clic retire le focus. Le même
bouton est dans la fenêtre, sur les vignettes des diffusions en cours.

Dans la fenêtre, une aide de jeu en cours de diffusion porte une pastille, et les personnes qui la voient déjà
sont grisées. Un clic sur la pastille arrête cette diffusion-là (le MJ toutes, un joueur les siennes). Une diffusion **s'arrête d'elle-même** quand plus aucun connecté ne l'a à l'écran. On peut aussi
l'arrêter depuis l'image, ou tout arrêter avec **Arrêter toutes les diffusions** (le MJ arrête tout, un joueur
les siennes).

**Collections.** Un joueur garde toutes les aides de jeu qu'on lui a diffusées : sa fenêtre les liste, et il
peut les afficher de nouveau ou les diffuser à son tour. Il ne peut pas en ajouter lui-même.

**Distribuer** (MJ seulement). Ce second onglet gère les collections : choisis un joueur, connecté ou non, ou
**Tous**, puis clique une aide de jeu pour la lui donner sans la montrer, ou pour la lui retirer. Le joueur est
prévenu tout de suite, ou à sa prochaine connexion. Une aide de jeu retirée se ferme chez lui et il ne la
diffuse plus. Avec **Tous**, une pastille comme *1/3* indique que seuls certains joueurs l'ont.

<p align="center"><img src="screenshots/handouts-distributing.png" alt="L'onglet Distribuer : Tous et les joueurs, connectés ou non" width="460"></p>

**PNJ** (MJ seulement). Ce troisième onglet sert à montrer les personnages non joueurs que la table rencontre. Glisses-y
des acteurs depuis le répertoire des acteurs : la liste est conservée, et une croix au survol en retire un sans
toucher à sa fiche. Clique un PNJ pour le choisir, ou coche-en plusieurs, puis **Afficher** ou **Diffuser** comme
pour les aides de jeu. Le portrait et le nom viennent de la fiche de l'acteur : un PNJ s'affiche comme une **carte**, plus haute que
large, avec son nom, de la même hauteur qu'une aide de jeu. Le portrait remplit la carte : il est recadré au
besoin, en gardant le haut.

La fenêtre du MJ se rouvre sur le dernier onglet utilisé. Les onglets *Diffuser* et *PNJ* indiquent entre parenthèses
combien d'images y sont en cours de diffusion.

Un PNJ diffusé appartient à la **scène active** : il quitte l'écran quand tu en actives une autre et revient avec
elle, tant que tu n'as pas arrêté sa diffusion (**Arrêter toutes les diffusions** arrête aussi ceux des autres
scènes). Il n'entre pas dans les collections des joueurs, qui ne peuvent pas le rediffuser.

### `start-session`

Lancée au démarrage du monde. Elle dessine les cartes du tchat, branche le bouton **Répondre**, affiche les
aides de jeu diffusées, enregistre les couleurs Dice So Nice des dés et joue les sons.

## Sons (expérimental)

Deux courts sons sont installés avec les macros, dans `worlds/<ton monde>/macro-sounds/` :

- une **pièce** quand un personnage gagne un jeton, entendue par tout le monde ;
- un **chuchotement** quand un message privé arrive, entendu par son destinataire seulement.

Chaque son a une constante pour l'activer ou le couper, en tête de son bloc dans
[`start-session.js`](start-session.js) (`LUCKY_COIN_SOUND`, `PRIVATE_MESSAGE_SOUND`).

## Dice So Nice

Les macros gèrent deux choses : les couleurs de chaque taille de dé, et l'effet *Obscurité* sur un double 1.

## Langues

Les cartes et les fenêtres utilisent la langue du Foundry de chaque joueur : anglais (par défaut) ou
français. Les noms des macros (les infobulles de la barre de raccourcis) sont fixés à leur création, dans la
langue du MJ qui les installe, comme le nom du journal des aides de jeu. Pour ajouter une langue, voir [`lang/README.md`](lang/README.md).

## Crédits

Ces macros ont été écrites avec l'aide de [Claude Code](https://claude.com/claude-code), l'assistant de
programmation d'Anthropic, et testées par l'auteur dans Foundry.

## Pour les développeurs

Comment tout cela fonctionne, et les choix qui le sous-tendent : voir le **[guide du développeur](docs/DEVELOPERS.fr.md)**.

`install-macros.js` et `uninstall-macros.js` sont **générés** : ne les modifie pas à la main.

| Dossier ou fichier | Rôle |
|---|---|
| `custom-roll.js`, `private-message.js`, `spend-benny.js`, `show-image.js` (aides de jeu), `give-bennies-to-players.js`, `start-session.js`, `update-macros.js` (mise à jour) | Les sources des macros |
| `build/build.py` | Le build : la table des macros (emplacement, icône, MJ seulement), l'installeur et le désinstalleur |
| `lang/` | Les traductions, un fichier JSON par langue |
| `icons/`, `sounds/` | Les icônes (SVG) et les sons, embarqués dans l'installeur |

Après toute modification, lance :

```bash
python build/build.py
```

puis relance `install-macros.js` dans Foundry et rafraîchis la page. `python build/build.py --check`
vérifie que les fichiers générés et les icônes embarquées sont à jour. `python build/build.py --dump <dossier>`
écrit les macros compilées, utile pour les tester hors de Foundry.
