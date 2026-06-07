import type { Feather } from "@expo/vector-icons";

export type FeatherIconName = React.ComponentProps<typeof Feather>["name"];

export type Category =
  | "hot"
  | "cold"
  | "teas"
  | "food"
  | "snacks";

export type MenuItem = {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  tags: string[];
  badge?: "Bestseller" | "Popular" | null;
  calories: number;
  image: number;
};

export const CATEGORIES: { id: Category | "all"; label: string; icon: FeatherIconName }[] = [
  { id: "all", label: "All Items", icon: "grid" },
  { id: "hot", label: "Hot Drinks", icon: "coffee" },
  { id: "cold", label: "Cold Drinks", icon: "droplet" },
  { id: "teas", label: "Teas", icon: "cloud" },
  { id: "food", label: "Food", icon: "shopping-bag" },
  { id: "snacks", label: "Snacks", icon: "package" },
];

const TEA = require("../assets/images/masala-chai.png");
const COFFEE = require("../assets/images/flat-white.png");
const COLD_DRINK = require("../assets/images/rose-falooda.png");
const MILKY = require("../assets/images/doodh-pati.png");
const ICE = require("../assets/images/kashmiri-chai.png");
const HEARTY = require("../assets/images/paratha.png");
const CHAAT = require("../assets/images/samosa.png");
const BAKED = require("../assets/images/karak-chai.png");

export const IMAGE_BY_ID: Record<string, number> = {
  "tea": TEA,
  "coffee": COFFEE,
  "ice-cream": ICE,
  "slush-lemon": COLD_DRINK,
  "slush-mango": COLD_DRINK,
  "shake-mango": COLD_DRINK,
  "shake-strawberry": COLD_DRINK,
  "shake-banana": COLD_DRINK,
  "lassi-regular": MILKY,
  "lassi-flavored": MILKY,
  "burger-patty": HEARTY,
  "burger-anda-shami": HEARTY,
  "sandwich-tuna": HEARTY,
  "sandwich-egg": HEARTY,
  "sandwich-chicken": HEARTY,
  "sandwich-beef": HEARTY,
  "rabri-kheer": MILKY,
  "dahi-bhala": CHAAT,
  "chana-chaat": CHAAT,
  "patties": CHAAT,
  "samosa": CHAAT,
  "pastry": BAKED,
  "cake": BAKED,
  "meal-biryani": HEARTY,
  "meal-nihari": HEARTY,
  "meal-kabli-pulao": HEARTY,
  "meal-chicken-karahi": HEARTY,
  "meal-daal-anda": HEARTY,
  "meal-haleem-kebab": HEARTY,
  "meal-manchurian": HEARTY,
};

