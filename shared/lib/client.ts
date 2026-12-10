export type ResponseClient<T> = Response & {
  data: T;
};

export const fetchData = async <T>(url: string, options?: RequestInit) => {
  try {
    const response = await fetch(process.env.NEXT_PUBLIC_SITE_URL + url, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json() as ResponseClient<T>;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}
