import type { IApiConfig } from "@shared/apiCore.types";

export const API_CONFIG_MOCK: IApiConfig = {
  baseUrl: "https://api.test",
  endpoints: {
    get: {
      items: "/items",
      itemById: "/items/:id",
    },
  },
};
