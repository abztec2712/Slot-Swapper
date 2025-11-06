import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// --- Layout & Util ---
// (You'll create Navbar.js later)
// import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// --- Pages ---
// (You will create these files in src/pages/)
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MarketplacePage from './pages/MarketplacePage';
import RequestsPage from './pages/RequestsPage';

function App() {
    return (
        <BrowserRouter>
            {/* <Navbar /> */}
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* --- Protected Routes --- */}
                {/*  */}
                <Route element={<ProtectedRoute />}>
                    {/*  */}
                    <Route path="/dashboard" element={<DashboardPage />} /> 
                    {/*  */}
                    <Route path="/marketplace" element={<MarketplacePage />} />
                    {/*  */}
                    <Route path="/requests" element={<RequestsPage />} />
                    
                    {/* Default route for logged-in users */}
                    <Route path="/" element={<DashboardPage />} /> 
                </Route>
                
            </Routes>
        </BrowserRouter>
    );
}

export default App;