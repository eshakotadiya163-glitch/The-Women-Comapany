import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


// Context Providers
import { AuthProvider } from './context/AuthContext';
import { LuxuryStoreProvider } from './context/LuxuryStoreContext';


// Components
import Header from './components/Header';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import CartDrawer from './components/CartDrawer';


// Screens
import HomeScreen from './screens/HomeScreen';
import AboutScreen from './screens/AboutScreen';
import ShopScreen from './screens/ShopScreen';
import ProductScreen from './screens/ProductScreen';
import CartScreen from './screens/CartScreen';
import CheckoutScreen from './screens/CheckoutScreen';

import DashboardScreen from './screens/DashboardScreen';
import ContactScreen from './screens/ContactScreen';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

import AdminDashboardScreen from './screens/AdminDashboardScreen';



function App() {

  return (

    <AuthProvider>

      <LuxuryStoreProvider>

        <Router>


          <Header />


          <main>

            <Routes>


              {/* PUBLIC ROUTES */}


              <Route
                path="/"
                element={<HomeScreen />}
              />


              <Route
                path="/about"
                element={<AboutScreen />}
              />


              <Route
                path="/shop"
                element={<ShopScreen />}
              />


              <Route
                path="/product/:id"
                element={<ProductScreen />}
              />


              <Route
                path="/cart"
                element={<CartScreen />}
              />


              <Route
                path="/contact"
                element={<ContactScreen />}
              />


              <Route
                path="/login"
                element={<LoginScreen />}
              />


              <Route
                path="/register"
                element={<RegisterScreen />}
              />




              {/* USER PROTECTED ROUTES */}


              <Route
                element={<PrivateRoute />}
              >


                <Route
                  path="/checkout"
                  element={<CheckoutScreen />}
                />


                <Route
                  path="/dashboard"
                  element={<DashboardScreen />}
                />


              </Route>






              {/* ADMIN PROTECTED ROUTES */}


              <Route
                element={<AdminRoute />}
              >


                <Route
                  path="/admin"
                  element={<AdminDashboardScreen />}
                />


              </Route>



            </Routes>


          </main>




          <Footer />


          <CartDrawer />



          <ToastContainer

            position="bottom-right"

            autoClose={3000}

            hideProgressBar={false}

            newestOnTop={false}

            closeOnClick

            rtl={false}

            pauseOnFocusLoss

            draggable

            pauseOnHover

            theme="light"

          />


        </Router>


      </LuxuryStoreProvider>


    </AuthProvider>

  );

}


export default App;