import { get, set } from "idb-keyval";
import { create } from "zustand";
export const categories = [
  "Medicines",
  "Healthcare Essentials",
  "Personal Care",
  "Medical Devices",
];
export const steps = [
    "Order Received",
    "Under Review",
    "Confirmed",
    "Packed",
    "Out for Delivery",
    "Delivered",
  ],
  statuses = [
    "Submitted",
    "Under Review",
    "Clarification Required",
    "Approved",
    "Rejected",
    "Completed",
  ];
export const sections = [
  "Shop by Category",
  "Featured Healthcare Products",
  "Upload Prescription",
  "Eligible Offers",
  "Medical Devices",
  "Family Healthcare",
  "How It Works",
  "Why Choose Us",
  "Customer Reviews",
  "Health Articles",
  "Store Location",
  "Frequently Asked Questions",
];
export const articles = [
  "Reading a product label",
  "Keeping a purchase record",
  "Preparing for a pharmacy visit",
  "Comparing pack sizes",
  "Understanding your invoice",
  "Organising family orders",
];
export const answers = [
  "Find the manufacturer, batch number and expiry date on the packaging. Compare the product name and pack size with your receipt.",
  "Save invoices by month and note who placed each order. Your dashboard includes a downloadable copy of each invoice.",
  "Write down your questions in advance. Keep a list of products you want to discuss with the pharmacist.",
  "Check whether a pack lists individual pieces, weight or volume. Compare prices using the same unit.",
  "Review the item quantities, discounts, tax and delivery lines. Include your order number when asking about discrepancies.",
  "Choose the correct delivery address before checkout and keep separate records for each family member.",
];
const names = [
  "Avenor",
  "Lumera",
  "Nivora",
  "Calyra",
  "Zenvia",
  "Aroven",
  "Meriva",
  "Oryla",
  "Velora",
  "Alvion",
  "Trevon",
  "Sovira",
  "Delora",
  "Invero",
  "Arvella",
];
export const date = (ago = 0) =>
  new Date(Date.now() - ago * 86400000).toLocaleDateString("sv-SE");
export function seed() {
  const products = Array.from({ length: 60 }, (_, i) => {
    const k = i % 4,
      j = i >> 2,
      price = 89 + i * 31;
    return {
      id: i + 1,
      name: [
        names[j] + " Tablets",
        [
          "Daily Multivitamin",
          "Omega Pearls",
          "Mineral Blend",
          "Vitamin C",
          "Calcium Plus",
        ][j % 5],
        [
          "Rose Face Wash",
          "Body Lotion",
          "Daily Cleanser",
          "Hand Cream",
          "Soft Shampoo",
        ][j % 5],
        [
          "BP Monitor",
          "Digital Thermometer",
          "Pulse Oximeter",
          "Weighing Scale",
          "Steam Inhaler",
        ][j % 5],
      ][k],
      category: categories[k],
      brand: ["Asterly", "VitaNest", "Carewell", "Purevia", "Novelle"][
        Math.floor(j / 5) + (k % 3)
      ],
      pack: ["10 tablets", "30 capsules", "150 ml", "1 unit"][k],
      price,
      mrp: price + 60,
      image: "/" + (j % 5 ? 4 + (3 - k) * 4 + (j % 5) - 1 : k) + ".webp",
      manufacturer: "Asterly Labs India",
      description:
        "Part of our " +
        categories[k].toLowerCase() +
        " collection. Illustrative packaging for the pharmacy demo.",
      rx: k === 0,
      available: i % 17 !== 16,
      featured: i < 4,
      archived: false,
    };
  });
  const customers = Array.from({ length: 20 }, (_, i) => ({
    name:
      ["Asha Mehta", "Rohan Shah", "Anita Rao", "Kiran Singh", "Neha Kapoor"][
        i % 5
      ] +
      " " +
      (i + 1),
    email: "demo" + i + "@example.com",
    mobile: "00000000" + String(i).padStart(2, "0"),
    date: date(i),
  }));
  return {
    products,
    customers,
    categories: [...categories],
    orders: Array.from({ length: 30 }, (_, i) => {
      let p = products[1 + (i % 12)];
      if (p.rx) p = products[1];
      return {
        id: "MC" + (1050 - i),
        customer: i % 20,
        date: date(i >> 1),
        items: [{ ...p, qty: 1 }],
        total: p.price,
        status: steps[i % 6],
        address: "Store pickup",
        payment: "Cash",
      };
    }),
    requests: Array.from({ length: 10 }, (_, i) => ({
      id: "RX" + i,
      customer: i,
      name: customers[i].name,
      product: 1,
      status: statuses[i % 6],
      notes: "Synthetic request",
      quote: 89,
      sample: true,
    })),
    tickets: Array.from({ length: 15 }, (_, i) => ({
      ...customers[i],
      customer: i,
      product: products[i].name,
      message: "Please confirm availability",
      status: "New",
      notes: "",
      followUp: "",
    })),
    coupons: [5, 10, 12, 15, 20].map((percent) => ({
      code: "CARE" + percent,
      percent,
    })),
    reviews: [
      {
        name: "Asha",
        text: "I booked a pickup and my order was ready when I arrived.",
      },
      {
        name: "Rohan",
        text: "I could follow every step of the prescription review.",
      },
    ],
    settings: {
      store: "MediCare",
      logo: "",
      banner: "Free delivery on orders above ₹499",
      accent: "#65f2cb",
      background: "#061f29",
      phone: "0000000000",
      whatsapp: "0000000000",
      address: "12 Lake Road, Pune 411001",
      hours: "9 am – 9 pm daily",
      about:
        "A neighbourhood pharmacy in Pune, serving families online and in store.",
      faq: "Can I collect an order? | Yes, select store pickup during checkout.\nAre payments real? | All transactions are simulated.",
      delivery: 49,
    },
    hidden: [],
    user: 0,
    logged: false,
    profiles: {},
    pin: "411001",
    recent: [],
    language: "EN",
  };
}
export const uid = () => crypto.randomUUID().slice(0, 8).toUpperCase();
const channel = new BroadcastChannel("medicare");
export const useDB = create<any>(() => ({}));
export async function load() {
  useDB.setState((await get("demo")) || seed(), true);
}
channel.onmessage = load;
export function save(change: any) {
  const db = { ...useDB.getState(), ...change };
  useDB.setState(db, true);
  set("demo", db).then(() => channel.postMessage(1));
}
