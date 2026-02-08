const socket = io();

const nicknameInput = document.getElementById('nickname');
const setNicknameButton = document.getElementById('set-nickname');
const messages = document.getElementById('messages');
const form = document.getElementById('form');
const input = document.getElementById('input');
const onlineUsers = document.getElementById('online-users');
const typingNotification = document.createElement('div'); // Notification de typing
typingNotification.id = 'typing-notification';
document.body.appendChild(typingNotification);
const publicChatButton = document.getElementById('public-chat');
const chatMode = document.getElementById('chat-mode');
const channelsList = document.getElementById('channels');
const newChannelInput = document.getElementById('new-channel');
const createChannelButton = document.getElementById('create-channel');

const avatarGrid = document.getElementById('avatar-grid'); // Grille des avatars
const customAvatarInput = document.getElementById('custom-avatar'); // Input pour avatar personnalisé
let selectedAvatar = null; // Avatar sélectionné


let nickname = '';
let privateRecipient = null; // Utilisateur sélectionné pour un message privé
let currentChannel = 'general';

// Ajouter les avatars à la grille
const avatars = [
    'avatar/f1.png', 'avatar/f2.png', 'avatar/f3.png',
    'avatar/f4.png', 'avatar/f5.png', 'avatar/f6.png',
    'avatar/h1.png', 'avatar/h2.png', 'avatar/h3.png',
    'avatar/h4.png', 'avatar/h5.png', 'avatar/h6.png',
];

// Récupère le champ d'entrée (input) et la grille de GIFs
const inputField = document.getElementById('input');
const gifGrid = document.getElementById('gif-grid');
const gifUrls = [
    'https://media.giphy.com/media/fIXtW1VlTyPba/giphy.gif?cid=790b7611b8lyrk4axkbvaz1q56r44qnfor4q37yu19vz883s&ep=v1_gifs_search&rid=giphy.gif&ct=g',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM2RyZXl4MTB4NmhvNnY4NzRvc24yNXc3cWNzZWRhNDRjcGFrYW15cSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/26FLdmIp6wJr91JAI/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExYnhvaHJ5MnJweTJiZ3A5eWhqYzQ4YTk3NmVoN2dhN2I0MGw1c3EwZSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/3ohA2ZD9EkeK2AyfdK/giphy.gif',
    'https://media.giphy.com/media/9ou2LQIZ9KIcHuup7E/giphy.gif?cid=790b761188biivcw5xum5uiv7q7kfpjcmjn77dgbu4ujk2c2&ep=v1_gifs_search&rid=giphy.gif&ct=g',
    'https://media.giphy.com/media/fPOm3oqOWNFOMlLH1I/giphy.gif?cid=790b761188biivcw5xum5uiv7q7kfpjcmjn77dgbu4ujk2c2&ep=v1_gifs_search&rid=giphy.gif&ct=g',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExem1iYXdnZnc3d3Fsdm5sZnZyaW9vZ3JwZHhwbWpqcTA4aTZmdHNjOCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/JIX9t2j0ZTN9S/giphy.gif',
    'https://media.giphy.com/media/3oEduXKKfBX6PPLiGQ/giphy.gif?cid=790b7611mqfp5gb78twchnd3sjf8gdyasr0csa5ogc9d493r&ep=v1_gifs_search&rid=giphy.gif&ct=g',
    'https://media.giphy.com/media/12PIT4DOj6Tgek/giphy.gif?cid=ecf05e478ldup4znbmkb7c7cavr6bpr7y2w8eu4h6usgffow&ep=v1_gifs_search&rid=giphy.gif&ct=g',
];

// Ajoute les GIFs à la grille dynamiquement
gifUrls.forEach((gifUrl) => {
    const gifElement = document.createElement('img');
    gifElement.src = gifUrl;
    gifElement.alt = 'GIF';
    gifElement.classList.add('gif-item');

    gifElement.addEventListener('click', () => {
        const gifImgTag = `<img src="${gifUrl}" alt="GIF" class="chat-gif">`;
        input.value += gifImgTag; // Ajoute la balise directement dans le champ
        input.focus(); // Replace le curseur dans le champ
    });

    gifGrid.appendChild(gifElement);
});


// Réception et affichage des GIFs
socket.on('send gif', ({ from, url }) => {
    const item = document.createElement('li');
    item.innerHTML = `<strong>${from}:</strong> <img src="${url}" alt="GIF" class="sent-gif">`;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
});

const gifSection = document.querySelector('.gif-section');
const toggleGifButton = document.getElementById('toggle-gif-section');

toggleGifButton.addEventListener('click', () => {
    if (gifSection.style.display === 'none' || !gifSection.style.display) {
        gifSection.style.display = 'block';
        toggleGifButton.textContent = 'Masquer les GIFs';
    } else {
        gifSection.style.display = 'none';
        toggleGifButton.textContent = 'Afficher les GIFs';
    }
});



