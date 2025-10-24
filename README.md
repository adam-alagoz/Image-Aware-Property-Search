# 🏡 Image-Aware Property Search — Mini Demo

This is a **minimal end-to-end prototype** that extracts and searches useful information from property listing images.  
It demonstrates how image captioning and visual feature extraction can power property search based on what’s visible in photos.

---

## 🚀 How to Run Your Demo Locally

### 1. Clone the demo project folder and install dependencies

````bash
git clone https://github.com/adam-alagoz/Image-Aware-Property-Search

```bash
cd image-property-demo
cd notebook
````

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 2. Start the backend (Node.js + Xenova Transformers)

```bash
cd server
npm run dev
```

Backend runs at **http://localhost:4000**  
Uses:

- **Xenova/vit-gpt2-image-captioning** for captions.
- **Xenova/clip-vit-base-patch16** for feature extraction.
- Fully local inference (no API key, $0 cost).

### 3. Start the frontend (React + TypeScript + Tailwind)

```bash
cd ../client
npm run dev
```

Frontend runs at **http://localhost:5173**.  
You can:

- Paste 3–5 image URLs from property sites.
- Click **Analyze** to extract room type, features, and confidence.
- Use **Search** for text or tag filtering.
- Use **Reset** or **Clear Results** as needed.

---

### 4. For testing

```bash
cd server
npm test
```

or

```bash
cd ../client
npm test
```

## 🧠 Key Design Decisions

- **Architecture:** Full-stack (React + Node.js) with clear separation of frontend, backend, and services.
- **Model Choice:** Used **Xenova Transformers.js** for offline inference (no API key, $0 cost, GDPR-safe).
- **Privacy:** All images processed locally; no data leaves the environment.

  **FOR SCABILITY**
  **Migration:**In production, this Local Demo could be migrated to an **ECS/Fargate container** or **OpenAI Vision API** for faster inference.

- **Storage:** In-memory JSON results for demo; would move to **pgvector** or **OpenSearch** for vector-based semantic search.
- **AWS Scaling:** S3 (storage), SQS (queue), Lambda/ECS (compute), DynamoDB/OpenSearch (metadata), CloudWatch (monitoring).
- **Cost Efficiency:** Estimated ~$40–55/month for CPU Lambda or ~$400–450/month GPU ECS setup for 500k images/month.

---

## 🔮 What I’d Do Next (If I Had More Time)

- 🧩 Add more alternatives models **(hybrid model = local + API Key)** like OpenAI Visio, Salesforce BLIP2 or Huggingface Api or more research.
- 📷 Add **manual image upload (hybrid input)** support.
- 🔒 Add **authentication & rate limiting** caching, and error monitoring for production environments.
- 🧠 More feature labels for better unknown details
- 🎨 More styling

---

💡 _This demo focuses on reasoning, scalability, and minimal setup — a realistic and practical approach for a take-home challenge._
