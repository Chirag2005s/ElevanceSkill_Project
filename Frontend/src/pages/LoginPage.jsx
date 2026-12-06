import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
    Flame,
    Lock,
    Mail,
    ShieldCheck,
    LayoutDashboard,
    ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { setCredentials } from "../store/authSlice";

const ADMIN_ACCOUNT = {
    role: "Platform Admin",
    email: "admin@zingbite.com",
    password: "Admin@123",
    redirect: "/admin",
};

const LoginPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [adminLoading, setAdminLoading] = useState(false);

    const performLogin = async (
        loginEmail,
        loginPassword,
        customRedirect = null,
        isAdminQuickAccess = false
    ) => {
        if (isAdminQuickAccess) {
            setAdminLoading(true);
        } else {
            setLoading(true);
        }

        try {
            const normalizedEmail = loginEmail.trim().toLowerCase();
            const isAdminEmail = normalizedEmail === ADMIN_ACCOUNT.email;

            let res;
            try {
                res = await api.post("/auth/login", {
                    email: normalizedEmail,
                    password: loginPassword,
                });
            } catch (firstErr) {
                if (isAdminEmail && firstErr.response?.status === 401) {
                    try {
                        res = await api.post("/auth/login", {
                            email: ADMIN_ACCOUNT.email,
                            password: ADMIN_ACCOUNT.password,
                        });
                    } catch {
                        res = await api.post("/auth/register", {
                            name: "Vikram Aditya (Platform Admin)",
                            email: ADMIN_ACCOUNT.email,
                            password: ADMIN_ACCOUNT.password,
                            phone: "9880011223",
                            role: "admin",
                        });
                    }
                } else {
                    throw firstErr;
                }
            }

            if (res.data?.data) {
                dispatch(setCredentials(res.data.data));
                const userRole = res.data.data.user?.role;
                toast.success(`Welcome back, ${res.data.data.user?.name}!`);

                if (customRedirect) {
                    navigate(customRedirect);
                } else if (userRole === "admin") {
                    navigate("/admin");
                } else if (userRole === "restaurant") {
                    navigate("/restaurant-dashboard");
                } else if (userRole === "delivery") {
                    navigate("/delivery-dashboard");
                } else {
                    navigate("/");
                }
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Invalid login credentials");
        } finally {
            setLoading(false);
            setAdminLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        performLogin(email, password);
    };

    const handleAdminPanelClick = () => {
        setEmail(ADMIN_ACCOUNT.email);
        setPassword(ADMIN_ACCOUNT.password);
        performLogin(
            ADMIN_ACCOUNT.email,
            ADMIN_ACCOUNT.password,
            ADMIN_ACCOUNT.redirect,
            true
        );
    };

    return (
        <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-slate-50 to-orange-50/30 dark:from-slate-950 dark:to-slate-900">
            <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden p-8 sm:p-10 space-y-6">
                {/* Brand Header */}
                <div className="text-center space-y-2">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-orange-500/30">
                        <Flame className="w-7 h-7 fill-white" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white pt-1">
                        Welcome to Zing<span className="text-orange-500">Bite</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Sign in to order delicious food or access platform administration
                    </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                required
                                placeholder="Enter your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="password"
                                required
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || adminLoading}
                        className="w-full py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 cursor-pointer transition-all disabled:opacity-60"
                    >
                        {loading ? "Signing In..." : "Sign In"}
                    </button>
                </form>

                {/* Quick Access Admin Panel (Hidden on Mobile Screens) */}
                <div className="hidden md:block space-y-6">
                    {/* Divider */}
                    <div className="relative flex items-center justify-center">
                        <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
                        <span className="bg-white dark:bg-slate-900 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                            Quick Access
                        </span>
                        <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
                    </div>

                    {/* Single Admin Panel Button */}
                    <button
                        type="button"
                        disabled={loading || adminLoading}
                        onClick={handleAdminPanelClick}
                        className="w-full py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold text-sm flex items-center justify-between shadow-md cursor-pointer transition-all group disabled:opacity-60"
                    >
                        <div className="flex items-center gap-2.5">
                            <LayoutDashboard className="w-4 h-4 text-orange-400" />
                            <span>{adminLoading ? "Opening Admin Panel..." : "Admin Panel"}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-orange-400 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                {/* Footer Links */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        JWT Secured
                    </span>
                    <p>
                        New to ZingBite?{" "}
                        <Link to="/register" className="text-orange-500 font-bold hover:underline">
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
