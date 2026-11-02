import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { getVisitorGeo } from "@/utils/geo";
import { Header } from "@/components/vet/Header";
import { Hero } from "@/components/vet/Hero";
import { Marquee } from "@/components/vet/Marquee";
import { Services } from "@/components/vet/Services";
import { SymptomChecker } from "@/components/vet/SymptomChecker";
import { PoisonChecker } from "@/components/vet/PoisonChecker";
import { PhotoForm } from "@/components/vet/PhotoForm";
import { Pricing } from "@/components/vet/Pricing";
import { Team } from "@/components/vet/Team";
import { Reviews } from "@/components/vet/Reviews";
import { Contact } from "@/components/vet/Contact";
import { Footer } from "@/components/vet/Footer";
import { AdvicePage } from "@/components/vet/AdvicePage";
import { MedicationForm } from "@/components/vet/MedicationForm";
import { Admin } from "@/components/admin/Admin";

const Home = () => {
  return (
    <div className="dir-1 bg-[#e9f7ee] text-[#111111] antialiased min-h-screen font-sans selection:bg-[#0ea5e9] selection:text-[#ffffff]">
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <SymptomChecker />
        <PoisonChecker />
        <PhotoForm />
        <Pricing />
        <Team />
        <Reviews />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

const TrackBeacon = () => {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;
    (async () => {
      const geo = await getVisitorGeo();
      axios
        .post(`${process.env.REACT_APP_BACKEND_URL}/api/track`, { path: location.pathname, ...geo })
        .catch(() => {});
    })();
  }, [location.pathname]);
  return null;
};

function App() {
  return (
    <div className="App">
      <LanguageProvider>
        <BrowserRouter>
          <TrackBeacon />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/poradnik" element={<AdvicePage />} />
            <Route path="/leki" element={<MedicationForm />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </div>
  );
}

export default App;
