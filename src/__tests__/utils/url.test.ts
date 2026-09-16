import { API_CONFIG_MOCK } from "@mocks/utils/apiConfig.mock";
import { getEndpointUrl, urlWithParams } from "@utils/url.util";

describe("urlWithParams", () => {
  const cases: {
    name: string;
    template: string;
    params?: Record<string, string | number | boolean>;
    expected: string;
  }[] = [
    { name: "returns the template unchanged without params", template: "/items/:id", expected: "/items/:id" },
    { name: "replaces a named placeholder", template: "/items/:id", params: { id: 7 }, expected: "/items/7" },
    {
      name: "leaves a placeholder no param names",
      template: "/groups/:groupId/items/:id",
      params: { id: "a" },
      expected: "/groups/:groupId/items/a",
    },
    { name: "stringifies booleans", template: "/flags/:enabled", params: { enabled: true }, expected: "/flags/true" },
  ];

  it.each(cases)("$name", ({ template, params, expected }) => {
    expect(urlWithParams(template, params)).toBe(expected);
  });
});

describe("getEndpointUrl", () => {
  it("prefixes the registered path with the base URL", () => {
    expect(getEndpointUrl(API_CONFIG_MOCK, "get", "items")).toBe("https://api.test/items");
  });

  it("always resolves path params", () => {
    expect(getEndpointUrl(API_CONFIG_MOCK, "get", "itemById", undefined, false, { id: 3 })).toBe(
      "https://api.test/items/3"
    );
  });

  it("resolves params into the path only when isQueryString is set", () => {
    expect(getEndpointUrl(API_CONFIG_MOCK, "get", "itemById", { id: 3 }, true)).toBe("https://api.test/items/3");
    expect(getEndpointUrl(API_CONFIG_MOCK, "get", "itemById", { id: 3 })).toBe("https://api.test/items/:id");
  });

  it("throws for an endpoint that isn't registered", () => {
    expect(() => getEndpointUrl(API_CONFIG_MOCK, "post", "items")).toThrow('No endpoint registered for "post.items"');
  });
});
