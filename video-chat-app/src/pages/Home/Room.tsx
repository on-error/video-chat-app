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

      pc.onicecandidate = async (e) => {
        if (e.candidate) {
          socket.emit('add-ice-candidate', {
            candidate: e.candidate,
            type: 'sender',
            roomId,
          });
        }
      };

      pc.onnegotiationneeded = async () => {
        const sdp = await pc.createOffer();
        pc.setLocalDescription(sdp);
        socket.emit('offer', { sdp, roomId });
      };
    });

    socket.on('offer', async ({ roomId, sdp: remoteSdp }) => {
      console.log('offer');
      setLobby(false);
      const pc = new RTCPeerConnection();
      // pc.setRemoteDescription(remoteSdp);

      const stream = new MediaStream();
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }

      setRemoteMediaStream(stream);
      setReceivingPc(pc);
      window.pcr = pc;

      pc.ontrack = (e) => {
        const { type, track } = e;
        console.log('onTrack', track, type);
        // if (remoteVideoRef.current) {
        if (track.kind === 'audio') {
          console.log('track', track);
          setRemoteAudioTrack(track);
          //@ts-expect-error fghgfh
          remoteVideoRef.current.srcObject?.addTrack(track);
        } else {
          setRemoteVideoTrack(track);
          //@ts-expect-error fghgfh
          remoteVideoRef.current.srcObject?.addTrack(track);
        }
        remoteVideoRef?.current?.play();
        // }ß
      };

      pc.onicecandidate = (e) => {
        if (!e.candidate) return;
        console.log('add-ice-candidate', e.candidate);
        socket.emit('add-ice-candidate', {
          candidate: e.candidate,
          type: 'receiver',
          roomId,
        });
      };

      await pc.setRemoteDescription(remoteSdp);
      const sdp = await pc.createAnswer();
      await pc.setLocalDescription(sdp);

      socket.emit('answer', { roomId, sdp: sdp });

      // setTimeout(() => {
      //   const track1 = pc.getTransceivers()[0].receiver.track;
      //   const track2 = pc.getTransceivers()[1].receiver.track;
      //   console.log(track1);
      //   if (track1.kind === 'video') {
      //     setRemoteAudioTrack(track2);
      //     setRemoteVideoTrack(track1);
      //   } else {
      //     setRemoteAudioTrack(track1);
      //     setRemoteVideoTrack(track2);
      //   }
      //   //@ts-ignore
      //   remoteVideoRef.current.srcObject.addTrack(track1);
      //   //@ts-ignore
      //   remoteVideoRef.current.srcObject.addTrack(track2);
      //   //@ts-ignore
      //   remoteVideoRef.current.play();
      //   // if (type == 'audio') {
      //   //     // setRemoteAudioTrack(track);
      //   //     // @ts-ignore
      //   //     remoteVideoRef.current.srcObject.addTrack(track)
      //   // } else {
      //   //     // setRemoteVideoTrack(track);
      //   //     // @ts-ignore
      //   //     remoteVideoRef.current.srcObject.addTrack(track)
      //   // }
      //   // //@ts-ignore
      // }, 5000);
    });

    socket.on('answer', ({ sdp: remoteSdp }) => {
      setLobby(false);
      setSendingPc((pc) => {
        pc?.setRemoteDescription(remoteSdp);
        return pc;
      });
    });

    socket.on('lobby', () => {
      setLobby(true);
    });

    socket.on('add-ice-candidate', ({ candidate, type }) => {
      if (type === 'sender') {
        setReceivingPc((pc) => {
          pc?.addIceCandidate(candidate);
          return pc;
        });
      } else {
        setSendingPc((pc) => {
          pc?.addIceCandidate(candidate);
          return pc;
        });
      }
    });

    setSocket(socket);
  }, [name]);

  useEffect(() => {
    if (localVideoRef.current) {
      if (localVideoTrack) {
        localVideoRef.current.srcObject = new MediaStream([localVideoTrack]);
        localVideoRef.current.load();
      }
    }
  }, [localVideoRef]);

  // useEffect(() => {
  //   if (remoteVideoRef.current) {
  //     if (remoteVideoTrack) {
  //       remoteVideoRef.current.srcObject = new MediaStream([remoteVideoTrack]);
  //       remoteVideoRef.current.play();
  //     }
  //   }
  // }, [remoteVideoTrack]);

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
