import { GET_CHARACTER_DETAIL_ACTION, GET_CHARACTERS_ACTION } from "@constants/slices/example.constant";
import { request } from "@core/api.core";
import { createAsyncThunk } from "@reduxjs/toolkit";

import { EXAMPLE_CONFIG } from "@config/api/example.config";
import type { Character, CharacterListResponse } from "@shared/example/example.types";

export const GET_CHARACTERS = createAsyncThunk(GET_CHARACTERS_ACTION, async () => {
  const response = await request<CharacterListResponse>(EXAMPLE_CONFIG, "get", "characters")

  return response.results;
});

export const GET_CHARACTER_DETAIL = createAsyncThunk(GET_CHARACTER_DETAIL_ACTION, (id: string) =>
  request<Character>(EXAMPLE_CONFIG, "get", "characterById", {
    isQueryString: true,
    params: {id}
  })
);
