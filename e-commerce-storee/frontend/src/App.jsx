import React, { useEffect, useInsertionEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import SignUpPage from './pages/SignUpPage';
import LogInPage from './pages/LogInPage';
import Navbar from './components/Navbar';
import { Home } from 'lucide-react';
import {useUserStore} from './stores/useUserStores'
import { Toaster } from "react-hot-toast";
import LoadingSpinner from "./components/LoadingSpiner.jsx"
import AdminPage from "./pages/AdminPage.jsx"
import CategoryPage from "./pages/CategoryPage.jsx"
import CartPage from "./pages/CartPage.jsx"
import { useCartStore } from './stores/useCartStores.js';
import PurchaseSuccessPage from './pages/PurchaseSuccessPage.jsx';
import PurchaseCancelPage from './pages/PurchaseCancelPage.jsx';

function App() {
  const {user,checkAuth,checkingAuth} = useUserStore();
  const { getCartItems } = useCartStore();

  useEffect(() => {
    
    checkAuth()
  },[checkAuth])

  useEffect(() => {
    if(!user) return

    getCartItems();

  },[getCartItems,user]);

  if(checkingAuth) return <LoadingSpinner/>  // LoadingSpinner dok se proverava logovanje



  return(
   <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden">
    {/* Background gradient */}
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full
          [background:radial-gradient(ellipse_at_top,rgba(16,185,129,0.3)_0%,rgba(10,80,60,0.2)_45%,rgba(0,0,0,0.1)_100%)]"
        />
      </div>
    </div>

    <div className="relative z-50 pt-20">
      {}
    

  

      <Navbar/>
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path='/signup' element={!user?<SignUpPage />: <HomePage/>} />
        <Route path='/login' element={!user? <LogInPage /> :  <HomePage/> } /> {/*<Navigate to='/'>*/} 
        <Route path='/secret-dashboard' element={user?.role === "admin"? <AdminPage /> :  <HomePage/> } />
        <Route path='/category/:category' element={<CategoryPage/>} />  
        <Route path='/cart' element={user? <CartPage/>  : <LogInPage />} />  
        <Route path='/purchase-success' element={user? <PurchaseSuccessPage/>  : <LogInPage />} />
        <Route path='/purchase-cencelled' element={user? <PurchaseCancelPage/>  : <LogInPage />} />
        
        
      </Routes>
      </div>
      <Toaster/>
    </div>
  )
}

export default App