avatars.forEach((avatar) => {
    const img = document.createElement('img');
    img.src = avatar;
    img.alt = 'Avatar';
    img.classList.add('avatar-option');

    // Gestion de la sélection d'un avatar
    img.addEventListener('click', () => {
        document.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('selected'));
        img.classList.add('selected');
        selectedAvatar = avatar; // Sauvegarder l'avatar sélectionné
    });

    avatarGrid.appendChild(img);
});

// Gestion de l'upload d'avatar personnalisé
customAvatarInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'image/png') {
        const reader = new FileReader();
        reader.onload = () => {
            const img = document.createElement('img');
            img.src = reader.result;
            img.alt = 'Avatar personnalisé';
            img.classList.add('avatar-option', 'selected');
            document.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('selected'));
            avatarGrid.appendChild(img);
            selectedAvatar = reader.result; // Utiliser la source de l'image comme avatar
        };
        reader.readAsDataURL(file);
    } else {
        alert('Veuillez sélectionner un fichier PNG valide.');
    }
});

// Gérer la définition du pseudo et de l'avatar
setNicknameButton.addEventListener('click', () => {
    nickname = nicknameInput.value.trim();

    // Vérifie si le pseudo et l'avatar sont présents
    if (!nickname || !selectedAvatar) {
        alert('Veuillez entrer un pseudo et sélectionner un avatar.');
        return;
    }

    // Émettre l'événement pour enregistrer le pseudo et l'avatar
    socket.emit('set nickname', { nickname, avatar: selectedAvatar });

    // Mise à jour de l'interface pour afficher le profil de l'utilisateur
    document.querySelector('.user-section').innerHTML = `
        <div class="profile">
            <img src="${selectedAvatar}" alt="Avatar" class="avatar-icon large">
            <p>${nickname}</p>
        </div>
    `;
});

// Gérer les erreurs depuis le serveur
socket.on('error', (message) => {
    alert(`Erreur : ${message}`);
});


// Gérer la saisie utilisateur
input.addEventListener('input', () => {
    if (input.value.trim() !== '') {
        socket.emit('typing', { channel: currentChannel });
    } else {
        socket.emit('stop typing', { channel: currentChannel });
    }
});



// Créer un nouveau channel
createChannelButton.addEventListener('click', () => {
    const channelName = newChannelInput.value.trim();
    if (channelName) {
        socket.emit('create channel', channelName);
        newChannelInput.value = '';
    }
});

// Rejoindre un channel
channelsList.addEventListener('click', (e) => {
    if (e.target.tagName === 'LI') {
        const channelName = e.target.textContent;
        currentChannel = channelName;
        socket.emit('join channel', channelName);
        messages.innerHTML = ''; // Réinitialiser les messages pour le nouveau channel
        chatMode.textContent = `Mode actuel : Channel (${channelName})`;

    }
});

// Gérer le retour au chat public
publicChatButton.addEventListener('click', () => {
    privateRecipient = null;
    document.querySelectorAll('#online-users > li').forEach((li) => li.classList.remove('selected'));
    chatMode.textContent = 'Mode actuel : Public';
    alert('Vous êtes revenu au chat public.');
});

// Gérer l'envoi des messages
form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (input.value.trim()) {
        const msg = input.value.trim();

        if (privateRecipient) {
            const recipientName = document.querySelector(`#online-users li[data-id="${privateRecipient}"]`).textContent;
            socket.emit('private message', { to: privateRecipient, message: msg });

            const item = document.createElement('li');
            item.textContent = `Message privé à ${recipientName}: ${msg}`;
            item.classList.add('private'); // Classe pour différencier les messages privés
            messages.appendChild(item);
        } else {
            console.log(`Envoi du message : channel=${currentChannel}, message=${input.value.trim()}`);
            socket.emit('channel message', { channel: currentChannel, message: msg });

            // Ici, on ne l'ajoute pas directement. On attend la réponse du serveur.
        }

        // Réinitialiser le champ de saisie
        input.value = '';

        // Supprimer la notification de typing
        const typingNotification = document.getElementById(`typing-${nickname}`);
        if (typingNotification) {
            typingNotification.remove();
        }

        // Notifier le serveur que l'utilisateur a arrêté d'écrire
        socket.emit('stop typing', { channel: currentChannel });
    }
});




socket.on('channel list', (channelList) => {
    channelsList.innerHTML = ''; // Réinitialiser la liste
    channelList.forEach((channel) => {
        const item = document.createElement('li');
        item.textContent = channel;
        item.dataset.channel = channel; // Associer le nom du channel pour référence

        // Gérer le clic pour rejoindre le channel
        item.addEventListener('click', () => {
            currentChannel = channel;
            socket.emit('join channel', channel); // Rejoindre le channel
            messages.innerHTML = ''; // Réinitialiser les messages pour le nouveau channel
            chatMode.textContent = `Mode actuel : Channel (${channel})`;
        });

        channelsList.appendChild(item);
    });
});


