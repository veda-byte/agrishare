import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Owner from './pages/Owner';
import Farmer from './pages/Farmer';
import './i18n';

function App() {
  return (
    <Router>
      {/* CRITICAL FIX: 
         Removed the <div className="container"> wrapper.
         Now the pages (Home, Owner, Farmer) can use the full screen width.
      */}
      <div className="w-full min-h-screen"> 
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/owner" element={<Owner />} />
          <Route path="/farmer" element={<Farmer />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;