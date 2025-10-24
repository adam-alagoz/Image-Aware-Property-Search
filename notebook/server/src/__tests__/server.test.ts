import request from "supertest";
import app from "../server";

describe("Backend API", () => {
  it("GET / should return OK", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Server is running");
  });

  it("POST /api/analyze invalid URL", async () => {
    const res = await request(app)
      .post("/api/analyze")
      .send({ imageUrl: "abc" });
    expect(res.status).toBe(400);
  });

  it("POST /api/reset should clear memory", async () => {
    const res = await request(app).post("/api/reset");
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
});
