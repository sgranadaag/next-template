import type { StyledProps } from "@shared/common/hocs/withBaseClass.types";

export interface CharacterOrigin {
  name: string;
  url: string;
}

export interface CharacterLocation {
  name: string;
  url: string;
}

export type CharacterStatus = "Alive" | "Dead" | "unknown";
export type CharacterGender = "Female" | "Male" | "Genderless" | "unknown";

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: CharacterGender;
  origin: CharacterOrigin;
  location: CharacterLocation;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface CharacterListInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharacterListResponse {
  info: CharacterListInfo;
  results: Character[];
}

export interface IExampleState {
  characters: Character[];
  selectedCharacter: Character | null;
  loading: boolean;
  error: string | null;
}

export interface DetailProps {
  character: Character;
}

export interface ExampleHighlight {
  title: string;
  description: string;
}

export interface ExampleSchema {
  title: string;
  description: string;
  highlights: ExampleHighlight[];
}

export interface IntroProps extends StyledProps {
  schema: ExampleSchema;
}

