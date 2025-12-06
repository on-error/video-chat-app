"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserManager = void 0;
const RoomManager_1 = require("./RoomManager");
class UserManager {
    constructor() {
        this.users = [];
        this.queue = [];
        this.roomManager = new RoomManager_1.RoomManager();
    }
    addUser(name, socket) {
        console.log('add user');
        this.users.push({ name, socket });
        this.queue.push(socket.id);
        socket.emit('lobby');
        console.log('users', this.queue);
        this.clearQueue();
        this.initHandlers(socket);
    }
    clearQueue() {
        if (this.queue.length < 2) {
            return;
        }
        // this.queue.pop();
        const id1 = this.queue.pop();
        // this.queue.pop();
        const id2 = this.queue.pop();
        const user1 = this.users.find((user) => id1 === user.socket.id);
        const user2 = this.users.find((user) => id2 === user.socket.id);
        if (!user1 || !user2)
            return;
        const room = this.roomManager.createRoom(user1, user2);
        this.clearQueue();
        console.log('create room has started');
    }
    initHandlers(socket) {
        socket.on('offer', ({ sdp, roomId }) => {
            this.roomManager.onOffer(roomId, sdp, socket.id);
        });
        socket.on('answer', ({ sdp, roomId }) => {
            this.roomManager.onAnswer(sdp, roomId, socket.id);
        });
        socket.on('add-ice-candidates', ({ candidate, roomId, type }) => {
            this.roomManager.onIceCandidates(candidate, roomId, type, socket.id);
        });
    }
    removeUser(socketId) {
        this.users = this.users.filter((user) => user.socket.id === socketId);
        this.queue = this.queue.filter((user) => user === socketId);
    }
}
exports.UserManager = UserManager;
