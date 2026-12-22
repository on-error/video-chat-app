# Changes & Running Instructions

## Changes Implemented
- Fixed WebRTC ICE candidate race condition (`InvalidStateError: Failed to execute 'addIceCandidate' on 'RTCPeerConnection': The remote description was null`).
- Added pending ICE candidate buffering and flushing mechanism once `setRemoteDescription` is successfully resolved on both sending and receiving peer connections.
- Ensured proper media track handling and socket event cleanup.

## How to Run the Application

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   *(Runs on `http://localhost:3002`)*

2. **Start the Frontend Application**:
   ```bash
   cd video-chat-app
   npm install
   npm run dev
   ```
   *(Opens frontend via Vite, typically at `http://localhost:5173`)*

3. Open two browser tabs/windows to `http://localhost:5173`, enter names, allow camera/microphone permissions, and test the peer-to-peer video connection.