import { Route, Routes } from 'react-router';
import './App.css';
import LandingPage from './pages/Home';

declare global {
  interface Window {
    pcr: RTCPeerConnection;
  }
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
    </Routes>
  );
}

export default App;
