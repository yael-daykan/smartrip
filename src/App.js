import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LogIn from './components/LogIn/LogIn.tsx';
import Home from './components/Home/Home';
import TripDetails from './components/TripDetails/TripDetails';
import AddTrip from './components/AddTrip/AddTrip.tsx';
import UserProfile from './components/UserProfile/UserProfile';
import Favorites from './components/Favorites/Favorites';
import AppNavbar from './components/AppNavbar/AppNavbar';
import GlobalMessage from './components/GlobalMessage/GlobalMessage';
import { useState } from 'react';

function App() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  return (
    <BrowserRouter>
      <AppNavbar
        onSearchName={setSearchText}
        onSearchCategory={setSelectedCategory}
      />
      <GlobalMessage />

      <Routes>
        <Route
          path="/Home"
          element={<Home searchText={searchText} selectedCategory={selectedCategory} />}
        />
        <Route path="/" element={<LogIn />} />
        <Route path="/trips/:id" element={<TripDetails />} />
        <Route path="/AddTrip" element={<AddTrip />} />
        <Route path="/UserProfile" element={<UserProfile />} />
        <Route path="/Favorites" element={<Favorites />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

