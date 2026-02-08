const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server);
const channels = { 
    general: { 
        name: 'general', 
        users: [], 
        messages: [] // Historique des messages 
    } 
};

// Liste des utilisateurs en ligne
const users = {};

app.use(express.static('chat_example')); // Servir les fichiers statiques

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/chat_example/index.html');
});

io.on('connection', (socket) => {
    console.log('Un utilisateur s\'est connecté');

    // Quand un utilisateur définit son pseudo et son avatar
    socket.on('set nickname', ({ nickname, avatar }) => {
        if (!nickname || !avatar) {
            socket.emit('error', 'Pseudo et avatar sont requis.');
            return;
        }
    
        // Associer pseudo et avatar à l'utilisateur
        users[socket.id] = { nickname, avatar };
        socket.nickname = nickname;
        socket.avatar = avatar;
        socket.join('general'); // Joindre le channel par défaut
        channels.general.users.push({ nickname, avatar });
    
        // Envoyer la liste mise à jour des utilisateurs
        io.emit('user list', Object.entries(users).map(([id, { nickname, avatar }]) => ({ id, nickname, avatar })));
    
        // Envoyer la liste des channels
        io.emit('channel list', Object.keys(channels));
    
        console.log(`${nickname} a rejoint le chat.`);
        socket.broadcast.emit('user connected', { nickname, avatar });
    });
    

    // Créer un channel
    socket.on('create channel', (channelName) => {
        if (!channelName || channels[channelName]) {
            socket.emit('error', 'Le channel existe déjà ou le nom est invalide.');
            return;
        }
        channels[channelName] = { name: channelName, users: [] };
        io.emit('channel list', Object.keys(channels));
        console.log(`Channel créé : ${channelName}`);
    });
    

    // Rejoindre un channel
    socket.on('join channel', (channelName) => {
        // Vérifier si le channel existe
        if (!channels[channelName]) {
            socket.emit('error', `Le channel "${channelName}" n'existe pas.`);
            return;
        }
    
        // Vérifier si l'utilisateur est défini
        const user = users[socket.id];
        if (!user) {
            socket.emit('error', 'Utilisateur introuvable. Veuillez vous reconnecter.');
            return;
        }
    
        const { nickname } = user;
    
        // Vérifier si l'utilisateur est déjà dans le channel
        if (channels[channelName].users.some(u => u.nickname === nickname)) {
            socket.emit('error', `Vous êtes déjà dans le channel "${channelName}".`);
            return;
        }
    
        // Retirer l'utilisateur des autres channels
        Object.keys(channels).forEach((ch) => {
            const index = channels[ch].users.findIndex(u => u.nickname === nickname);
            if (index !== -1) {
                channels[ch].users.splice(index, 1);
                io.to(ch).emit('channel message', { from: 'Système', message: `${nickname} a quitté le channel ${ch}` });
            }
        });
    
        // Quitter toutes les rooms sauf celle par défaut
        Array.from(socket.rooms)
            .filter((room) => room !== socket.id)
            .forEach((room) => socket.leave(room));
    
        // Ajouter l'utilisateur au nouveau channel
        socket.join(channelName);
        channels[channelName].users.push(user);
    
        // Envoyer l'historique des messages
        socket.emit('channel history', channels[channelName].messages);
    
        // Notifier les autres utilisateurs
        io.to(channelName).emit('channel message', { from: 'Système', message: `${nickname} a rejoint le channel "${channelName}".` });
    
        console.log(`${nickname} a rejoint le channel "${channelName}".`);
    });
    

    
    

    socket.on('channel message', ({ channel, message }) => {
        // Vérifier que le channel existe
        if (!channels[channel]) {
            socket.emit('error', `Le channel "${channel}" n'existe pas.`);
            return;
        }
    
        // Récupérer l'utilisateur lié au socket.id
        const user = users[socket.id];
        if (!user) {
            socket.emit('error', 'Utilisateur introuvable.');
            return;
        }
    
        const { nickname, avatar } = user;
    
        // Initialiser l'historique des messages si nécessaire
        if (!channels[channel].messages) {
            channels[channel].messages = [];
        }
    
        // Construire le message
        const msg = { from: nickname, avatar, message };
    
        // Ajouter le message à l'historique du channel
        channels[channel].messages.push(msg);
    
        // Limiter l'historique à 100 messages maximum
        if (channels[channel].messages.length > 100) {
            channels[channel].messages.shift(); // Supprime le plus ancien message
        }
    
        // Envoyer le message à tous les membres du channel sauf l'émetteur
        socket.broadcast.to(channel).emit('channel message', msg);
    
        // Envoyer le message à l'émetteur
        socket.emit('channel message', { ...msg, from: 'Moi' });
    });
    
    

    
    socket.on('disconnect', () => {
        const user = users[socket.id]; // Récupérer l'utilisateur complet (objet)
        if (user && user.nickname) {
            const { nickname } = user;
    
            // Supprimer l'utilisateur de tous les channels
            Object.keys(channels).forEach((ch) => {
                const index = channels[ch].users.findIndex(u => u.nickname === nickname);
                if (index !== -1) {
                    channels[ch].users.splice(index, 1);
                    io.to(ch).emit('channel message', { from: 'Système', message: `${nickname} a quitté le channel ${ch}` });
                }
            });
    
            // Supprimer l'utilisateur de la liste globale
            delete users[socket.id];
    
            // Mettre à jour la liste des utilisateurs connectés
            io.emit('user list', Object.entries(users).map(([id, { nickname, avatar }]) => ({ id, nickname, avatar })));
    
            console.log(`${nickname} s'est déconnecté.`);
        } else {
            console.log(`Utilisateur introuvable ou déjà supprimé pour le socket ID : ${socket.id}`);
        }
    });
    
    
    
    

    // Gestion des messages privés
    socket.on('private message', ({ to, message }) => {
        const fromUser = users[socket.id];
        const targetSocket = Object.keys(users).find(key => key === to);
        if (targetSocket) {
            const toUser = users[targetSocket];
            io.to(targetSocket).emit('private message', { from: fromUser.nickname, avatar: fromUser.avatar, to: toUser.nickname, message });
        }
    }); 
    

// Quand un utilisateur commence à écrire
socket.on('typing', (data) => {
    if (!data || !data.channel) {
        console.log('Invalid typing event data:', data);
        return; // Ignorer l'événement si les données sont invalides
    }

    const { channel } = data;
    const user = users[socket.id]; // Récupérer l'utilisateur complet
    if (user) {
        const { nickname } = user;
        console.log(`${user.nickname} is typing in channel ${channel}`);
        socket.to(channel).emit('display typing', user.nickname);
    } else {
        console.log('User or channel invalid for typing event.');
    }
});


socket.on('stop typing', ({ channel }) => {
    const user = users[socket.id]; // Récupérer l'utilisateur complet
    if (user) {
        console.log(`Stop typing from ${user.nickname} in channel ${channel}`);
        socket.to(channel).emit('hide typing', user.nickname);
    } else {
        console.log('User or channel invalid for stop typing event.');
    }
});


    
    // Gestion des messages de chat
    socket.on('chat message', (msg) => {
        console.log(`Message reçu : ${msg}`);
        socket.broadcast.emit('chat message', msg);
    });
});

server.listen(3000, () => {
    console.log('Serveur en écoute sur http://localhost:3000');
});
