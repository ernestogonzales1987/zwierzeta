import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Header } from "@/components/vet/Header";
import { Hero } from "@/components/vet/Hero";
import { Marquee } from "@/components/vet/Marquee";
import { Services } from "@/components/vet/Services";
import { PoisonChecker } from "@/components/vet/PoisonChecker";
import { Pricing } from "@/components/vet/Pricing";
import { Team } from "@/components/vet/Team";
import { Reviews } from "@/components/vet/Reviews";
import { Contact } from "@/components/vet/Contact";
import { Footer } from "@/components/vet/Footer";

const Home = () => {
  return (
    <div className="dir-1 bg-[#0f1917] text-[#e8f0ec] antialiased min-h-screen font-sans selection:bg-[#34d399] selection:text-[#062419]">
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <PoisonChecker />
        <Pricing />
        <Team />
        <Reviews />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
