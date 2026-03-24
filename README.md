# ArchiApp — Partie 2 (Micro-service Node.js)

Micro-service web Node.js/Express pour déposer et consulter des messages.

## Prérequis

- Node.js 18+ (ou version compatible Express 4)
- npm

## Installation et lancement

Dans `archiapp_partie_2` :

1. Installer les dépendances avec `npm install`
2. Lancer le serveur avec `node index.js`
3. Le serveur écoute sur le port `8080`

## État en mémoire

Le serveur maintient deux états globaux :

- `cpt` : compteur entier (initialisé à 0)
- `allMsgs` : tableau de messages (objets avec `msg`, `pseudo`, `date`)

⚠️ Les données sont en mémoire uniquement : redémarrer le serveur réinitialise les valeurs.

## Endpoints API

### Routes de test

- `GET /test/*`
  - Retourne `{"msg":"<texte après /test/>"}`

### Routes compteur

- `GET /cpt/query`
  - Retourne `{"cpt": <valeur>}`
- `GET /cpt/inc`
  - Incrémente de 1, retourne `{"code":0}`
- `GET /cpt/inc?v=XXX`
  - Si `XXX` est un entier positif: incrémente de `XXX`, retourne `{"code":0}`
  - Sinon: ne modifie pas le compteur, retourne `{"code":-1}`

### Routes messages

- `GET /msg/getAll`
  - Retourne le tableau de tous les messages
- `GET /msg/nber`
  - Retourne le nombre de messages (entier JSON)
- `GET /msg/get/<id>`
  - Si `id` valide: `{"code":1,"message":{...}}`
  - Sinon: `{"code":0}`
- `GET /msg/post/<message>`
  - Ajoute un message (pseudo par défaut `Anonyme`), retourne `{"index":<nouvel index>}`
- `POST /msg/post`
  - Body JSON attendu: `{ "msg": "texte", "pseudo": "nom" }`
  - Validation: `msg` requis non vide
  - Retour succès: `{"code":1,"index":<id>,"message":{...}}`
  - Retour erreur validation: HTTP 400 + `{"code":-1,...}`
- `GET /msg/del/<id>`
  - Si `id` valide: suppression + `{"code":1}`
  - Sinon: `{"code":0}`

## CORS

Le serveur active des en-têtes CORS permissifs (`Access-Control-Allow-Origin: *`) pour autoriser les appels AJAX depuis le frontend statique.
