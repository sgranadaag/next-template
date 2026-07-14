export const EXAMPLE_CONFIG = {
    baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "https://rickandmortyapi.com/api",
    endpoints: {
        get:{
            characters: "/character",
            characterById: "/character/:id"
        }
    }
}