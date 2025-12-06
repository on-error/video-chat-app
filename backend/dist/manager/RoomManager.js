"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomManager = void 0;
let GLOBAL_ROOM_ID = 1;
class RoomManager {
    constructor() {
        this.rooms = new Map();
    }
    createRoom(user1, user2) {
        const roomId = this.generate().toString();
        this.rooms.set(roomId, { user1, user2 });
        user1.socket.emit('send-offer', { roomId });
        user2.socket.emit('send-offer', { roomId });
    }
    generate() {
        return GLOBAL_ROOM_ID++;
    }
    onOffer(roomId, sdp, socketId) {
        const room = this.rooms.get(roomId);
        if (!room)
            return;
        const receivingUser = room.user1.socket.id === socketId ? room.user2 : room.user1;
        receivingUser.socket.emit('offer', { sdp, roomId });
    }
    onAnswer(roomId, sdp, socketId) {
        const room = this.rooms.get(roomId);
        if (!room)
            return;
        const receivingUser = room.user1.socket.id === socketId ? room.user2 : room.user1;
        receivingUser.socket.emit('answer', { sdp, roomId });
    }
    onIceCandidates(candidate, roomId, type, socketId) {
        const room = this.rooms.get(roomId);
        if (!room)
            return;
        const receivingUser = room.user1.socket.id === socketId ? room.user2 : room.user1;
        receivingUser.socket.emit('add-ice-candidate', { candidate, type });
    }
}
exports.RoomManager = RoomManager;
