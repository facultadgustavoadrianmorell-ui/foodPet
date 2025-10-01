// src/components/SearchBar.jsx - ACTUALIZADO
import { useState } from "react";
import { Search, X } from "lucide-react";
import productService from "../services/productService";

export default function SearchBar({ onSearch, placeholder = "Buscar productos..." }) {
  const [query, setQuery] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (query.trim()) {
      try {
        const results = await productService.searchProducts(query.trim());
        onSearch(query.trim(), results);
      } catch (error) {
        console.error('Error searching products:', error);
        onSearch(query.trim(), []);
      }
    } else {
      onSearch("", []);
    }
  };

  const handleClear = () => {
    setQuery("");
    onSearch("", []);
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        )}
      </div>
    </form>
  );
}