import React from "react";
import type { AnalysisResult } from "../services/api";

type Props = {
  result: AnalysisResult;
};

const ResultCard: React.FC<Props> = ({ result }) => {
  return (
    <div className="border border-gray-200 bg-white rounded-lg shadow p-3 text-left">
      {result.imageUrl && (
        <img
          src={result.imageUrl}
          alt="property"
          className="rounded-md mb-2 w-full h-48 object-cover"
        />
      )}
      <p>
        <strong>Room:</strong> {result.room_type || "unknown"}
      </p>
      <p>
        <strong>Features:</strong>{" "}
        {result.features?.length ? result.features.join(", ") : "generic_room"}
      </p>
      <p>
        <strong>Confidence:</strong> {result.confidence?.toFixed(2) || "-"}
      </p>
      <p>
        <strong>Caption:</strong> {result.caption || "-"}
      </p>
    </div>
  );
};

export default ResultCard;
