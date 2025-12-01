import { BrowserRouter as Router, Routes, Route } from "react-router-dom";


import MainPage from "./pages/MainPage.jsx";


function App() {
  return (
    <Router>
    
      <main>
        <Routes>

          <Route path="/" element={<MainPage />} />
       
        </Routes>
      </main>
      
    </Router>
  );
}

export default App;
