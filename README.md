# Userscripts WorldAces

Installation et mise à jour automatique par URL (Tampermonkey sur PC, Violentmonkey sur Firefox
Android) : cliquer sur « Installer », le gestionnaire ouvre son écran d'installation. Ensuite il
vérifie lui-même les mises à jour (ou « Rechercher les mises à jour » dans son menu).

Ces fichiers sont **générés** depuis le repo privé (dossier `userscript/`) à chaque push sur
`main` : ne pas les modifier ici, toute modification serait écrasée. Ne pas installer
`worldaces-lineup-apply` en plus de `worldaces-lineup-auto` (il y est déjà inclus).

Aucun de ces scripts ne fait de requête vers le jeu ni ne lit de jeton ou d'en-tête
d'authentification.

| Script | Version | Installer | Rôle |
|---|---|---|---|
| WorldAces – meter des Epic Battles | 1.0.0.202612201635 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-battle-meter.user.js) | Meter façon WoW sur les Epic Battles d'event (/battle/…) : dégâts, soins, dégâts subis, contrôle, déclenchements de traits et KO, par joueur, par trait ou par équipe, sur la battle ou en cumul. Calcul sur la réponse que la page a déjà chargée : aucune requête vers le site, aucun en-tête lu. |
| WorldAces – capture locale des matchs | 0.5.1.202612021721 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-capture.user.js) | Copie vers le serveur local (127.0.0.1) les réponses que la page charge déjà. Tournée : ouvre lentement, un par un, les play-by-play pas encore capturés (comme un clic ; le script ne fait lui-même aucune requête au site). Aucun en-tête lu. |
| WorldAces – copier le draft | 1.1.0.202611181441 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-draft-copy.user.js) | Copie dans le presse-papier le choix de draft que la page a déjà chargé. Aucune requête vers le site, aucun en-tête lu. |
| WorldAces – choix du draft | 1.2.0.202612191532 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-draft-pick.user.js) | Pendant le draft d'un event, affiche le joueur à prendre (score du moteur + chimie attendue, nos params ; surcouche Epic Ball détectée par les traits). Calcul dans la page : aucune requête vers le site, aucun en-tête lu. |
| WorldAces – appliquer une lineup | 1.11.0.202612171611 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-apply.user.js) | Charge un plan de lineup complet (généré par src/lineup-plan) dans l'écran de formation : la page affiche le plan comme s'il était enregistré, tu vérifies, puis tu enregistres toi-même. Aucune requête vers le site, aucun en-tête lu. |
| WorldAces – lineup tout-en-un | 1.0.0.202612192246 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-auto.user.js) | Sur l'écran de formation : calcule la lineup idéale (moteur public + nos params) et le plan complet à partir de l'effectif déjà chargé par la page, puis le charge dans l'écran ; tu vérifies et tu enregistres toi-même. Aucune requête vers le site, aucun en-tête lu. |
| WorldAces – diagnostic lineup | 0.9.0.202611130745 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-lineup-diag.user.js) | Sur les pages de lineup, copie un diagnostic : forme des données reçues et envoyées par la page, structure de l'écran. Aucune requête vers le site, aucun en-tête lu. |
| WorldAces – exporter un match | 1.1.0.202612201635 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-match-copy.user.js) | Enregistre dans un fichier .json (ou copie) le détail du match que la page a déjà chargé (effectifs, stats, traits, signes, tactiques jouées, échanges), ou les données d'une Epic Battle d'event (/battle/…). Aucune requête vers le site, aucun en-tête lu. |
| WorldAces – diagnostic recrutement | 0.6.0.202612171725 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-recruit-diag.user.js) | Sur la page de recrutement, copie un diagnostic : forme des données reçues et envoyées par la page (recrues, wishlist), états de l'écran, éléments de la page. Lecture seule : aucune requête vers le site, aucun clic, aucun en-tête lu. |
| WorldAces – wishlist de recrutement | 1.3.0.202612192246 | [Installer](https://raw.githubusercontent.com/Peariforme/worldaces-userscripts/main/worldaces-recruit-wishlist.user.js) | Sur la page de recrutement : calcule la wishlist conseillée (3 rôles, 3 traits, 3 signes ; moteur public + nos params) à partir de l'effectif déjà chargé par la page, et remplit le formulaire au clic ; tu vérifies et tu cliques toi-même sur Save. Aucune requête vers le site, aucun en-tête lu. |
