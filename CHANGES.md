# Changes & How to Run

## Changes Added
1. **WebRTC Signaling & ICE Candidates**:
   - Fixed mismatched socket event names between client (`add-ice-candidates`) and server handlers (`add-ice-candidates` vs `add-ice-candidate`).
   - Wrapped remote SDP descriptions in `RTCSessionDescription` instances across offer, answer, and ICE candidate exchange.
   - Removed automatic `onnegotiationneeded` re-offers which caused race conditions and redundant SDP collisions; replaced with an immediate create-offer in `send-offer`.
2. **User Management & Cleanup**:
   - Fixed `removeUser` filtering logic in `UserManager` (`!==` instead of `===` for users and queue removal).
   - Added socket disconnect cleanup in `Room.tsx`.

## How to Run
1. **Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd video-chat-app
   npm install
   npm run dev
   ```
3. Open two browser windows at `http://localhost:5173`, enter names, allow camera/microphone permissions, and they will connect.