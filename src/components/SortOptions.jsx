// src/components/SortOptions.jsx
import { useState } from "react";
import { ChevronDown, ArrowUpDown } from "lucide-react";
import useSearchStore from "../store/search";

export default function SortOptions() {
  const [isOpen, setIsOpen] = useState(false);
  const { sortBy, setSortBy } = useSearchStore();
  
  const sortOptions = [
    { value: "relevance", label: "Relevancia" },
    { value: "price_asc", label: "Precio: Menor a Mayor" },
    { value: "price_desc", label: "Precio: Mayor a Menor" },
    { value: "rating", label: "Mejor Calificados" },
    { value: "name_asc", label: "Nombre: A-Z" },
    { value: "name_desc", label: "Nombre: Z-A" },
    { value: "newest", label: "Más Nuevos" },
    { value: "bestsellers", label: "Más Vendidos" }
  ];
  
  const getCurrentSortLabel = () => {
    return sortOptions.find(option => option.value === sortBy)?.label || "Ordenar por";
  };
  
  const handleSortSelect = (value) => {
    setSortBy(value);
    setIsOpen(false);
  };
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition text-sm"
      >
        <ArrowUpDown size={16} />
        <span>{getCurrentSortLabel()}</span>
        <ChevronDown size={16} className={isOpen ? "transform rotate-180" : ""} />
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-gray-300 rounded-lg shadow-lg z-30">
          {sortOptions.map(option => (
            <button
              key={option.value}
              onClick={() => handleSortSelect(option.value)}
              className={`w-full text-left px-4 py-2 hover:bg-gray-100 text-sm ${
                sortBy === option.value ? "bg-sky-50 text-sky-600" : ""
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}