# Chat Application

Une application de chat en temps réel utilisant Node.js, Express, et Socket.IO, avec des fonctionnalités comme la gestion des channels, les messages privés, la sélection d'avatars, et l'envoi de GIFs.

## Fonctionnalités principales

- **Gestion des utilisateurs** :
  - Chaque utilisateur peut choisir un pseudo et un avatar (parmi une liste ou en téléchargeant un avatar personnalisé).
  - Les utilisateurs connectés sont affichés dynamiquement dans une liste.

- **Channels** :
  - Création de nouveaux channels.
  - Rejoindre, quitter et basculer entre les channels.
  - Affichage de l'historique des messages des channels.

- **Messages** :
  - Envoi de messages publics dans un channel.
  - Envoi de messages privés à un utilisateur spécifique.
  - Notification "[utilisateur] est en train d'écrire".

- **GIFs** :
  - Intégration d'une grille de GIFs.
  - Envoi et affichage des GIFs dans le chat.

- **Notifications** :
  - Notifications en temps réel lorsque des utilisateurs se connectent ou se déconnectent.
  - Notifications pour les événements "typing" et "stop typing".

## Prérequis

- **Node.js** (version 14 ou plus récente)
- **npm** (inclus avec Node.js)

## Installation

1. Clonez ce dépôt :
   ```bash
   git clone <URL_DU_DEPOT>
   cd <NOM_DU_DOSSIER>
   ```

2. Installez les dépendances :
   ```bash
   npm install
   ```

## Utilisation

1. Démarrez le serveur :
   ```bash
   node server.js
   ```

2. Ouvrez votre navigateur et accédez à :
   ```
   http://localhost:3000
   ```

## Structure du projet

- **server.js** : Le cœur de l'application serveur, gérant les utilisateurs, les channels, et les événements Socket.IO.
- **chat_example/** : Contient les fichiers front-end, notamment le HTML, CSS et JavaScript pour l'interface utilisateur.

## Scripts importants

### Front-end

- **Avatar et pseudo** :
  - Sélectionnez un avatar ou téléchargez-en un personnalisé.
  - Entrez un pseudo pour commencer à utiliser le chat.

- **Channels** :
  - Cliquez sur un channel dans la liste pour le rejoindre.
  - Créez un nouveau channel en saisissant son nom dans l'entrée dédiée.

- **GIFs** :
  - Cliquez sur le bouton "Afficher les GIFs" pour accéder à la grille de GIFs.
  - Cliquez sur un GIF pour l'insérer dans votre message.

- **Messages privés** :
  - Sélectionnez un utilisateur dans la liste pour lui envoyer un message privé.
  - Les messages privés sont différenciés des messages publics par un style distinct.
  - Appuyer sur le bouton retour au chat public afin de quitter le mode message privé.

### Back-end

- **Socket.IO Events** :
  - `connection` : Gère la connexion des nouveaux utilisateurs.
  - `set nickname` : Associe un pseudo et un avatar à un utilisateur.
  - `create channel` : Permet de créer de nouveaux channels.
  - `join channel` : Gère l'entrée des utilisateurs dans des channels spécifiques.
  - `channel message` : Diffuse les messages dans un channel donné.
  - `private message` : Envoie des messages privés à des utilisateurs spécifiques.
  - `typing` et `stop typing` : Gèrent les notifications d'écriture.

## Fonctionnalités techniques

### Gestion des utilisateurs

- Chaque utilisateur est identifié par un `socket.id` unique.
- Les utilisateurs sont stockés dans un objet global `users`.

### Gestion des channels

- Les channels sont stockés dans un objet global `channels`.
- Chaque channel contient :
  - Une liste d'utilisateurs actifs.
  - Un historique des messages (limité à 100 messages).

### Notifications et événements

- Notifications lorsque :
  - Un utilisateur rejoint/quitte un channel.
  - Un utilisateur commence/arrête d'écrire.

- Les événements Socket.IO permettent une synchronisation en temps réel entre les clients.


## Dépendances

- **express** : Framework pour créer le serveur.
- **socket.io** : Gestion des connexions en temps réel entre le serveur et les clients.

## Auteur

Ce projet a été développé par Yazid El Mahi et Chayma Hargane.
