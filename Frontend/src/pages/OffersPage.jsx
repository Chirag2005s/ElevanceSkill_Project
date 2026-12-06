import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
    Tag,
    Percent,
    Sparkles,
    Store,
    UtensilsCrossed,
    Copy,
    Check,
    Leaf,
    Plus,
    Minus,
    ShoppingBag,
    Star,
    Flame,
    Clock,
    AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import RestaurantCard from "../components/RestaurantCard";
import { addToCart, updateItemQuantity } from "../store/cartSlice";

const TOP_RESTAURANT_CHAIN_IMAGES = {
    "Meghana Royal Biryani House":
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80",
    "Vidyarthi Heritage Tiffins":
        "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1000&auto=format&fit=crop&q=80",
    "Truffles Gourmet Burgers & Bistro":
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    "Napoli Wood-Fired Pizzeria":
        "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?w=1000&auto=format&fit=crop&q=80",
    "Mainland Wok & Dimsum Studio":
        "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1000&auto=format&fit=crop&q=80",
    "Punjab Grill & Tandoor Dhaba":
        "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1000&auto=format&fit=crop&q=80",
    "Belgian Waffle & Gelato Factory":
        "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?w=1000&auto=format&fit=crop&q=80",
    "GreenCraft Poke & Protein Bowls":
        "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1000&auto=format&fit=crop&q=80",
};

const FALLBACK_COUPONS = [
    {
        _id: "cp-1",
        code: "ZING50",
        title: "50% OFF up to ₹120 on Your First Order",
        minOrderAmount: 199,
        discountText: "FLAT 50% OFF",
        defaultDurationMinutes: 120,
    },
    {
        _id: "cp-2",
        code: "FEAST150",
        title: "Flat ₹150 OFF on Family Combo Orders",
        minOrderAmount: 499,
        discountText: "SAVE ₹150",
        defaultDurationMinutes: 240,
    },
    {
        _id: "cp-3",
        code: "BIRYANI100",
        title: "Flat ₹100 OFF on Royal Dum Biryanis",
        minOrderAmount: 349,
        discountText: "₹100 OFF",
        defaultDurationMinutes: 45,
    },
    {
        _id: "cp-4",
        code: "FREEDEL",
        title: "Zero Delivery Fee on Orders Above ₹249",
        minOrderAmount: 249,
        discountText: "FREE DELIVERY",
        defaultDurationMinutes: 360,
    },
];

const normalizeCouponWithExpiry = (coupon, index = 0, referenceTime = Date.now()) => {
    const rawExpiry = coupon.validUntil || coupon.expiresAt;
    let expiryMs = rawExpiry ? new Date(rawExpiry).getTime() : NaN;
    if (Number.isNaN(expiryMs)) {
        const fallbackMinutes =
            coupon.defaultDurationMinutes || [120, 240, 45, 360][index % 4];
        expiryMs = referenceTime + fallbackMinutes * 60 * 1000;
    }
    return {
        ...coupon,
        expiresAtMs: expiryMs,
    };
};

const formatCouponCountdown = (remainingMs) => {
    if (remainingMs <= 0) return "Expired";
    const totalSeconds = Math.floor(remainingMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n) => String(n).padStart(2, "0");

    if (days > 0) {
        return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
    }
    return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
};

