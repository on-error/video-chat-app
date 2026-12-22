# Running the Video Chat App

## Prerequisites
- Node.js (v16+ recommended)

## Backend Setup
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Start the server: `npm run dev`
(This will start the backend server on port 3002)

## Frontend Setup
1. Navigate to the `video-chat-app` directory: `cd video-chat-app`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
(This will start the Vite frontend)

## Usage
1. Open the frontend URL (usually `http://localhost:5173`) in two different browser tabs/windows.
2. In both tabs, allow camera and microphone permissions.
3. Enter a name and click "Join" in both tabs.
4. The backend will automatically pair the two users in a room, establish the WebRTC peer connection, and the video chat will start.

## Fixes Applied
- Fixed `http.createServer` initialization in `backend/src/index.ts`.
- Removed redundant `user2.socket.emit('send-offer')` in `backend/src/manager/RoomManager.ts` to prevent offer collisions.
- Refactored WebRTC Peer Connection logic in `video-chat-app/src/pages/Home/Room.tsx`:
  - Added symmetric track additions for both sender and receiver.
  - Implemented `ontrack` listeners to stream remote audio and video properly.
  - Ensured correct state handling for ICE candidates and remote streams.