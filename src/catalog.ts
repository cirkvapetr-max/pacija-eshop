// Fáze 1: katalog je zatím napevno v kódu (ukázková data).
// Fáze 2 ho nahradí databáze D1 (db/schema.sql) a administrace.

export type Badge = "novinka" | "rucni-vyroba" | "tip-na-darek" | "doprodej";
export type Origin = "vlastni-design" | "vlastni-vyroba" | "vlastni-znacka" | "tvurkyne";

export interface Subcollection {
  slug: string;
  name: string;
  color: string;
  icon: "hat" | "tree" | "cup" | "heart" | "pumpkin" | "flower" | "sun" | "leaf";
}

export interface Product {
  slug: string;
  name: string;
  priceCzk: number;
  subcollection: string;
  brand: string;
  origin: Origin;
  badge?: Badge;
  colors: string[];
  sizes?: string[];
  illustration: "tee" | "scarf" | "mug" | "devil";
  bg: string;
}

export interface Collection {
  slug: string;
  season: "zima" | "jaro" | "leto" | "podzim";
  year: number;
  label: string;
  headline: string;
  subline: string;
  topBar: string;
  subcollections: Subcollection[];
  products: Product[];
}

export const activeCollection: Collection = {
  slug: "zima-2026",
  season: "zima",
  year: 2026,
  label: "ZIMNÍ KOLEKCE 2026",
  headline: "Zima, na kterou se děti těší",
  subline: "Oblečení s vlastními obrázky, ručně šité šátky a chytré drobnosti na Mikuláše i Vánoce.",
  topBar: "❄ Ukázková verze e-shopu · obsah a ceny jsou zatím jen ilustrační",
  subcollections: [
    { slug: "mikulas-a-cert", name: "Mikuláš a čert", color: "#E58B6B", icon: "hat" },
    { slug: "vanoce", name: "Vánoce", color: "#2E7D3A", icon: "tree" },
    { slug: "vychytavky", name: "Vychytávky do domácnosti", color: "#9CCB8A", icon: "cup" },
    { slug: "rucni-vyroba", name: "Ruční výroba", color: "#F2CF6B", icon: "heart" },
  ],
  products: [
    { slug: "tricko-snehulak", name: "Tričko Sněhulák", priceCzk: 349, subcollection: "vanoce", brand: "Pacija", origin: "vlastni-design", badge: "novinka", colors: ["#4E8F5A", "#E58B6B", "#2E7D3A"], sizes: ["98", "110", "122", "134"], illustration: "tee", bg: "#EEF6EA" },
    { slug: "satek-vlocka", name: "Šátek Vločka", priceCzk: 290, subcollection: "rucni-vyroba", brand: "Tvůrkyně", origin: "tvurkyne", badge: "rucni-vyroba", colors: ["#E58B6B", "#F2CF6B"], illustration: "scarf", bg: "#F7E6DB" },
    { slug: "hrnek-stromecek", name: "Hrnek Stromeček", priceCzk: 199, subcollection: "vychytavky", brand: "Pacija", origin: "vlastni-znacka", badge: "tip-na-darek", colors: ["#FFFFFF", "#1F3A24"], illustration: "mug", bg: "#E6F3DF" },
    { slug: "mikina-certik", name: "Mikina Čertík", priceCzk: 549, subcollection: "mikulas-a-cert", brand: "Pacija", origin: "vlastni-design", badge: "doprodej", colors: ["#C8553D", "#1F3A24"], sizes: ["104", "116", "128"], illustration: "devil", bg: "#FFF4D6" },
  ],
};
