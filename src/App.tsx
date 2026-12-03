import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Home from './pages/Home';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        {/* The other pages are not rebuilt yet: their addresses show the home page for now */}
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
