# 🏡 Design Summary – Image-Aware Property Search

## 🎯 Goal

The goal is to build a **minimal end-to-end system** that can extract meaningful, searchable information from property photos — for example:  
_"modern kitchen with island"_, _"Victorian façade"_, or _"living room with fireplace"_.

This demo focuses on reasoning, clarity, and scalability rather than a full production pipeline.

---

## 🧩 1. Image Ingestion & Processing

- **User input:** The user pastes an image URL (e.g. from Rightmove or Zoopla).
- **Flow:**
  1. The frontend sends the URL to the backend via `/api/analyze`.
  2. The backend uses **Xenova’s Transformers.js** to:
     - Generate a **caption** using `vit-gpt2-image-captioning`
     - Extract **features/tags** with `clip-vit-base-patch16`
  3. A simple rule-based function (`guessRoomType`) determines the likely room type.
  4. The output is a small JSON record:
     ```json
     {
       "listing_id": "L001",
       "room_type": "kitchen",
       "features": ["island", "bifold_doors"],
       "confidence": 0.87,
       "caption": "modern kitchen with island"
     }
     ```
- **Search:** Results can be searched locally by tag or keyword.

---

## 🧠 2. Model Choice and Hosting

**Chosen:** `Xenova/vit-gpt2-image-captioning` + `Xenova/clip-vit-base-patch16`  
**Reason:** Fully local inference with no external API dependency.

**Why Xenova (Transformers.js)**
| Factor | Xenova | OpenAI/HuggingFace API |
|---------------------------------------------------------------------|
| 💰 Cost | $0 local inference | $5–7K/month for 500K images|
| 🔒 Privacy | 100% local (GDPR-safe) | Data leaves EU/UK |
| ⚡ Latency | 50–100ms local | 300–500ms network latency |
| ⚙️ Complexity | Node.js-native | Requires API setup & tokens |

> Trade-off: ~15–20% lower accuracy vs OpenAI Vision, but acceptable for prototyping.  
> First load is slower (model download ~500MB), but cached afterward.

**Hybrid path (explicit):**

> For scalability and cost optimisation, I would later migrate this inference layer to a **local containerised model using Xenova’s Transformers** _or/and_ **OpenAI’s vision endpoint** — depending on latency and accuracy trade‑offs.

---

## 🗄️ 3. Feature Storage & Search

For simplicity, the demo keeps results **in-memory** on the backend.  
In production:

- Store results in a **PostgreSQL** or **OpenSearch** index.
- Use **pgvector** for semantic search on image embeddings.
- Index: `listing_id`, `room_type`, `features`, `embedding`.

---

## ☁️ 4. Deployment on AWS (Scalable Design)

If deployed to AWS:

| Component          | AWS Service                              | Purpose                          |
| ------------------ | ---------------------------------------- | -------------------------------- |
| 🧠 Model inference | **ECS (Fargate)** or **Lambda (Docker)** | Run captioning and CLIP models   |
| 🗂️ Image storage   | **S3**                                   | Store property images            |
| 🧾 Metadata DB     | **RDS (PostgreSQL)**                     | Store JSON metadata + embeddings |
| 🔄 Queueing        | **SQS**                                  | Batch image processing           |
| 📊 Monitoring      | **CloudWatch**                           | Track cost, latency, and errors  |

**Simple Deploy & Scale on AWS architecture:**

React (S3 + CloudFront)
│
▼
API Gateway → Express API (Lambda/ECS)
│
▼
SQS (jobs: {listing_id, image_url})
│
▼
Inference Workers (Lambda+EFS or ECS)

- Xenova caption + CLIP
- write results
  │
  ▼
  DynamoDB / PostgreSQL OpenSearch (text+vector)
  │ │
  └────────────► CloudWatch ◄┘ (metrics, logs, alarms)

---

## 💰 5. Estimated Cost (500K images/month)

| Item                     | Cost per 1K images     | Monthly total      |
| ------------------------ | ---------------------- | ------------------ |
| OpenAI Vision (est.)     | ~$10                   | ~$5,000–7,000      |
| HuggingFace API          | ~$2                    | ~$1,000            |
| **Xenova Local (ECS)**   | ~$0.025 (compute only) | **~$12–15**        |
| S3 Storage (100GB)       | —                      | ~$2                |
| CloudWatch, misc.        | —                      | ~$1                |
| **Total (Xenova setup)** | —                      | **≈ $15–20/month** |

---

## 🔐 6. Data Privacy & Reprocessing

- All processing happens locally or within the controlled AWS environment.
- No external APIs used → **GDPR compliant**.
- Reprocessing handled by re-triggering from S3 or SQS queue.

---

## 🚀 7. Minimal Demo Overview

- **Frontend (React + TS + Tailwind):**

  - Paste URL → **Analyze**.
  - Shows JSON results (room_type, features, confidence, caption).
  - **Built‑in search** (text/tag) over local results.
  - **Reset / Clear** actions.

- **Backend (Node + Express + TS):**
  - Endpoints: `POST /api/analyze`, `POST /api/reset`.
  - Xenova **caption** + **CLIP zero‑shot**.
  - In‑memory store (demo) — DB‑ready model shape.

This already satisfies “Mini Demo (local)” and demonstrates the end‑to‑end flow.
Example:

```json
[
  {
    "listing_id": "L001",
    "room_type": "living_room",
    "features": ["sofa", "fireplace", "tv_unit"],
    "confidence": 0.91
  }
]
```

## One‑glance diagram

```
User → React (S3+CloudFront)
            │
            ▼
     API Gateway → Express (Lambda/ECS)
            │
            ▼
           SQS  →  Inference (Xenova caption + CLIP)
            │              │
            ▼              ▼
        DynamoDB        OpenSearch
            │              │
            └──────► CloudWatch ◄──────┘
```

**TL;DR:** Minimal, local, privacy‑friendly prototype now; clean AWS path with S3/SQS/Lambda/OpenSearch later; realistic costs and trade‑offs documented; React includes search today and can evolve to server‑side search when we persist results.