const FALLBACK_OFFER_FOODS = [
    {
        _id: "offer-food-1",
        name: "Meghana Special Boneless Chicken Biryani",
        categoryName: "Royal Dum Biryanis",
        description:
            "Long-grain basmati rice layered with spice-marinated boneless chicken, saffron, and caramelized onions.",
        price: 349,
        discountPrice: 279,
        offerBadge: "20% OFF",
        isVeg: false,
        isBestseller: true,
        isAvailable: true,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Meghana Royal Biryani House",
    },
    {
        _id: "offer-food-2",
        name: "Shahi Paneer Tikka Dum Biryani",
        categoryName: "Royal Dum Biryanis",
        description:
            "Char-grilled malai paneer cubes layered with aromatic saffron basmati rice, mint, and roasted cashews.",
        price: 299,
        discountPrice: 239,
        offerBadge: "FLAT ₹60 OFF",
        isVeg: true,
        isBestseller: true,
        isAvailable: true,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Meghana Royal Biryani House",
    },
    {
        _id: "offer-food-3",
        name: "All-American Double Cheese Smash Burger",
        categoryName: "Craft Burgers",
        description:
            "Double grilled patty, aged melted cheddar, caramelized onions, house pickles, and smoky truffle aioli.",
        price: 259,
        discountPrice: 199,
        offerBadge: "25% OFF",
        isVeg: false,
        isBestseller: true,
        isAvailable: true,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Truffles Gourmet Burgers & Bistro",
    },
    {
        _id: "offer-food-4",
        name: "Margherita Con Burrata Wood-Fired Pizza",
        categoryName: "Wood-Fired Pizzas",
        description:
            "24-hour fermented sourdough crust topped with San Marzano tomato sauce, fresh basil, and creamy burrata.",
        price: 399,
        discountPrice: 319,
        offerBadge: "FLAT ₹80 OFF",
        isVeg: true,
        isBestseller: true,
        isAvailable: true,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Napoli Wood-Fired Pizzeria",
    },
    {
        _id: "offer-food-5",
        name: "Old Delhi Smoked Butter Chicken & Naan",
        categoryName: "Tandoor & Curries",
        description:
            "Charcoal-roasted tandoori chicken tikka simmered in rich tomato, fenugreek, and white butter gravy.",
        price: 339,
        discountPrice: 269,
        offerBadge: "SAVE ₹70",
        isVeg: false,
        isBestseller: true,
        isAvailable: true,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Punjab Grill & Tandoor Dhaba",
    },
    {
        _id: "offer-food-6",
        name: "Benne Masala Dosa & Filter Kaapi Combo",
        categoryName: "Signature Dosas",
        description:
            "Golden-crisp butter masala dosa served with coconut chutney, sambar, and authentic Chikmagalur filter coffee.",
        price: 179,
        discountPrice: 139,
        offerBadge: "COMBO DEAL",
        isVeg: true,
        isBestseller: true,
        isAvailable: true,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Vidyarthi Heritage Tiffins",
    },
    {
        _id: "offer-food-7",
        name: "Triple Chocolate Overload Belgian Waffle",
        categoryName: "Belgian Waffles",
        description:
            "Warm crispy chocolate waffle loaded with Belgian dark, milk, and white melted chocolate fudge.",
        price: 189,
        discountPrice: 139,
        offerBadge: "BUY 1 GET 1",
        isVeg: true,
        isBestseller: true,
        isAvailable: true,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Belgian Waffle & Gelato Factory",
    },
    {
        _id: "offer-food-8",
        name: "Fiery Schezwan Chilli Garlic Hakka Noodles",
        categoryName: "Wok Noodles & Bowls",
        description:
            "Wok-tossed noodles with julienned bell peppers, spring onions, shiitake mushrooms, and house Schezwan oil.",
        price: 249,
        discountPrice: 189,
        offerBadge: "30% OFF",
        isVeg: true,
        isBestseller: true,
        isAvailable: true,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1552611052-33e04de081de?w=600&auto=format&fit=crop&q=80",
        restaurantName: "Mainland Wok & Dimsum Studio",
    },
];

const OffersPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { items: cartItems } = useSelector((state) => state.cart);

    const [activeTab, setActiveTab] = useState("all"); // "all" | "restaurants" | "foods" | "coupons"
    const [vegOnly, setVegOnly] = useState(false);
    const [copiedCode, setCopiedCode] = useState("");
    const [offerRestaurants, setOfferRestaurants] = useState([]);
    const [offerFoods, setOfferFoods] = useState(FALLBACK_OFFER_FOODS);
    const [coupons, setCoupons] = useState(() =>
        FALLBACK_COUPONS.map((cp, idx) => normalizeCouponWithExpiry(cp, idx))
    );
    const [now, setNow] = useState(() => Date.now());
    const [showExpiredCoupons, setShowExpiredCoupons] = useState(false);
    const [loading, setLoading] = useState(true);

    // Live 1-second timer to auto-expire coupons according to their expiry time
    useEffect(() => {
        const interval = setInterval(() => {
            setNow(Date.now());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchOffersData = async () => {
            setLoading(true);
            try {
                const [restRes, foodRes, couponRes] = await Promise.allSettled([
                    api.get("/restaurants?limit=50&sortBy=popularity"),
                    api.get("/foods"),
                    api.get("/users/coupons"),
                ]);

                let loadedRestaurants = [];
                if (restRes.status === "fulfilled" && restRes.value.data?.data?.restaurants) {
                    loadedRestaurants = restRes.value.data.data.restaurants.map((rest) => ({
                        ...rest,
                        bannerImage:
                            TOP_RESTAURANT_CHAIN_IMAGES[rest.name] || rest.bannerImage,
                        offerText: rest.offerText || "FLAT 40% OFF up to ₹100",
                    }));
                    setOfferRestaurants(loadedRestaurants);
                }

                if (foodRes.status === "fulfilled" && foodRes.value.data?.data?.foods?.length) {
                    const apiFoods = foodRes.value.data.data.foods.map((f) => {
                        const origPrice = Number(f.price || 249);
                        const discPrice = f.discountPrice
                            ? Number(f.discountPrice)
                            : Math.round(origPrice * 0.8);
                        const pctOff = Math.max(
                            10,
                            Math.round(((origPrice - discPrice) / origPrice) * 100)
                        );
                        return {
                            ...f,
                            price: origPrice,
                            discountPrice: discPrice,
                            offerBadge: `${pctOff}% OFF`,
                            restaurantName:
                                f.restaurant?.name || "ZingBite Partner Kitchen",
                        };
                    });
                    setOfferFoods(apiFoods);
                } else if (loadedRestaurants.length > 0) {
                    // Attach real restaurant object references to fallback offer foods
                    setOfferFoods(
                        FALLBACK_OFFER_FOODS.map((item) => {
                            const matchedRest =
                                loadedRestaurants.find((r) => r.name === item.restaurantName) ||
                                loadedRestaurants[0];
                            return {
                                ...item,
                                restaurant: matchedRest,
                            };
                        })
                    );
                }

                if (
                    couponRes.status === "fulfilled" &&
                    couponRes.value.data?.data?.coupons?.length
                ) {
                    const loadedAt = Date.now();
                    setCoupons(
                        couponRes.value.data.data.coupons.map((cp, idx) =>
                            normalizeCouponWithExpiry(cp, idx, loadedAt)
                        )
                    );
                }
            } catch {
                // use fallback offers cleanly
            } finally {
                setLoading(false);
            }
        };

        fetchOffersData();
    }, []);

    // Auto-expire evaluation for coupons only
    const couponsWithStatus = coupons.map((cp) => {
        const remainingMs = (cp.expiresAtMs || 0) - now;
        const isExpired = remainingMs <= 0 || cp.isActive === false;
        const isExpiringSoon = !isExpired && remainingMs <= 15 * 60 * 1000;
        return {
            ...cp,
            remainingMs: Math.max(0, remainingMs),
            isExpired,
            isExpiringSoon,
        };
    });

    const activeCoupons = couponsWithStatus.filter((cp) => !cp.isExpired);
    const expiredCoupons = couponsWithStatus.filter((cp) => cp.isExpired);
    const displayedCoupons = showExpiredCoupons ? couponsWithStatus : activeCoupons;
    const featuredCoupon = activeCoupons[0] || null;

    const handleCopyCoupon = (couponObjOrCode) => {
        const couponObj =
            typeof couponObjOrCode === "string"
                ? couponsWithStatus.find((c) => c.code === couponObjOrCode)
                : couponObjOrCode;
        const code = typeof couponObjOrCode === "string" ? couponObjOrCode : couponObj?.code;

        if (!code || couponObj?.isExpired || (couponObj?.expiresAtMs && couponObj.expiresAtMs <= Date.now())) {
            toast.error("This coupon has expired and can no longer be used.");
            return;
        }

        navigator.clipboard?.writeText(code).catch(() => {});
        setCopiedCode(code);
        toast.success(`Coupon code ${code} copied! Apply it in Cart.`);
        setTimeout(() => setCopiedCode(""), 3000);
    };

    const getItemQty = (foodId) => {
        const found = cartItems.find((i) => i.food._id === foodId);
        return found ? found.quantity : 0;
    };

    const handleAddOfferFood = (food) => {
        const restObj =
            (typeof food.restaurant === "object" && food.restaurant) ||
            offerRestaurants.find((r) => r.name === food.restaurantName) ||
            offerRestaurants[0] || {
                _id: "default-offer-rest",
                name: food.restaurantName || "ZingBite Partner Kitchen",
            };

        dispatch(
            addToCart({
                food: {
                    ...food,
                    price: food.discountPrice || food.price,
                },
                restaurant: restObj,
                quantity: 1,
            })
        );
        toast.success(`${food.name} added at offer price ₹${food.discountPrice || food.price}!`);
    };

    const filteredRestaurants = offerRestaurants.filter((r) =>
        vegOnly ? r.isVegOnly || r.hasVegOptions : true
    );
    const filteredFoods = offerFoods.filter((f) => (vegOnly ? f.isVeg : true));
    const totalCartItems = cartItems.reduce((s, i) => s + i.quantity, 0);

    return (
        <div className="min-h-screen pb-24">
            {/* Hero Offers Banner */}
            <section className="bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 text-white py-12 sm:py-16 relative overflow-hidden">
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:20px_20px]" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-3 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-xs font-extrabold uppercase tracking-wider">
                            <Percent className="w-3.5 h-3.5" />
                            <span>Mega Food &amp; Restaurant Offers Near You</span>
                        </div>
                        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                            Great Offers on Top Restaurants &amp; Dishes
                        </h1>
                        <p className="text-sm sm:text-base text-orange-50 font-medium">
                            Unlock flat 50% discounts, Buy-1-Get-1 combos, free delivery coupons,
                            and special deal prices on signature dishes across Bengaluru.
                        </p>
                    </div>

                    <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-3xl p-5 text-center shrink-0 min-w-[210px]">
                        <span className="text-xs font-extrabold uppercase tracking-widest text-amber-200 block">
                            {featuredCoupon ? "Top Active Code" : "Coupons Status"}
                        </span>
                        <span className="text-3xl font-black tracking-wider block mt-1">
                            {featuredCoupon ? featuredCoupon.code : "EXPIRED"}
                        </span>
                        {featuredCoupon && (
                            <span className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/25 text-[11px] font-bold text-amber-100">
                                <Clock className="w-3 h-3" />
                                Ends in {formatCouponCountdown(featuredCoupon.remainingMs)}
                            </span>
                        )}
                        <button
                            disabled={!featuredCoupon}
                            onClick={() => featuredCoupon && handleCopyCoupon(featuredCoupon)}
                            className="mt-3 w-full px-4 py-2 rounded-xl bg-white text-orange-600 font-extrabold text-xs cursor-pointer hover:bg-orange-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {!featuredCoupon
                                ? "All Coupons Expired"
                                : copiedCode === featuredCoupon.code
                                ? "Copied ✓"
                                : "Copy Coupon Code"}
                        </button>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
                {/* Filter Tabs & Veg Toggle (Clean 2x2 Grid on Mobile, Inline Bar on Desktop) */}
                <div className="bg-white dark:bg-slate-900 p-3 sm:p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                        {[
                            {
                                id: "all",
                                label: "All Offers & Deals",
                                mobileLabel: "All Offers",
                                icon: Sparkles,
                            },
                            {
                                id: "restaurants",
                                label: `Offer Restaurants (${filteredRestaurants.length})`,
                                mobileLabel: `Restaurants (${filteredRestaurants.length})`,
                                icon: Store,
                            },
                            {
                                id: "foods",
                                label: `Offer Foods & Dishes (${filteredFoods.length})`,
                                mobileLabel: `Foods (${filteredFoods.length})`,
                                icon: UtensilsCrossed,
                            },
                            {
                                id: "coupons",
                                label: `Promo Coupons (${activeCoupons.length})`,
                                mobileLabel: `Coupons (${activeCoupons.length})`,
                                icon: Tag,
                            },
                        ].map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-3 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center sm:justify-start gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                                        activeTab === tab.id
                                            ? "bg-orange-500 text-white shadow-sm"
                                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-orange-50"
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5 shrink-0" />
                                    <span className="sm:hidden truncate">{tab.mobileLabel}</span>
                                    <span className="hidden sm:inline">{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 sm:pt-0 sm:border-t-0 flex items-center justify-between sm:justify-end">
                        <span className="sm:hidden text-[11px] font-bold text-slate-500 dark:text-slate-400">
                            Dietary Filter
                        </span>
                        <button
                            type="button"
                            onClick={() => setVegOnly((v) => !v)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                vegOnly
                                    ? "bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                            }`}
                        >
                            <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Pure Veg Deals</span>
                        </button>
                    </div>
                </div>

                {/* 1. PROMO COUPONS STRIP (With Real-Time Auto-Expiry) */}
                {(activeTab === "all" || activeTab === "coupons") && (
                    <section className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Tag className="w-5 h-5 text-orange-500" />
                                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                                        Verified Promo Coupons &amp; Payment Offers
                                    </h2>
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                                        {activeCoupons.length} Active
                                    </span>
                                    {expiredCoupons.length > 0 && (
                                        <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 text-[11px] font-extrabold">
                                            {expiredCoupons.length} Auto-Expired
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Coupons automatically expire in real time once their validity timer ends
                                </p>
                            </div>

                            {expiredCoupons.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowExpiredCoupons((prev) => !prev)}
                                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-orange-400 cursor-pointer self-start sm:self-auto"
                                >
                                    {showExpiredCoupons
                                        ? "Hide Expired Coupons"
                                        : `Show Expired (${expiredCoupons.length})`}
                                </button>
                            )}
                        </div>

                        {displayedCoupons.length === 0 ? (
                            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                                <AlertCircle className="w-7 h-7 text-red-500 mx-auto" />
                                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                                    All Promo Coupons Have Auto-Expired
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Check back soon for new time-limited coupon offers.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {displayedCoupons.map((cp) => (
                                    <div
                                        key={cp._id || cp.code}
                                        className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 shadow-2xs transition-all ${
                                            cp.isExpired
                                                ? "bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-70"
                                                : "bg-gradient-to-br from-orange-50 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border-orange-200/80 dark:border-slate-700"
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span
                                                    className={`px-3 py-1 rounded-lg text-xs font-black tracking-wider ${
                                                        cp.isExpired
                                                            ? "bg-slate-400 text-white line-through"
                                                            : "bg-orange-500 text-white"
                                                    }`}
                                                >
                                                    {cp.code}
                                                </span>
                                                <span
                                                    className={`text-[11px] font-extrabold ${
                                                        cp.isExpired
                                                            ? "text-red-600 dark:text-red-400"
                                                            : "text-emerald-600 dark:text-emerald-400"
                                                    }`}
                                                >
                                                    {cp.isExpired
                                                        ? "EXPIRED"
                                                        : cp.discountText ||
                                                          (cp.discountType === "percentage"
                                                              ? `${cp.discountValue}% OFF`
                                                              : `FLAT ₹${cp.discountValue || 100} OFF`)}
                                                </span>
                                            </div>

                                            <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-3">
                                                {cp.title}
                                            </h3>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                Valid on orders above ₹{cp.minOrderAmount || 199}
                                            </p>

                                            {/* Live Auto-Expiry Countdown Badge */}
                                            <div
                                                className={`mt-3 px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-between gap-1.5 ${
                                                    cp.isExpired
                                                        ? "bg-red-100/80 dark:bg-red-950/60 text-red-700 dark:text-red-300"
                                                        : cp.isExpiringSoon
                                                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 animate-pulse"
                                                        : "bg-orange-100/70 dark:bg-slate-800 text-orange-700 dark:text-orange-300"
                                                }`}
                                            >
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                                    <span>
                                                        {cp.isExpired
                                                            ? "Offer Expired"
                                                            : `Expires in ${formatCouponCountdown(
                                                                  cp.remainingMs
                                                              )}`}
                                                    </span>
                                                </span>
                                            </div>
                                            <span className="block text-[10px] text-slate-400 mt-1">
                                                Valid until:{" "}
                                                {new Date(cp.expiresAtMs).toLocaleString([], {
                                                    day: "2-digit",
                                                    month: "short",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={cp.isExpired}
                                            onClick={() => handleCopyCoupon(cp)}
                                            className={`w-full py-2 rounded-xl border font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                                                cp.isExpired
                                                    ? "bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-500 cursor-not-allowed"
                                                    : "bg-white dark:bg-slate-800 border-orange-300 dark:border-slate-700 text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white cursor-pointer"
                                            }`}
                                        >
                                            {cp.isExpired ? (
                                                <>
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                    <span>Coupon Expired</span>
                                                </>
                                            ) : copiedCode === cp.code ? (
                                                <>
                                                    <Check className="w-3.5 h-3.5" />
                                                    <span>Copied Code</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3.5 h-3.5" />
                                                    <span>Copy Code</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* 2. OFFER RESTAURANTS SECTION */}
                {(activeTab === "all" || activeTab === "restaurants") && (
                    <section className="space-y-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <Store className="w-6 h-6 text-orange-500" />
                                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                                        Top Offer Restaurants in Bengaluru ({filteredRestaurants.length})
                                    </h2>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                    Partner restaurants running flat discounts, free items, and combo offers
                                </p>
                            </div>
                            <Link
                                to="/restaurants"
                                className="text-xs font-extrabold text-orange-500 hover:underline"
                            >
                                View All Kitchens →
                            </Link>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map((n) => (
                                    <div
                                        key={n}
                                        className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse"
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {filteredRestaurants.map((rest) => (
                                    <RestaurantCard key={rest._id} restaurant={rest} />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* 3. OFFER FOODS & DISHES SECTION */}
                {(activeTab === "all" || activeTab === "foods") && (
                    <section className="space-y-5">
                        <div>
                            <div className="flex items-center gap-2">
                                <Flame className="w-6 h-6 text-orange-500" />
                                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                                    Super Saver Food Deals &amp; Combos ({filteredFoods.length})
                                </h2>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                Order bestselling dishes at special discounted offer prices
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredFoods.map((food) => {
                                const qty = getItemQty(food._id);
                                const savings = Math.max(
                                    0,
                                    Number(food.price || 0) -
                                        Number(food.discountPrice || food.price || 0)
                                );
                                return (
                                    <div
                                        key={food._id}
                                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col justify-between"
                                    >
                                        <div>
                                            {/* Dish Image & Offer Badge */}
                                            <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-800">
                                                <img
                                                    src={food.image}
                                                    alt={food.name}
                                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                                    loading="lazy"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                                                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-orange-500 text-white text-[11px] font-extrabold shadow-md">
                                                    {food.offerBadge || "SPECIAL OFFER"}
                                                </span>

                                                <span
                                                    className={`absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                                        food.isVeg
                                                            ? "bg-emerald-600 text-white"
                                                            : "bg-red-600 text-white"
                                                    }`}
                                                >
                                                    {food.isVeg ? "VEG" : "NON-VEG"}
                                                </span>

                                                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs font-bold">
                                                    <span className="truncate">
                                                        {food.restaurantName}
                                                    </span>
                                                    <span className="px-2 py-0.5 rounded-lg bg-emerald-600 text-[11px] flex items-center gap-1 shrink-0">
                                                        <Star className="w-3 h-3 fill-white" />
                                                        {Number(food.rating || 4.7).toFixed(1)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Dish Details */}
                                            <div className="p-4 space-y-1.5">
                                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-500">
                                                    {food.categoryName || "Signature Deal"}
                                                </span>
                                                <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1">
                                                    {food.name}
                                                </h3>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                                    {food.description}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Price & Add to Cart Footer */}
                                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                                                        ₹{food.discountPrice || food.price}
                                                    </span>
                                                    {food.discountPrice &&
                                                        food.discountPrice < food.price && (
                                                            <span className="text-xs text-slate-400 line-through">
                                                                ₹{food.price}
                                                            </span>
                                                        )}
                                                </div>
                                                {savings > 0 && (
                                                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 block">
                                                        You save ₹{savings}
                                                    </span>
                                                )}
                                            </div>

                                            {qty === 0 ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleAddOfferFood(food)}
                                                    className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm cursor-pointer transition-colors"
                                                >
                                                    ADD +
                                                </button>
                                            ) : (
                                                <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-orange-500 text-white font-bold text-xs">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            dispatch(
                                                                updateItemQuantity({
                                                                    foodId: food._id,
                                                                    quantity: qty - 1,
                                                                })
                                                            )
                                                        }
                                                        className="cursor-pointer"
                                                    >
                                                        <Minus className="w-3.5 h-3.5" />
                                                    </button>
                                                    <span>{qty}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            dispatch(
                                                                updateItemQuantity({
                                                                    foodId: food._id,
                                                                    quantity: qty + 1,
                                                                })
                                                            )
                                                        }
                                                        className="cursor-pointer"
                                                    >
                                                        <Plus className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}
            </div>

            {/* Sticky Bottom Cart Bar */}
            {totalCartItems > 0 && (
                <div className="fixed bottom-4 left-4 right-4 max-w-4xl mx-auto z-40">
                    <div className="p-4 rounded-2xl bg-emerald-600 text-white shadow-2xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <ShoppingBag className="w-5 h-5" />
                            <span className="font-extrabold text-sm">
                                {totalCartItems} offer item{totalCartItems > 1 ? "s" : ""} in cart
                            </span>
                        </div>
                        <button
                            onClick={() => navigate("/cart")}
                            className="px-5 py-2 rounded-xl bg-white text-emerald-700 font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                        >
                            View Cart &amp; Apply Coupon →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OffersPage;
