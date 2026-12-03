
/* OLVEX shared data — loaded by index.html and admin.html */

const DEF_CATS = [
    {
        id: "phones",
        name: "Telefonlar",
        icon: "📱"
    },
    {
        id: "computers",
        name: "Kompyuter va noutbuklar",
        icon: "💻"
    },
    {
        id: "electronics",
        name: "Elektronika",
        icon: "🎧"
    },
    {
        id: "men",
        name: "Erkaklar kiyimlari",
        icon: "👔"
    },
    {
        id: "women",
        name: "Ayollar kiyimlari",
        icon: "👗"
    },
    {
        id: "kids",
        name: "Bolalar mahsulotlari",
        icon: "🧸"
    },
    {
        id: "shoes",
        name: "Oyoq kiyimlar",
        icon: "👟"
    },
    {
        id: "home",
        name: "Uy-ro'zg'or buyumlari",
        icon: "🛋️"
    },
    {
        id: "appliances",
        name: "Maishiy texnika",
        icon: "🧊"
    },
    {
        id: "beauty",
        name: "Kosmetika",
        icon: "💄"
    },
    {
        id: "sports",
        name: "Sport mahsulotlari",
        icon: "⚽"
    },
    {
        id: "auto",
        name: "Avtomobil mahsulotlari",
        icon: "🚗"
    }
];

// [id, nomi, kategoriya, narx, eski narx, reyting, sotilgan, emoji]

const SEED = [
    [1, "Nova X12 smartfon 256GB", "phones", 5490000, 6490000, 4.8, 1240, "📱"],
    [2, "Aero Lite 5G smartfon", "phones", 3290000, 3890000, 4.6, 870, "📲"],
    [3, "Titan Max smartfon 512GB", "phones", 8990000, 9990000, 4.9, 520, "📱"],

    [4, "Vision 15 noutbuk", "computers", 9990000, 11990000, 4.9, 430, "💻"],
    [5, "Slim Book Air 13 noutbuk", "computers", 7490000, 8490000, 4.7, 360, "💻"],
    [6, "Gamer Pro monitor 27 dyuym", "computers", 2690000, 3290000, 4.6, 290, "🖥️"],

    [7, "Pulse Pro simsiz quloqchin", "electronics", 490000, 790000, 4.7, 2310, "🎧"],
    [8, "Active S smart soat", "electronics", 1290000, 1790000, 4.5, 990, "⌚"],
    [9, "Bass Mini portativ kolonka", "electronics", 349000, 529000, 4.5, 1640, "🔊"],

    [10, "Klassik paxta futbolka", "men", 149000, 229000, 4.5, 3400, "👕"],
    [11, "Slim Fit jinsi shim", "men", 329000, 459000, 4.3, 1520, "👖"],
    [12, "Qishki erkaklar kurtkasi", "men", 890000, 1290000, 4.7, 640, "🧥"],

    [13, "Ayollar yozgi ko'ylagi", "women", 259000, 389000, 4.6, 1280, "👗"],
    [14, "Jun kardigan", "women", 419000, 599000, 4.7, 710, "🧶"],
    [15, "Charm ayollar sumkasi", "women", 389000, 559000, 4.6, 670, "👜"],

    [16, "Yog'och konstruktor 100 ta", "kids", 139000, 199000, 4.8, 1450, "🧸"],
    [17, "Bolalar ryukzagi", "kids", 169000, 239000, 4.5, 830, "🎒"],
    [18, "Bolalar qishki kombinezoni", "kids", 279000, 399000, 4.4, 540, "🧥"],

    [19, "Runner Air krossovka", "shoes", 549000, 799000, 4.6, 2100, "👟"],
    [20, "Charm chelsi botinka", "shoes", 729000, 990000, 4.5, 380, "🥾"],
    [21, "Uy shippagi", "shoes", 89000, 129000, 4.2, 1750, "🩴"],

    [22, "Keramika idish-tovoq 24 dona", "home", 459000, 690000, 4.6, 520, "🍽️"],
    [23, "Yumshoq jun adyol", "home", 299000, 449000, 4.8, 910, "🛏️"],
    [24, "LED stol chirog'i", "home", 189000, 259000, 4.4, 1330, "💡"],

    [25, "Frost 300L muzlatgich", "appliances", 5290000, 6190000, 4.7, 240, "🧊"],
    [26, "Robot changyutgich", "appliances", 2490000, 3290000, 4.6, 410, "🤖"],
    [27, "Mix 1000W blender", "appliances", 399000, 599000, 4.5, 980, "🥤"],

    [28, "C vitaminli yuz zardobi", "beauty", 129000, 189000, 4.7, 2800, "🧴"],
    [29, "Mat lab bo'yog'i to'plami", "beauty", 99000, 159000, 4.3, 1900, "💄"],

    [30, "Yoga gilami Pro", "sports", 159000, 229000, 4.6, 1100, "🧘"],
    [31, "Sozlanuvchi gantel jufti", "sports", 649000, 890000, 4.5, 260, "🏋️"],

    [32, "Avtomobil videoregistratori", "auto", 549000, 799000, 4.5, 620, "📹"],
    [33, "Avtomobil salon changyutgichi", "auto", 229000, 329000, 4.3, 880, "🚗"]
].map(([id, title, cat, price, old, rating, sold, emoji]) => ({
    id,
    title,
    cat,
    price,
    old,
    rating,
    sold,
    emoji,
    img: "",

    desc: title + " — OLVEX tanlovi: sifatli material, halol narx va tez yetkazib berish. 14 kun ichida qaytarish mumkin."
}));

const LS = (k, d) => {
    try {
        const v = JSON.parse(localStorage.getItem(k));
        return v ?? d;
    } catch (e) {
        return d;
    }
};

const SV = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const getProducts = () => LS("olvex_products_v2", SEED);

const getCats = () => LS("olvex_cats_v2", DEF_CATS);

const fmt = n => Number(n).toLocaleString("ru-RU") + " so'm";
