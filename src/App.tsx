import "./App.css";
import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom";
import AddProduct from "./Pages/Admin/Products/AddProduct";
import { ProductsList } from "./Pages/Admin/Products/ProductList";
import { Navbar } from "./Pages/Components/Navbar";
import { ProductDetails } from "./Pages/Admin/Products/ProductDetails";
import { Dashboard } from "./Pages/Admin/Dashboard";
import { EditProduct } from "./Pages/Admin/Products/EidtProduct";
import { Statistics } from "./Pages/Admin/Products/Statistics";
import { AuthProvider, useAuth } from "./Auth/AuthContext";
import { AuthPage } from "./Auth/AuthPage";
import { ProtectedRoute } from "./Pages/Components/ProtectedRoute";
import { Profile } from "./Pages/Users/Profile";
import { Cart } from "./Pages/cart/Cart";
function App() {
  function AppContent() {
    const { user, signOut, isAdmin } = useAuth();

    return (
      <>
        <Navbar
          isAuthenticated={Boolean(user)}
          userEmail={user?.email}
          isAdmin={isAdmin}
          onLogout={signOut}
        />
        <Routes>
          {/* صفحات عامة للجميع */}
          <Route path="/" element={<ProductsList />} />
          <Route
            path="/product/:id"
            element={<ProductDetails />}
          />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<AuthPage />} />

          {/* صفحات محمية تتطلب تسجيل الدخول */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-product"
            element={
              <ProtectedRoute>
                <AddProduct />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-product/:id"
            element={
              <ProtectedRoute>
                <EditProduct />
              </ProtectedRoute>
            }
          />
          <Route
            path="/statistics"
            element={
              <ProtectedRoute>
                <Statistics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Routes>
      </>
    );
  }
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
