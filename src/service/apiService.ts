type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

/*
 * Reference for apiCall service with typing from SmartKidzee https://github.com/orgs/community/discussions/162011
 */
export async function apiCall<T>(
  url: string,
  method: HttpMethod,
  data?: object,
): Promise<T> {
    console.log("api payload: "+JSON.stringify(data));
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    //only add data for methods that use it
    body: data ? JSON.stringify(data) : undefined,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

    if (response.status === 204) return undefined as T;

    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
}
