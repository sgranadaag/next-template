import { renderHook } from "@testing-library/react";
import { act } from "react";

import { useAsyncDispatch } from "@hooks/useAsyncDispatch.hook";

describe("useAsyncDispatch", () => {
  it("dispatches the start action, then the success action with the fetcher's result", async () => {
    const dispatch = jest.fn();
    const { result } = renderHook(() => useAsyncDispatch({ type: "FETCH_START" }, { type: "FETCH_ERROR" }, dispatch));

    await act(async () => {
      await result.current("FETCH_SUCCESS", async () => "hello");
    });

    expect(dispatch).toHaveBeenNthCalledWith(1, { type: "FETCH_START" });
    expect(dispatch).toHaveBeenNthCalledWith(2, { type: "FETCH_SUCCESS", payload: "hello" });
  });

  it("dispatches the error action with the caught error's message on failure", async () => {
    const dispatch = jest.fn();
    const { result } = renderHook(() => useAsyncDispatch({ type: "FETCH_START" }, { type: "FETCH_ERROR" }, dispatch));

    await act(async () => {
      await result.current("FETCH_SUCCESS", async () => {
        throw new Error("boom");
      });
    });

    expect(dispatch).toHaveBeenNthCalledWith(1, { type: "FETCH_START" });
    expect(dispatch).toHaveBeenNthCalledWith(2, { type: "FETCH_ERROR", payload: "boom" });
  });

  it("falls back to a generic message when a non-Error is thrown", async () => {
    const dispatch = jest.fn();
    const { result } = renderHook(() => useAsyncDispatch({ type: "FETCH_START" }, { type: "FETCH_ERROR" }, dispatch));

    await act(async () => {
      await result.current("FETCH_SUCCESS", async () => {
        throw "not an Error instance";
      });
    });

    expect(dispatch).toHaveBeenNthCalledWith(2, { type: "FETCH_ERROR", payload: "Something went wrong" });
  });
});
