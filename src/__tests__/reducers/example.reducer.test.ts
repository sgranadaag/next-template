import { exampleReducer, initialState } from "@reducers/example.reducer";
import { EXAMPLE_ACTIONS } from "@shared/context/example.types";
import type { Character } from "@shared/example/example.types";

const character: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  type: "",
  gender: "Male",
  origin: { name: "Earth", url: "" },
  location: { name: "Earth", url: "" },
  image: "https://example.com/rick.png",
  episode: [],
  url: "",
  created: "",
};

describe("exampleReducer", () => {
  it("sets loading and clears the error on FETCH_START", () => {
    const state = exampleReducer(
      { ...initialState, error: "previous error" },
      { type: EXAMPLE_ACTIONS.FETCH_START }
    );

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it("stores the character list on FETCH_CHARACTERS_SUCCESS and stops loading", () => {
    const state = exampleReducer(
      { ...initialState, loading: true },
      { type: EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS, payload: [character] }
    );

    expect(state.loading).toBe(false);
    expect(state.characters).toEqual([character]);
  });

  it("stores the selected character on FETCH_CHARACTER_DETAIL_SUCCESS and stops loading", () => {
    const state = exampleReducer(
      { ...initialState, loading: true },
      { type: EXAMPLE_ACTIONS.FETCH_CHARACTER_DETAIL_SUCCESS, payload: character }
    );

    expect(state.loading).toBe(false);
    expect(state.selectedCharacter).toEqual(character);
  });

  it("stores the error and stops loading on FETCH_ERROR", () => {
    const state = exampleReducer(
      { ...initialState, loading: true },
      { type: EXAMPLE_ACTIONS.FETCH_ERROR, payload: "Something went wrong" }
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe("Something went wrong");
  });

  it("clears the selected character on CLEAR_SELECTED_CHARACTER", () => {
    const state = exampleReducer(
      { ...initialState, selectedCharacter: character },
      { type: EXAMPLE_ACTIONS.CLEAR_SELECTED_CHARACTER }
    );

    expect(state.selectedCharacter).toBeNull();
  });

  it("returns the current state unchanged for an unknown action", () => {
    const state = { ...initialState, characters: [character] };

    // @ts-expect-error asserting the default branch against an action outside the known union
    expect(exampleReducer(state, { type: "NOT_A_REAL_ACTION" })).toBe(state);
  });
});
