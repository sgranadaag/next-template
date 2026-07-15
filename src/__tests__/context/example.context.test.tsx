import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import { ExampleProvider, useExampleContext } from "@context/example.context";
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

const wrapper = ({ children }: { children: ReactNode }) => <ExampleProvider>{children}</ExampleProvider>;

describe("useExampleContext", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it("throws when used outside an ExampleProvider", () => {
    expect(() => renderHook(() => useExampleContext())).toThrow(
      "useExampleContext must be used within an ExampleProvider"
    );
  });

  it("starts with the initial state", () => {
    const { result } = renderHook(() => useExampleContext(), { wrapper });

    expect(result.current.characters).toEqual([]);
    expect(result.current.selectedCharacter).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("fetchCharacters populates the character list on success", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ info: {}, results: [character] }),
    });

    const { result } = renderHook(() => useExampleContext(), { wrapper });

    await act(async () => {
      await result.current.fetchCharacters();
    });

    expect(result.current.characters).toEqual([character]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("fetchCharacterDetail sets the selected character on success", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => character,
    });

    const { result } = renderHook(() => useExampleContext(), { wrapper });

    await act(async () => {
      await result.current.fetchCharacterDetail("1");
    });

    expect(result.current.selectedCharacter).toEqual(character);
  });

  it("sets an error and stops loading when the request fails", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      text: async () => "boom",
    });

    const { result } = renderHook(() => useExampleContext(), { wrapper });

    await act(async () => {
      await result.current.fetchCharacters();
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("boom");
  });

  it("clearSelectedCharacter resets the selected character", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => character,
    });

    const { result } = renderHook(() => useExampleContext(), { wrapper });

    await act(async () => {
      await result.current.fetchCharacterDetail("1");
    });
    expect(result.current.selectedCharacter).toEqual(character);

    act(() => {
      result.current.clearSelectedCharacter();
    });

    expect(result.current.selectedCharacter).toBeNull();
  });
});
