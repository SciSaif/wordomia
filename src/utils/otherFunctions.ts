export function constructUrlWithQueryParams(
    baseUrl: string,
    queryParams?: Record<string, string | number | boolean | undefined>
): string {
    const queryString = queryParams
        ? Object.keys(queryParams)
              .filter((key) => queryParams[key] !== undefined)
              .map(
                  (key) =>
                      `${encodeURIComponent(key)}=${encodeURIComponent(
                          queryParams[key]!
                      )}`
              )
              .join("&")
        : "";

    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}
