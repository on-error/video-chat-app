import React, { useEffect, useRef, useState } from 'react';
import { Socket, io } from 'socket.io-client';

type RoomProps = {
  name: string;
  localAudioTrack: MediaStreamTrack | null;
  localVideoTrack: MediaStreamTrack | null;
};

const URL = 'http://localhost:3002';

const Room = ({ name, localAudioTrack, localVideoTrack }: RoomProps) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [lobby, setLobby] = useState(true);
  const [sendingPc, setSendingPc] = useState<RTCPeerConnection | null>();
  const [receivingPc, setReceivingPc] = useState<RTCPeerConnection | null>();
  const [remoteMediaStream, setRemoteMediaStream] =
    useState<MediaStream | null>();
  const [remoteAudioTrack, setRemoteAudioTrack] =
    useState<MediaStreamTrack | null>();
  const [remoteVideoTrack, setRemoteVideoTrack] =
    useState<MediaStreamTrack | null>();
  const [socket, setSocket] = useState<Socket | null>();
  console.log(socket?.id);
  console.log('remote audioTrack', remoteAudioTrack);
  console.log('remote VideoTrack', remoteVideoTrack);
  useEffect(() => {
    console.log('lesss goooo');
    const socket = io(URL);
    socket.on('send-offer', async ({ roomId }) => {
      console.log('sending offer');
      setLobby(false);
      const pc = new RTCPeerConnection();
      setSendingPc(pc);

      if (localVideoTrack) {
        pc.addTrack(localVideoTrack);
      }
      if (localAudioTrack) {
        pc.addTrack(localAudioTrack);
      }

      pc.ontrack = (e) => {
        if (remoteVideoRef.current) {
          let stream = remoteVideoRef.current.srcObject as MediaStream;
          if (!stream) {
            stream = new MediaStream();
            remoteVideoRef.current.srcObject = stream;
          }
          stream.addTrack(e.track);
          remoteVideoRef.current.play().catch(console.error);
        }
      };

      pc.onicecandidate = async (e) => {
        if (e.candidate) {
          socket.emit('add-ice-candidates', {
            candidate: e.candidate,
            type: 'sender',
            roomId,
          });
        }
      };

      const sdp = await pc.createOffer();
      await pc.setLocalDescription(sdp);
      socket.emit('offer', { sdp, roomId });
    });

    socket.on('offer', async ({ roomId, sdp: remoteSdp }) => {
      console.log('offer');
      setLobby(false);
      const pc = new RTCPeerConnection();
      setReceivingPc(pc);
      
      if (localVideoTrack) pc.addTrack(localVideoTrack);
      if (localAudioTrack) pc.addTrack(localAudioTrack);

      pc.ontrack = (e) => {
        if (remoteVideoRef.current) {
          let stream = remoteVideoRef.current.srcObject as MediaStream;
          if (!stream) {
            stream = new MediaStream();
            remoteVideoRef.current.srcObject = stream;
          }
          stream.addTrack(e.track);
          remoteVideoRef.current.play().catch(console.error);
        }
      };

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit('add-ice-candidates', {
            candidate: e.candidate,
            type: 'receiver',
            roomId,
          });
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription(remoteSdp));
      //@ts-ignore
      if (pc.pendingCandidates) {
        //@ts-ignore
        for (const candidate of pc.pendingCandidates) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(console.error);
        }
        //@ts-ignore
        pc.pendingCandidates = [];
      }
      const sdp = await pc.createAnswer();
      await pc.setLocalDescription(sdp);

      socket.emit('answer', { roomId, sdp });
    });

    socket.on('answer', ({ sdp: remoteSdp }) => {
      setLobby(false);
      setSendingPc((pc) => {
        if (!pc) return pc;
        pc.setRemoteDescription(new RTCSessionDescription(remoteSdp)).then(() => {
          //@ts-ignore
          if (pc.pendingCandidates) {
            //@ts-ignore
            for (const candidate of pc.pendingCandidates) {
              pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(console.error);
            }
            //@ts-ignore
            pc.pendingCandidates = [];
          }
        }).catch(console.error);
        return pc;
      });
    });

    socket.on('lobby', () => {
      setLobby(true);
    });

    socket.on('add-ice-candidate', ({ candidate, type }) => {
      if (type === 'sender') {
        setReceivingPc((pc) => {
          if (!pc || !pc.remoteDescription || !pc.remoteDescription.type) {
            // Buffer candidate if remote description is not set yet
            if (pc) {
              //@ts-ignore
              pc.pendingCandidates = pc.pendingCandidates || [];
              //@ts-ignore
              pc.pendingCandidates.push(candidate);
            }
          } else {
            pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(console.error);
          }
          return pc;
        });
      } else {
        setSendingPc((pc) => {
          if (!pc || !pc.remoteDescription || !pc.remoteDescription.type) {
            if (pc) {
              //@ts-ignore
              pc.pendingCandidates = pc.pendingCandidates || [];
              //@ts-ignore
              pc.pendingCandidates.push(candidate);
            }
          } else {
            pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(console.error);
          }
          return pc;
        });
      }
    });

    setSocket(socket);

    return () => {
      socket.disconnect();
    };
  }, [name]);

  useEffect(() => {
    if (localVideoRef.current) {
      if (localVideoTrack) {
        localVideoRef.current.srcObject = new MediaStream([localVideoTrack]);
        localVideoRef.current.play().catch(console.error);
      }
    }
  }, [localVideoTrack]);

  return (
    <div>
      Hi {name}
      <video autoPlay ref={localVideoRef} height={400} width={400} />
      {lobby ? 'Waiting for someone to connect' : null}
      <video
        autoPlay
        ref={remoteVideoRef}
        height={400}
        width={400}
        style={{ backgroundColor: 'red' }}
      />
    </div>
  );
};

export default Room;
