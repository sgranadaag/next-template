import type { EXAMPLE_ACTIONS } from "@constants/example.constant";
import type { IAction } from "@shared/context/context.types";
import type { Character, IExampleState } from "@shared/example/example.types";

export type IExampleAction =
  | IAction<EXAMPLE_ACTIONS.FETCH_START>
  | IAction<EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS, Character[]>
  | IAction<EXAMPLE_ACTIONS.FETCH_CHARACTER_DETAIL_SUCCESS, Character>
  | IAction<EXAMPLE_ACTIONS.FETCH_ERROR, string>
  | IAction<EXAMPLE_ACTIONS.CLEAR_SELECTED_CHARACTER>;

export interface IExampleContext {
  state: IExampleState;
  fetchCharacters: () => Promise<void>;
  fetchCharacterDetail: (id: string) => Promise<void>;
  clearSelectedCharacter: () => void;
}