// Recevoir l'historique des messages
socket.on('channel history', (history) => {
    history.forEach(({ from, avatar, message }) => {
        const avatarImg = avatar ? `<img src="${avatar}" alt="Avatar" class="avatar-icon">` : '';
        const item = document.createElement('li');
        item.innerHTML = `${avatarImg} ${from}: ${message}`;
        messages.appendChild(item);
    });
    window.scrollTo(0, document.body.scrollHeight);
});





// Recevoir les messages d'un channel
socket.on('channel message', ({ from, avatar, message }) => {
    console.log(`Message reçu côté client : de=${from}, message=${message}`);
    const item = document.createElement('li');

    // Si le message contient une balise <img>, l'afficher comme un GIF
    if (message.includes('<img')) {
        if (from === 'Moi') {
            item.innerHTML = `<strong>Moi:</strong> ${message}`;
        } else {
            const avatarImg = avatar ? `<img src="${avatar}" alt="Avatar" class="avatar-icon"> ` : '';
            item.innerHTML = `${avatarImg}<strong>${from}:</strong> ${message}`;
        }
    } else {
        // Gestion des messages texte classiques
        if (from === 'Moi') {
            item.textContent = `Moi: ${message}`;
        } else {
            const avatarImg = avatar ? `<img src="${avatar}" alt="Avatar" class="avatar-icon"> ` : '';
            item.innerHTML = `${avatarImg}<strong>${from}:</strong> ${message}`;
        }
    }

    messages.appendChild(item);
    window.scrollTo(0, document.body.scrollHeight);
});






// Recevoir les messages publics des autres utilisateurs
socket.on('chat message', ({ from, message, avatar }) => {
    const item = document.createElement('li');
    const avatarImg = avatar ? `<img src="${avatar}" alt="Avatar" class="avatar-icon">` : '';
    item.innerHTML = `${avatarImg} <strong>${from}:</strong> ${message}`;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
});



// Recevoir les messages privés
socket.on('private message', ({ from, avatar, message }) => {
    const item = document.createElement('li');

    // Si le message contient une balise <img>, afficher le GIF
    if (message.includes('<img')) {
        item.innerHTML = `<img src="${avatar}" alt="Avatar" class="avatar-icon"> <strong>${from}:</strong> ${message}`;
    } else {
        // Message texte classique
        item.innerHTML = `<img src="${avatar}" alt="Avatar" class="avatar-icon"> <strong>${from}:</strong> ${message}`;
    }

    item.classList.add('private');
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight; // Scroller automatiquement vers le bas
});



// Mettre à jour la liste des utilisateurs connectés
socket.on('user list', (userList) => {
    onlineUsers.innerHTML = '';
    userList.forEach(({ id, nickname, avatar }) => {
        const item = document.createElement('li');
        item.innerHTML = `<img src="${avatar}" alt="Avatar" class="avatar-icon"> ${nickname}`;
        item.dataset.id = id;

        item.addEventListener('click', () => {
            document.querySelectorAll('#online-users > li').forEach((li) => li.classList.remove('selected'));
            item.classList.add('selected');
            privateRecipient = id;
            chatMode.textContent = `Mode actuel : Privé (Discussion avec ${nickname})`;
        });

        onlineUsers.appendChild(item);
    });
});

// Afficher la notification "{user} est en train d'écrire"
socket.on('display typing', (nickname) => {
    if (nickname) {
        let existingNotification = document.getElementById(`typing-${nickname}`);
        if (!existingNotification) {
            const typingItem = document.createElement('li');
            typingItem.id = `typing-${nickname}`;
            typingItem.textContent = `${nickname} est en train d'écrire...`;
            typingItem.classList.add('typing-notification');
            messages.appendChild(typingItem);
        }
    }
});



// Masquer la notification
socket.on('hide typing', (nickname) => {
    if (!nickname) {
        console.error('Invalid nickname for hide typing');
        return; // Arrête si le pseudo est manquant
    }

    console.log(`Hide typing for ${nickname}`);
    const existingNotification = document.getElementById(`typing-${nickname}`);
    if (existingNotification) {
        existingNotification.remove();
    }
});





// Diffuser un message lorsqu'un utilisateur se connecte
socket.on('user connected', ({ nickname, avatar }) => {
    const item = document.createElement('li');
    item.textContent = `${nickname} s'est connecté.`;
    item.style.fontStyle = 'italic';
    item.style.color = 'green';
    messages.appendChild(item);
});


// Diffuser un message lorsqu'un utilisateur se déconnecte
socket.on('user disconnected', ({ nickname, avatar }) => {
    const item = document.createElement('li');
    item.textContent = `${nickname} s'est déconnecté.`;
    item.style.fontStyle = 'italic';
    item.style.color = 'red';
    messages.appendChild(item);
});