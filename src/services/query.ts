import apiClient from "./request"
import { useQuery, type UseQueryOptions, type UseQueryResult } from '@tanstack/react-query'


interface APIResponse<T> {
    data: T
}

const getData = async<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> => {
    const response = await apiClient.get<APIResponse<T>>(endpoint, { params });
    return response.data.data;
}

const useFetchData = <T>(
    key: string,
    endpoint: string,
    params?: Record<string, unknown>,
    options?: Pick<UseQueryOptions<T>, "refetchInterval" | "refetchOnWindowFocus">
): UseQueryResult<T> => {
    return useQuery<T>({
        queryKey: [key, endpoint, params],
        queryFn: () => getData(endpoint, params),
        refetchOnWindowFocus: false,
        retry: 2,
        ...options
    })
}


export default useFetchData;
