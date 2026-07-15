import type { IApiConfig } from "@shared/core/requestInit.types";

export const EXAMPLE_CONFIG: IApiConfig = {
    baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "https://rickandmortyapi.com/api",
    endpoints: {
        get:{
            characters: "/character",
            characterById: "/character/:id"
        }
    }
}