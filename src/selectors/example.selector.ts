import type { Character, IExampleState } from "@shared/example/example.types";

export const charactersSelector = (state: IExampleState): Character[] => state.characters;

export const selectedCharacterSelector = (state: IExampleState): Character | null => state.selectedCharacter;

export const loadingSelector = (state: IExampleState): boolean => state.loading;

export const errorSelector = (state: IExampleState): string | null => state.error;
