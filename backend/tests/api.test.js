jest.mock("../src/controllers/electricityBillController", () => ({
  uploadElectricityBill: jest.fn((req, res) =>
    res.status(501).json({
      success: false,
      message: "Mocked during automated testing",
    })
  ),
}));

const request = require("supertest");
const app = require("../src/server");

describe("SRK Solar API Tests", () => {
  test("GET / should return HTTP 200", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Welcome to SRK Solar API!");
  });

  test("GET /api/health should return HTTP 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("Operational");
  });

  test("Unknown endpoint should return HTTP 404", async () => {
    const response = await request(app).get("/api/invalid-endpoint");

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("Login without credentials should return HTTP 400", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("Protected profile should reject missing token with HTTP 401", async () => {
    const response = await request(app).get("/api/auth/profile");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("Login rate limiter should block excessive attempts", async () => {
    const requests = [];

    for (let i = 0; i < 11; i++) {
      requests.push(
        request(app).post("/api/auth/login").send({})
      );
    }

    const responses = await Promise.all(requests);

    expect(responses[10].statusCode).toBe(429);
    expect(responses[10].body.success).toBe(false);
  });
});