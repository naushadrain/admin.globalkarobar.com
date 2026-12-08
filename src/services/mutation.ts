import { 
    useMutation, 
    type UseMutationOptions, 
    useQueryClient,
    type MutationFunctionContext 
} from '@tanstack/react-query';
import apiClient from './request';
import toast from 'react-hot-toast';

type ApiResponse<T> = {
    data: T;
};

type MutationFn<TInput, TOutput> = (data: TInput) => Promise<TOutput>;

const createOrUpdateMutation = <TInput, TOutput>(
    endpoint: string,
    method: 'POST' | 'PATCH' | 'PUT' = 'POST'
): MutationFn<TInput, TOutput> => {
    return async (data: TInput): Promise<TOutput> => {
        const response = await apiClient.request<TOutput>({
            url: endpoint,
            method,
            data,
        });
        return response.data;
    };
};

export const useMutationHandler = <TInput, TOutput>(
    endpoint: string,
    method: 'POST' | 'PATCH' | 'PUT' = 'POST',
    options?: UseMutationOptions<TOutput, unknown, TInput>
) => {
    return useMutation<TOutput, unknown, TInput>({
        mutationFn: (data: TInput) =>
            createOrUpdateMutation<TInput, TOutput>(endpoint, method)(data),

        onError: (error: unknown, variables: TInput, context: unknown) => {
            const errorMessage =
                (error as any)?.response?.data?.message || 'Something went wrong.';
            toast.error(errorMessage);
            options?.onError?.(error, variables, undefined, context as MutationFunctionContext);
        },

        ...options,
    });
};

const deleteMutation = <TOutput>(endpoint: string): MutationFn<string[], TOutput> => {
    return async (ids: string[]) => {
        const response = await apiClient.delete<ApiResponse<TOutput>>(endpoint, {
            params: {
                id: JSON.stringify(ids),
            },
        });
        return response.data.data;
    };
};

export const useDeleteHandler = <TOutput>(
    endpoint: string,
    queryKey: string,
    options?: UseMutationOptions<TOutput, unknown, string[], unknown>
) => {
    const queryClient = useQueryClient();

    return useMutation<TOutput, unknown, string[], unknown>({
        mutationFn: (ids: string[]) => deleteMutation<TOutput>(endpoint)(ids),

        onSuccess: (data: TOutput, variables: string[], context: unknown) => {
            queryClient.invalidateQueries({ queryKey: [queryKey] });
            toast.success('Item deleted successfully!');
            options?.onSuccess?.(data, variables, undefined, context as MutationFunctionContext);
        },

        onError: (error: unknown, variables: string[], context: unknown) => {
            const errorMessage = (error as any)?.response?.data?.message ?? 'Failed to delete the item!';
            toast.error(errorMessage);
            options?.onError?.(error, variables, undefined, context as MutationFunctionContext);
        },

        ...options,
    });
};