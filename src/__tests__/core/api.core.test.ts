import { request } from "@core/api.core";
import { ApiError } from "@errors/api.error";
import type { IApiConfig } from "@shared/core/requestInit.types";

const config: IApiConfig = {
  baseUrl: "https://api.test",
  endpoints: {
    get: {
      items: "/items",
      itemById: "/items/:id",
    },
    post: {
      items: "/items",
    },
  },
};

describe("request", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it("resolves the endpoint into baseUrl + path and defaults to JSON headers", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: true }) });

    await request(config, "get", "items");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.test/items",
      expect.objectContaining({
        method: "get",
        headers: { "Content-Type": "application/json", "Accept-Language": "es" },
      })
    );
  });

  it("substitutes path params when isQueryString is set", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({}) });

    await request(config, "get", "itemById", { isQueryString: true, params: { id: "42" } });

    expect(fetchMock).toHaveBeenCalledWith("https://api.test/items/42", expect.anything());
  });

  it("JSON-stringifies params into the body when not a query string", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 201, json: async () => ({}) });

    await request(config, "post", "items", { params: { name: "widget" } });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.test/items",
      expect.objectContaining({ body: JSON.stringify({ name: "widget" }) })
    );
  });

  it("merges custom headers on top of the defaults", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({}) });

    await request(config, "get", "items", { headers: { Authorization: "Bearer token" } });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.test/items",
      expect.objectContaining({
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": "es",
          Authorization: "Bearer token",
        },
      })
    );
  });

  it("returns undefined for a 204 response without reading the body", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 204 });

    await expect(request(config, "get", "items")).resolves.toBeUndefined();
  });

  it("returns the parsed JSON body on success", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ id: 1 }) });

    await expect(request(config, "get", "items")).resolves.toEqual({ id: 1 });
  });

  it("throws an ApiError with the response status and body text on failure", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: "Not Found",
      text: async () => "item not found",
    });

    await expect(request(config, "get", "items")).rejects.toEqual(new ApiError("item not found", 404));
  });

  it("falls back to statusText when the error body can't be read", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      text: async () => {
        throw new Error("stream already read");
      },
    });

    await expect(request(config, "get", "items")).rejects.toEqual(new ApiError("Internal Server Error", 500));
  });

  it("throws when the endpoint key isn't registered", async () => {
    await expect(request(config, "delete", "items")).rejects.toThrow('No endpoint registered for "delete.items"');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