export const SEED_MENU: MenuItem[] = [
  {
    id: "tea",
    name: "Chai (200ml)",
    category: "teas",
    price: 80,
    description:
      "Slow-simmered milk chai with cardamom, ginger and a hint of clove — our house cup.",
    tags: ["Bestseller", "Hot", "Spiced"],
    badge: "Bestseller",
    calories: 180,
    image: TEA,
  },
  {
    id: "coffee",
    name: "Coffee (400ml)",
    category: "hot",
    price: 125,
    description:
      "Freshly brewed coffee with steamed milk — smooth, balanced and warming.",
    tags: ["Hot", "Coffee"],
    calories: 190,
    image: COFFEE,
  },
  {
    id: "ice-cream",
    name: "Ice Cream — Vanilla & Chocolate",
    category: "cold",
    price: 100,
    description:
      "Two scoops of creamy vanilla and rich chocolate, served in a crispy cone.",
    tags: ["Sweet", "Cold"],
    calories: 240,
    image: ICE,
  },
  {
    id: "slush-mango",
    name: "Mango Slush (750ml)",
    category: "cold",
    price: 65,
    description:
      "Refreshing icy mango slush — sweet, tangy and made for sunny afternoons.",
    tags: ["Cold", "Fruity"],
    badge: "Popular",
    calories: 180,
    image: COLD_DRINK,
  },
  {
    id: "slush-lemon",
    name: "Lemon Slush (750ml)",
    category: "cold",
    price: 65,
    description:
      "Zesty lemon slush with a touch of mint — bright, sharp and cooling.",
    tags: ["Cold", "Citrus"],
    calories: 160,
    image: COLD_DRINK,
  },
  {
    id: "shake-mango",
    name: "Mango Milkshake",
    category: "cold",
    price: 125,
    description:
      "Thick, creamy milkshake blended from frozen mangoes and full-cream milk.",
    tags: ["Cold", "Creamy"],
    calories: 320,
    image: COLD_DRINK,
  },
  {
    id: "shake-strawberry",
    name: "Strawberry Milkshake",
    category: "cold",
    price: 125,
    description:
      "Sweet strawberry shake whipped to a velvety finish — pink, fresh and rich.",
    tags: ["Cold", "Creamy"],
    calories: 310,
    image: COLD_DRINK,
  },
  {
    id: "shake-banana",
    name: "Banana Milkshake",
    category: "cold",
    price: 125,
    description:
      "Fresh banana blended with chilled milk — naturally sweet and filling.",
    tags: ["Cold", "Creamy"],
    calories: 330,
    image: COLD_DRINK,
  },
  {
    id: "lassi-regular",
    name: "Lassi (Regular)",
    category: "cold",
    price: 125,
    description:
      "Traditional yogurt lassi — cool, lightly sweet and perfectly thick.",
    tags: ["Cold", "Traditional"],
    calories: 220,
    image: MILKY,
  },
  {
    id: "lassi-flavored",
    name: "Lassi (Flavored)",
    category: "cold",
    price: 125,
    description:
      "Yogurt lassi blended with seasonal fruit — choose mango, strawberry or rose.",
    tags: ["Cold", "Fruity"],
    calories: 250,
    image: MILKY,
  },
  {
    id: "burger-patty",
    name: "Beef Patty Burger",
    category: "food",
    price: 250,
    description:
      "Juicy beef patty in a soft bun with house spreads, lettuce and pickles.",
    tags: ["Hot", "Savoury"],
    badge: "Bestseller",
    calories: 540,
    image: HEARTY,
  },
  {
    id: "burger-anda-shami",
    name: "Anda Shami Burger",
    category: "food",
    price: 200,
    description:
      "Desi-style egg and shami kebab burger with chutney — a Karachi classic.",
    tags: ["Hot", "Spicy"],
    calories: 480,
    image: HEARTY,
  },
  {
    id: "sandwich-tuna",
    name: "Tuna Sandwich",
    category: "food",
    price: 200,
    description:
      "Flaked tuna with mayo, dill and crunchy onion in toasted bread.",
    tags: ["Cold", "Savoury"],
    calories: 380,
    image: HEARTY,
  },
  {
    id: "sandwich-egg",
    name: "Egg Sandwich",
    category: "food",
    price: 200,
    description:
      "Soft-boiled egg salad with herbs and pepper between buttery slices.",
    tags: ["Cold", "Savoury"],
    calories: 360,
    image: HEARTY,
  },
  {
    id: "sandwich-chicken",
    name: "Chicken Sandwich",
    category: "food",
    price: 200,
    description:
      "Spiced shredded chicken with mayo, mustard and crisp lettuce.",
    tags: ["Hot", "Savoury"],
    calories: 420,
    image: HEARTY,
  },
  {
    id: "sandwich-beef",
    name: "Hunter Beef Sandwich",
    category: "food",
    price: 200,
    description:
      "Slow-cured hunter beef with mustard butter and pickled onion.",
    tags: ["Hot", "Savoury"],
    calories: 460,
    image: HEARTY,
  },
  {
    id: "rabri-kheer",
    name: "Rabri Kheer",
    category: "food",
    price: 350,
    description:
      "Slow-cooked rice pudding topped with thickened rabri, pistachios and cardamom.",
    tags: ["Sweet", "Cold"],
    badge: "Popular",
    calories: 480,
    image: MILKY,
  },
  {
    id: "dahi-bhala",
    name: "Dahi Bhala",
    category: "snacks",
    price: 150,
    description:
      "Soft lentil dumplings in chilled yogurt with tamarind, sev and coriander.",
    tags: ["Tangy", "Cold"],
    calories: 320,
    image: CHAAT,
  },
  {
    id: "chana-chaat",
    name: "Chana Chaat",
    category: "snacks",
    price: 125,
    description:
      "Spiced chickpea chaat with onion, tomato, lemon and chaat masala.",
    tags: ["Tangy", "Spicy"],
    badge: "Bestseller",
    calories: 280,
    image: CHAAT,
  },
  {
    id: "patties",
    name: "Chicken Patties",
    category: "snacks",
    price: 85,
    description:
      "Flaky pastry filled with seasoned chicken — golden, hot and savoury.",
    tags: ["Hot", "Savoury"],
    calories: 260,
    image: CHAAT,
  },
  {
    id: "samosa",
    name: "Samosa",
    category: "snacks",
    price: 75,
    description:
      "Crisp pastry triangle with spiced potato filling, served with chutney.",
    tags: ["Hot", "Spicy"],
    calories: 210,
    image: CHAAT,
  },
  {
    id: "pastry",
    name: "Pastry",
    category: "snacks",
    price: 80,
    description:
      "Soft sponge pastry topped with fresh cream and seasonal fruit.",
    tags: ["Sweet", "Cold"],
    calories: 290,
    image: BAKED,
  },
  {
    id: "cake",
    name: "Cake of the Day",
    category: "snacks",
    price: 80,
    description:
      "A daily-baked slice from the counter — ask your barista what's fresh.",
    tags: ["Sweet"],
    calories: 310,
    image: BAKED,
  },
  {
    id: "meal-biryani",
    name: "Biryani",
    category: "food",
    price: 350,
    description:
      "Aromatic basmati biryani with tender meat, layered with saffron and spices.",
    tags: ["Hot", "Spicy"],
    badge: "Popular",
    calories: 720,
    image: HEARTY,
  },
  {
    id: "meal-nihari",
    name: "Nihari",
    category: "food",
    price: 350,
    description:
      "Slow-cooked beef stew finished with ginger, chilli and fresh coriander.",
    tags: ["Hot", "Spicy"],
    calories: 680,
    image: HEARTY,
  },
  {
    id: "meal-kabli-pulao",
    name: "Kabli Pulao",
    category: "food",
    price: 350,
    description:
      "Fragrant rice pilaf with caramelised carrots, raisins and tender beef.",
    tags: ["Hot", "Sweet-Savoury"],
    calories: 700,
    image: HEARTY,
  },
  {
    id: "meal-chicken-karahi",
    name: "Chicken Karahi",
    category: "food",
    price: 350,
    description:
      "Wok-cooked chicken karahi with tomatoes, green chilli and ginger.",
    tags: ["Hot", "Spicy"],
    calories: 640,
    image: HEARTY,
  },
  {
    id: "meal-daal-anda",
    name: "Daal Anda",
    category: "food",
    price: 350,
    description:
      "Comforting yellow daal topped with boiled egg, tarka and crisp onion.",
    tags: ["Hot", "Comfort"],
    calories: 580,
    image: HEARTY,
  },
  {
    id: "meal-haleem-kebab",
    name: "Haleem with Kebab",
    category: "food",
    price: 350,
    description:
      "Slow-cooked wheat and meat haleem served with a smoky shami kebab.",
    tags: ["Hot", "Hearty"],
    calories: 720,
    image: HEARTY,
  },
  {
    id: "meal-manchurian",
    name: "Chicken Manchurian",
    category: "food",
    price: 350,
    description:
      "Indo-Chinese chicken in a sweet and tangy soy-chilli sauce, served with rice.",
    tags: ["Hot", "Tangy"],
    calories: 660,
    image: HEARTY,
  },
];
