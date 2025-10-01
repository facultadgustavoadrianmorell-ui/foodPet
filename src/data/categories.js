// src/data/categories.js
export const categories = [
  {
    name: "Perros",
    slug: "perros",
    subcategories: [
      { name: "Alimentos", slug: "alimentos", icon: "🍖" },
      { name: "Accesorios", slug: "accesorios", icon: "🦴" },
      { name: "Juguetes", slug: "juguetes", icon: "🎾" },
    ],
  },
  {
    name: "Gatos",
    slug: "gatos",
    subcategories: [
      { name: "Alimentos", slug: "alimentos", icon: "🥩" },
      { name: "Accesorios", slug: "accesorios", icon: "🐾" },
      { name: "Rascadores", slug: "rascadores", icon: "🛋️" },
    ],
  },
  {
    name: "Ofertas",
    slug: "ofertas",
    subcategories: [], // sin subcategorías
    icon: "🔥",
  },
];
