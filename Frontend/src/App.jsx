import React from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
    useLocation,
} from "react-router-dom";
import { useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useScroll,
    useSpring,
} from "framer-motion";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Customer Pages (15 Pages)
import HomePage from "./pages/HomePage";
import RestaurantListingPage from "./pages/RestaurantListingPage";
import RestaurantDetailsPage from "./pages/RestaurantDetailsPage";
import FoodDetailsPage from "./pages/FoodDetailsPage";
import SearchResultsPage from "./pages/SearchResultsPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import PaymentPage from "./pages/PaymentPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import MyProfilePage from "./pages/MyProfilePage";
import WishlistPage from "./pages/WishlistPage";
import OffersPage from "./pages/OffersPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// Role Dashboards
import AdminDashboardPage from "./pages/AdminDashboardPage";
import RestaurantDashboardPage from "./pages/RestaurantDashboardPage";
import DeliveryDashboardPage from "./pages/DeliveryDashboardPage";

const pageVariants = {
    initial: {
        opacity: 0,
        y: 18,
        scale: 0.992,
    },
    in: {
        opacity: 1,
        y: 0,
        scale: 1,
    },
    out: {
        opacity: 0,
        y: -12,
        scale: 0.992,
    },
};

const pageTransition = {
    duration: 0.3,
    ease: [0.22, 1, 0.36, 1],
};

const PageMotion = ({ children }) => (
    <motion.div
        variants={pageVariants}
        initial="initial"
        animate="in"
        exit="out"
        transition={pageTransition}
    >
        {children}
    </motion.div>
);

const ScrollProgressBar = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 180,
        damping: 28,
        restDelta: 0.001,
    });

    return (
        <motion.div
            style={{ scaleX }}
            className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 via-amber-400 to-orange-600 origin-left z-[60] pointer-events-none"
        />
    );
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
        return <Navigate to="/" replace />;
    }
    return children;
};

const AnimatedRoutes = () => {
    const location = useLocation();

    return (
        <AnimatePresence
            mode="wait"
            onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}
        >
            <Routes location={location} key={location.pathname}>
                {/* Public & Customer Routes */}
                <Route
                    path="/"
                    element={
                        <PageMotion>
                            <HomePage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/restaurants"
                    element={
                        <PageMotion>
                            <RestaurantListingPage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/offers"
                    element={
                        <PageMotion>
                            <OffersPage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/restaurants/:id"
                    element={
                        <PageMotion>
                            <RestaurantDetailsPage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/foods/:id"
                    element={
                        <PageMotion>
                            <FoodDetailsPage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/search"
                    element={
                        <PageMotion>
                            <SearchResultsPage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/cart"
                    element={
                        <PageMotion>
                            <CartPage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/login"
                    element={
                        <PageMotion>
                            <LoginPage />
                        </PageMotion>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <PageMotion>
                            <RegisterPage />
                        </PageMotion>
                    }
                />

                {/* Authenticated Customer Routes */}
                <Route
                    path="/checkout"
                    element={
                        <ProtectedRoute>
                            <PageMotion>
                                <CheckoutPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/payment/:orderId"
                    element={
                        <ProtectedRoute>
                            <PageMotion>
                                <PaymentPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/orders/:orderId"
                    element={
                        <ProtectedRoute>
                            <PageMotion>
                                <OrderTrackingPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/my-orders"
                    element={
                        <ProtectedRoute>
                            <PageMotion>
                                <MyOrdersPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <PageMotion>
                                <MyProfilePage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/wishlist"
                    element={
                        <ProtectedRoute>
                            <PageMotion>
                                <WishlistPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />

                {/* Role-Specific Portals */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <PageMotion>
                                <AdminDashboardPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/restaurant-dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["restaurant", "admin"]}>
                            <PageMotion>
                                <RestaurantDashboardPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/delivery-dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["delivery", "admin"]}>
                            <PageMotion>
                                <DeliveryDashboardPage />
                            </PageMotion>
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </AnimatePresence>
    );
};

function App() {
    return (
        <MotionConfig reducedMotion="user">
            <Router>
                <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
                    <ScrollProgressBar />
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: {
                                borderRadius: "14px",
                                background: "#0f172a",
                                color: "#fff",
                                fontSize: "13px",
                                fontWeight: 600,
                            },
                        }}
                    />
                    <Navbar />
                    <main className="flex-1">
                        <AnimatedRoutes />
                    </main>
                    <Footer />
                </div>
            </Router>
        </MotionConfig>
    );
}

export default App;
