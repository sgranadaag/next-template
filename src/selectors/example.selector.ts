import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@store";

export const exampleSelector = (state: RootState) => state.example;

export const loadingSelector = (state: RootState) => state.example.loading;

export const errorSelector = (state: RootState) => state.example.error;

export const charactersSelector = (state: RootState) => state.example.characters;

export const selectedCharacterSelector = (state: RootState) => state.example.selectedCharacter;

export const characterDetailSelector = createSelector(selectedCharacterSelector, (character) => {
  if (!character) return null;

  return {
    name: character.name,
    species: character.species,
    status: character.status,
    gender: character.gender,
    image: character.image,
    origin: character.origin.name,
    location: character.location.name,
  };
});
