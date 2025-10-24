import React, { useState, useEffect } from "react";
import ImageInput from "./components/ImageInput";
import ResultCard from "./components/ResultCard";
import Loader from "./components/Loader";
import {
  analyzeImage,
  resetBackend,
  type AnalysisResult,
} from "./services/api";

const App: React.FC = () => {
  const [imageUrl, setImageUrl] = useState("");
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const handleAnalyze = async () => {
    if (!imageUrl.trim()) return;
    if (results.some((r) => r.imageUrl === imageUrl)) {
      setError("This image was already analyzed.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await analyzeImage(imageUrl);
      setResults((prev) => [data, ...prev]);
      setImageUrl("");
    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    await resetBackend();
    setResults([]);
    setError("");
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setActiveSearch(search.trim().toLowerCase());
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const filteredResults = results.filter((r) => {
    if (!activeSearch) return true;
    const haystack = [r.room_type, ...(r.features || []), r.caption]
      .join(" ")
      .toLowerCase();
    return haystack.includes(activeSearch);
  });

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">
        🏡 Property Image Analysis
      </h1>

      <div className="max-w-2xl mx-auto">
        <ImageInput
          imageUrl={imageUrl}
          setImageUrl={setImageUrl}
          onAnalyze={handleAnalyze}
          loading={loading}
        />

        <div className="flex items-center mt-4 space-x-2">
          <input
            type="text"
            placeholder="Search (e.g. kitchen, balcony, sofa)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-grow border border-gray-300 rounded-md p-2"
          />
          <button
            onClick={() => setActiveSearch(search.trim().toLowerCase())}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Search
          </button>
        </div>

        {error && (
          <p className="text-red-600 bg-red-100 p-2 rounded-md mt-2 text-center">
            {error}
          </p>
        )}

        {loading && <Loader />}

        <div className="flex justify-center mt-4 space-x-4">
          <button
            onClick={handleReset}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md"
          >
            Reset
          </button>
          <button
            onClick={() => {
              setSearch("");
              setActiveSearch("");
            }}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md"
          >
            Clear Search
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <p className="text-center text-gray-500">Loading results...</p>
          ) : filteredResults.length > 0 ? (
            filteredResults.map((r) => (
              <ResultCard key={r.listing_id} result={r} />
            ))
          ) : (
            <p className="text-center text-gray-500">No results found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
