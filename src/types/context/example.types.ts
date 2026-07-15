import { Character, IExampleState } from "@shared/example/example.types";

export enum EXAMPLE_ACTIONS {
    FETCH_START = "FETCH_START",
    FETCH_CHARACTERS_SUCCESS = "FETCH_CHARACTERS_SUCCESS",
    FETCH_CHARACTER_DETAIL_SUCCESS = "FETCH_CHARACTER_DETAIL_SUCCESS",
    FETCH_ERROR = "FETCH_ERROR",
    CLEAR_SELECTED_CHARACTER = "CLEAR_SELECTED_CHARACTER",
}

export type IExampleAction =
    | { type: EXAMPLE_ACTIONS.FETCH_START }
    | { type: EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS; payload: Character[] }
    | { type: EXAMPLE_ACTIONS.FETCH_CHARACTER_DETAIL_SUCCESS; payload: Character }
    | { type: EXAMPLE_ACTIONS.FETCH_ERROR; payload: string }
    | { type: EXAMPLE_ACTIONS.CLEAR_SELECTED_CHARACTER };

export interface IExampleContext extends IExampleState {
    fetchCharacters: () => Promise<void>;
    fetchCharacterDetail: (id: string) => Promise<void>;
    clearSelectedCharacter: () => void;
}


