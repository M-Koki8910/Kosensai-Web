import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import About from "./pages/about/about";
import Sponsors from "./pages/about/sponsors";
import Shop from "./pages/enjoy/shop";
import Event from "./pages/enjoy/event";
import StampRally from "./pages/enjoy/stamp-rally";
import AboutPage from "./pages/other/about-page";
import Bulletin from "./pages/other/bulletin";
import Flyer from "./pages/other/flyers";
import ENTRY from "./pages/other/lottery-entry";
import ANNNOUNCE from "./pages/venue/announcement";
import MAP from "./pages/venue/map";
import SCHEDULE from "./pages/venue/schedule";
import VISITORS from "./pages/venue/visitors";
import CONTACT from "./pages/compliance/contact";
import COPYRIGHT from "./pages/compliance/copyright";
import DISCLAIMER from "./pages/compliance/disclaimer";
import PRIVACY from "./pages/compliance/privacy";
import ADMIN from "./pages/admin";
import TEXT from "./pages/test";
import TEST2 from "./pages/test-2";
import TEST3 from "./pages/test-3";
import TEST4 from "./pages/test-4";
import TEST5 from "./pages/test-5";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about/about" element={<About />} />
        <Route path="/about/sponsors" element={<Sponsors />} />
        <Route path="/enjoy/shop" element={<Shop />} />
        <Route path="/enjoy/event" element={<Event />} />
        <Route path="/enjoy/stamp-rally" element={<StampRally />} />
        <Route path="/other/about-page" element={<AboutPage />} />
        <Route path="/other/bulletin" element={<Bulletin />} />
        <Route path="/other/flyers" element={<Flyer />} />
        <Route path="/other/lottery-entry" element={<ENTRY />} />
        <Route path="/venue/announcement" element={<ANNNOUNCE />} />
        <Route path="/venue/visitors" element={<VISITORS />} />
        <Route path="/venue/schedule" element={<SCHEDULE />} />
        <Route path="/venue/map" element={<MAP />} />
        <Route path="/compliance/contact" element={<CONTACT />} />
        <Route path="/compliance/copyright" element={<COPYRIGHT />} />
        <Route path="/compliance/disclaimer" element={<DISCLAIMER />} />
        <Route path="/compliance/privacy" element={<PRIVACY />} />
        <Route path="/admin" element={<ADMIN />} />
        <Route path="/test" element={<TEXT />} />
        <Route path="/test-2" element={<TEST2 />} />
        <Route path="/test-3" element={<TEST3 />} />
        <Route path="/test-4" element={<TEST4 />} />
        <Route path="/test-5" element={<TEST5 />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;