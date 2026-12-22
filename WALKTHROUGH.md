# Changes Implemented

1. **Fixed AbortError on Video Play (`video-chat-app/src/pages/Home/Room.tsx`)**:
   When receiving tracks in the `ontrack` event, the application was re-assigning `remoteVideoRef.current.srcObject` for every single track (audio and video separately). This meant that the second track would overwrite the `srcObject` mid-load, cancelling the previous `play()` promise and raising an `AbortError`. This was fixed by only assigning `srcObject` once and then calling `addTrack` on the existing `MediaStream` object.

2. **Fixed `UserManager.ts` Parameter Order (`backend/src/manager/UserManager.ts`)**:
   The parameter order for `this.roomManager.onAnswer` was incorrectly passed as `(sdp, roomId, socket.id)`, which did not match the method signature `onAnswer(roomId, sdp, socketId)`. This caused the WebRTC answer to be lost, preventing the final step of the WebRTC handshake. This has been corrected to pass the arguments in the right order.

3. **Fixed React State Update Bug (`video-chat-app/src/pages/Home/Room.tsx`)**:
   The `socket.on('answer')` listener was calling `setSendingPc(async (pc) => ...)` with an asynchronous callback. React state updater functions must be synchronous; returning a Promise replaces the state with a Promise, breaking subsequent references to the `RTCPeerConnection` for ICE candidates. This was fixed by utilizing standard `.then()` promise chaining inside the synchronous state updater.

## How to Run the Application

1. **Start the Backend**:
   - Navigate to the backend folder: `cd backend`
   - Install dependencies: `npm install`
   - Run the server: `npm run dev` (or `npm start` depending on scripts). Ensure it binds to `http://localhost:3002`.

2. **Start the Frontend**:
   - Open a new terminal and navigate to the frontend folder: `cd video-chat-app`
   - Install dependencies: `npm install`
   - Run the development server: `npm run dev`
   - Open the provided local URL (typically `http://localhost:5173`) in **two separate browser windows** (or one normal and one incognito window) to join and test the peer-to-peer video connection.