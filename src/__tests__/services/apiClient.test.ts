import { ApiCore } from "@core/api.core";
import { ApiError } from "@errors/api.error";

class TestClient extends ApiCore {
  ping() {
    return this.get<{ ok: boolean }>("/ping");
  }

  create(body: { name: string }) {
    return this.post<{ id: string }>("/items", body);
  }
}

describe("ApiCore", () => {
  const client = new TestClient();

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("performs a GET request and returns parsed JSON", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });

    const result = await client.ping();

    expect(result).toEqual({ ok: true });
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/ping"),
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("sends a JSON body on POST requests", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "1" }),
    });

    await client.create({ name: "sample" });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/items"),
      expect.objectContaining({ method: "POST", body: JSON.stringify({ name: "sample" }) }),
    );
  });

  it("throws an ApiError with the response status on failure", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
      text: async () => "Not Found",
    });

    await expect(client.ping()).rejects.toBeInstanceOf(ApiError);
    await expect(client.ping()).rejects.toMatchObject({ status: 404, message: "Not Found" });
  });
});
