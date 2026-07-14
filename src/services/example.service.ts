import { ApiCore } from "@core/api.core";
import { EXAMPLE_CONFIG } from "../config/api/example.config";
import { Character, CharacterListResponse } from "@shared/services/example/character.types";

export class ExampleService extends ApiCore {
    constructor() {
        super(EXAMPLE_CONFIG.baseUrl)
    }

    async getCharacters() {
        const { results } = await this.get<CharacterListResponse>(EXAMPLE_CONFIG.endpoints.get.characters)
        return results
    }

    async getCharacterById(id: string) {
        return this.get<Character>(EXAMPLE_CONFIG.endpoints.get.characterById, { id })
    }

}

export const exampleService = new ExampleService();