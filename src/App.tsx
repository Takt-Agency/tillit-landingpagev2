import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import ScrollManager from './components/ui/ScrollManager';
import Home from './pages/Home';
import About from './pages/About';
import Guides from './pages/Guides';
import ArticlePage from './pages/ArticlePage';
import Recours from './pages/Recours';
import CarnetTiers from './pages/CarnetTiers';
import Faq from './pages/Faq';
import Legal from './pages/Legal';
import SignInPage from './pages/SignIn';
import Versements from './pages/Versements';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/notre-histoire" element={<About />} />
        <Route path="/blog" element={<Guides />} />
        <Route path="/blog/:slug" element={<ArticlePage />} />
        <Route path="/recours" element={<Recours />} />
        <Route path="/confiance" element={<CarnetTiers />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/versements" element={<Versements />} />
        {/* the waiting list (its component is still called SignIn) */}
        <Route path="/liste-attente" element={<SignInPage />} />
        {/* former address of the waiting list: old links keep working */}
        <Route path="/signin" element={<Navigate to="/liste-attente" replace />} />
        <Route path="/mentions-legales" element={<Legal key="mentions" slug="mentions-legales" />} />
        <Route path="/confidentialite" element={<Legal key="confidentialite" slug="confidentialite" />} />
        <Route path="/conditions" element={<Legal key="conditions" slug="conditions" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
