import { http, HttpResponse } from "msw";

export const handlers = [
  // Mock login endpoint
  http.post("/api/auth/login", async ({ request }) => {
    const body = await request.json();

    return HttpResponse.json({
      user: {
        id: "1",
        name: "Test User",
        email: body.email,
      },
      token: "mock-jwt-token",
    });
  }),

  // Mock register endpoint
  http.post("/api/auth/register", async ({ request }) => {
    const body = await request.json();

    return HttpResponse.json({
      user: {
        id: "1",
        name: body.name,
        email: body.email,
      },
      token: "mock-jwt-token",
    });
  }),
];
