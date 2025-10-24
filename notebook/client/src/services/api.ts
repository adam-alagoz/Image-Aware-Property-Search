export type AnalysisResult = {
  listing_id: number | string;
  room_type: string;
  features: string[];
  confidence: number;
  caption: string;
  imageUrl: string;
};

const API_URL = "http://localhost:4000";

export async function analyzeImage(imageUrl: string): Promise<AnalysisResult> {
  const res = await fetch(`${API_URL}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || "Failed to analyze");
  }
  return res.json();
}

export async function resetBackend(): Promise<void> {
  await fetch(`${API_URL}/api/reset`, { method: "POST" });
}
