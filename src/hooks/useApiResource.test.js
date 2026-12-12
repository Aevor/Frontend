import { renderHook, waitFor, act } from "@testing-library/react";
import { useApiResource } from "./useApiResource";

describe("useApiResource", () => {
  const mockData = { prs: 5, repos: 3 };
  const mockError = new Error("Network error");

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("returns initial loading state", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(mockData));

    const { result } = renderHook(() => useApiResource(fetchFn));

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.refetch).toBeDefined();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  test("sets data on successful fetch", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(mockData));

    const { result } = renderHook(() => useApiResource(fetchFn));

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  test("sets error on failed fetch", async () => {
    const fetchFn = vi.fn(() => Promise.reject(mockError));

    const { result } = renderHook(() => useApiResource(fetchFn));

    await waitFor(() => {
      expect(result.current.error).toEqual(mockError);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBeNull();
  });

  test("refetch re-fetches and updates data", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(mockData));

    const { result } = renderHook(() => useApiResource(fetchFn));

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData);
    });

    const updatedData = { prs: 10, repos: 5 };
    fetchFn.mockResolvedValueOnce(updatedData);

    act(() => {
      result.current.refetch();
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(updatedData);
    });
  });

  test("refetch handles failure", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(mockData));

    const { result } = renderHook(() => useApiResource(fetchFn));

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData);
    });

    fetchFn.mockRejectedValueOnce(mockError);

    act(() => {
      result.current.refetch();
    });

    await waitFor(() => {
      expect(result.current.error).toEqual(mockError);
    });

    expect(result.current.loading).toBe(false);
  });

  test("ignores an older request that resolves after refetch", async () => {
    let resolveFirstRequest;
    const firstRequest = new Promise((resolve) => {
      resolveFirstRequest = resolve;
    });
    const updatedData = { prs: 10, repos: 5 };
    const fetchFn = vi.fn()
      .mockReturnValueOnce(firstRequest)
      .mockResolvedValueOnce(updatedData);

    const { result } = renderHook(() => useApiResource(fetchFn));

    act(() => {
      result.current.refetch();
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(updatedData);
    });

    await act(async () => {
      resolveFirstRequest(mockData);
    });

    expect(result.current.data).toEqual(updatedData);
    expect(result.current.loading).toBe(false);
  });

  test("clears the previous resource while a changed fetch function loads", async () => {
    const firstFetch = vi.fn().mockResolvedValue(mockData);
    let resolveNext;
    const nextFetch = vi.fn(() => new Promise((resolve) => { resolveNext = resolve; }));
    const { result, rerender } = renderHook(({ fetchFn }) => useApiResource(fetchFn), {
      initialProps: { fetchFn: firstFetch },
    });
    await waitFor(() => expect(result.current.data).toEqual(mockData));

    rerender({ fetchFn: nextFetch });

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
    const nextData = { prs: 8, repos: 2 };
    await act(async () => { resolveNext(nextData); });
    expect(result.current.data).toEqual(nextData);
    expect(result.current.loading).toBe(false);
  });

  test("recovers from a previous resource error when the resource changes", async () => {
    const failedFetch = vi.fn().mockRejectedValue(mockError);
    const nextFetch = vi.fn().mockResolvedValue(mockData);
    const { result, rerender } = renderHook(({ fetchFn }) => useApiResource(fetchFn), {
      initialProps: { fetchFn: failedFetch },
    });
    await waitFor(() => expect(result.current.error).toBe(mockError));

    rerender({ fetchFn: nextFetch });

    await waitFor(() => expect(result.current.data).toEqual(mockData));
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  test("ignores a previous resource response while the next resource is pending", async () => {
    let resolveFirst, resolveNext;
    const firstFetch = vi.fn(() => new Promise((resolve) => { resolveFirst = resolve; }));
    const nextFetch = vi.fn(() => new Promise((resolve) => { resolveNext = resolve; }));
    const { result, rerender } = renderHook(({ fetchFn }) => useApiResource(fetchFn), {
      initialProps: { fetchFn: firstFetch },
    });

    rerender({ fetchFn: nextFetch });
    await act(async () => { resolveFirst(mockData); });

    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(true);
    const nextData = { prs: 8, repos: 2 };
    await act(async () => { resolveNext(nextData); });
    expect(result.current.data).toEqual(nextData);
    expect(result.current.loading).toBe(false);
  });
});
