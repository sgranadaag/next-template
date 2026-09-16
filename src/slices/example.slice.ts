import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import { GET_CHARACTERS, GET_CHARACTER_DETAIL } from "@actions/example.action";
import type { IExampleState } from "@shared/example/example.types";
import { SLICE_NAME } from "@constants/example.constant";

const initialState: IExampleState = {
  characters: [],
  selectedCharacter: null,
  loading: false,
  error: null,
};

const exampleSlice = createSlice({
  name: SLICE_NAME,
  initialState,
  reducers: {
    CLEAR_SELECTED_CHARACTER: (state) => {
      state.selectedCharacter = initialState.selectedCharacter;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(GET_CHARACTERS.fulfilled, (state, action) => {
        state.characters = action.payload;
      })
      .addCase(GET_CHARACTER_DETAIL.fulfilled, (state, action) => {
        state.selectedCharacter = action.payload;
      })
      .addMatcher(isPending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher(isFulfilled, (state) => {
        state.loading = false;
      })
      .addMatcher(isRejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Something went wrong";
      });
  },
});

export const { CLEAR_SELECTED_CHARACTER } = exampleSlice.actions;
export default exampleSlice.reducer;
