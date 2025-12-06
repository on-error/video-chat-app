import { User } from './UserManager';

export interface Room {
  user1: User;
  user2: User;
}

let GLOBAL_ROOM_ID = 1;

export class RoomManager {
  private rooms: Map<string, Room>;

  constructor() {
    this.rooms = new Map<string, Room>();
  }

  createRoom(user1: User, user2: User) {
    const roomId = this.generate().toString();

    this.rooms.set(roomId, { user1, user2 });

    user1.socket.emit('send-offer', { roomId });
    user2.socket.emit('send-offer', { roomId });
  }

  generate() {
    return GLOBAL_ROOM_ID++;
  }

  //when someone wants to call you
  onOffer(roomId: string, sdp: string, socketId: string) {
    const room = this.rooms.get(roomId);

    if (!room) return;

    const receivingUser =
      room.user1.socket.id === socketId ? room.user2 : room.user1;

    receivingUser.socket.emit('offer', { sdp, roomId });
  }

  //when another user answers to our offer
  onAnswer(roomId: string, sdp: string, socketId: string) {
    const room = this.rooms.get(roomId);

    if (!room) return;
    const receivingUser =
      room.user1.socket.id === socketId ? room.user2 : room.user1;

    receivingUser.socket.emit('answer', { sdp, roomId });
  }

  // when we get ice candidate from another user
  onIceCandidates(
    candidate: any,
    roomId: string,
    type: 'sender' | 'receiver',
    socketId: string
  ) {
    const room = this.rooms.get(roomId);

    if (!room) return;
    const receivingUser =
      room.user1.socket.id === socketId ? room.user2 : room.user1;

    receivingUser.socket.emit('add-ice-candidate', { candidate, type });
  }
}
