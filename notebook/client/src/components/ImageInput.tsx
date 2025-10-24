import React from "react";

type Props = {
  imageUrl: string;
  setImageUrl: React.Dispatch<React.SetStateAction<string>>;
  onAnalyze: () => Promise<void> | void;
  loading?: boolean;
};

const ImageInput: React.FC<Props> = ({
  imageUrl,
  setImageUrl,
  onAnalyze,
  loading,
}) => {
  return (
    <div className="bg-white shadow p-4 rounded-lg space-y-3">
      <input
        type="text"
        placeholder="Paste image URL (https://...)"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        className="w-full border border-gray-300 rounded-md p-2"
      />
      <button
        onClick={onAnalyze}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-60"
      >
        {loading ? "Analyzing..." : "Analyze"}
      </button>
    </div>
  );
};

export default ImageInput;
