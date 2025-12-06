import React, { useEffect, useRef, useState } from 'react';
import Room from './Room';

const LandingPage = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [name, setName] = useState('');
  const [joined, setJoined] = useState(false);
  const [audioTrack, setAudioTrack] = useState<MediaStreamTrack | null>(null);
  const [videoTrack, setVideoTrack] = useState<MediaStreamTrack | null>(null);

  const getCam = async () => {
    const stream = await window.navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    const audioTrack = stream.getAudioTracks()[0];
    const videoTrack = stream.getVideoTracks()[0];

    setAudioTrack(audioTrack);
    setVideoTrack(videoTrack);

    if (!videoRef.current) {
      return;
    }

    videoRef.current.srcObject = new MediaStream([videoTrack]);
    videoRef.current.play();
  };

  useEffect(() => {
    getCam();
  }, []);

  if (joined) {
    return (
      <Room
        name={name}
        localAudioTrack={audioTrack}
        localVideoTrack={videoTrack}
      />
    );
  }

  return (
    <div>
      <video ref={videoRef} autoPlay />
      <input type="text" onChange={(e) => setName(e.target.value)} />
      <button onClick={() => setJoined(true)}>Join</button>
    </div>
  );
};

export default LandingPage;
