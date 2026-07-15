import { Character, IExampleState } from "@shared/example/example.types";
import type { IAction } from "@shared/context/context.types";

export enum EXAMPLE_ACTIONS {
    FETCH_START = "FETCH_START",
    FETCH_CHARACTERS_SUCCESS = "FETCH_CHARACTERS_SUCCESS",
    FETCH_CHARACTER_DETAIL_SUCCESS = "FETCH_CHARACTER_DETAIL_SUCCESS",
    FETCH_ERROR = "FETCH_ERROR",
    CLEAR_SELECTED_CHARACTER = "CLEAR_SELECTED_CHARACTER",
}

export type IExampleAction =
    | IAction<EXAMPLE_ACTIONS.FETCH_START>
    | IAction<EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS, Character[]>
    | IAction<EXAMPLE_ACTIONS.FETCH_CHARACTER_DETAIL_SUCCESS, Character>
    | IAction<EXAMPLE_ACTIONS.FETCH_ERROR, string>
    | IAction<EXAMPLE_ACTIONS.CLEAR_SELECTED_CHARACTER>;

export interface IExampleContext extends IExampleState {
    fetchCharacters: () => Promise<void>;
    fetchCharacterDetail: (id: string) => Promise<void>;
    clearSelectedCharacter: () => void;
}


