import { Route, Routes } from "react-router-dom";
import GrossaryListPage from "./pages/GrossaryListPage";
import RegistrationPage from "./pages/RegistrationPage";
import LoginPage from "./pages/LoginPage";
import ProductPage from "./pages/ProductPage";
import SuggestionPage from "./pages/SuggestionPage";
import ProfilePage from "./pages/ProfilePage";
import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import ProtectedRoute from "./utils/ProtectedRoute";

function ProtectedLayout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1">{children}</main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegistrationPage />} />

      {/* Protected */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/"
          element={
            <ProtectedLayout>
              <GrossaryListPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/product"
          element={
            <ProtectedLayout>
              <ProductPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/suggestions"
          element={
            <ProtectedLayout>
              <SuggestionPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedLayout>
              <ProfilePage />
            </ProtectedLayout>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
