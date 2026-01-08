import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/api-client';

export interface Category {
  id: string;
  name: string;
  description?: string;
  displayOrder: number;
  status: 'active' | 'inactive';
  itemCount: number;
  createdAt?: string;
}

interface UseGetCategoriesOptions {
  query?: {
    page?: number;
    limit?: number;
    search?: string;
    filter?: string; // JSON string
    sort?: string; // JSON string
  };
}

export const useGetCategories = ({ query }: UseGetCategoriesOptions = {}) => {
  return useQuery({
    queryKey: ['categories', query],
    queryFn: async () => {
      // Fetch all categories
      const allCategories: Category[] = await apiClient.getCategories('displayOrder', 'ASC');

      // Client-side processing
      let result = [...allCategories];

      // 1. Filtering (Search & Status)
      if (query?.search) {
        const searchLower = query.search.toLowerCase();
        result = result.filter(
          (cat) =>
            cat.name.toLowerCase().includes(searchLower)
        );
      }

      if (query?.filter) {
        try {
          const filterObj = JSON.parse(query.filter);
          if (filterObj.status) {
            result = result.filter((cat) => cat.status === filterObj.status);
          }
        } catch (e) {
          console.warn('Invalid filter JSON', e);
        }
      }

      // 2. Sorting
      if (query?.sort) {
        try {
          const sortObj = JSON.parse(query.sort);
          const [field, direction] = Object.entries(sortObj)[0];
          
          result.sort((a: any, b: any) => {
            const valA = a[field];
            const valB = b[field];
            
            // Handle dates specifically if needed, or string comparison
            if (field === 'createdAt') {
               const dateA = new Date(valA || 0).getTime();
               const dateB = new Date(valB || 0).getTime();
               return direction === 'ASC' ? dateA - dateB : dateB - dateA;
            }

            if (valA < valB) return direction === 'ASC' ? -1 : 1;
            if (valA > valB) return direction === 'ASC' ? 1 : -1;
            return 0;
          });
        } catch (e) {
          console.warn('Invalid sort JSON', e);
        }
      }

      // 3. Pagination
      const page = query?.page || 1;
      const limit = query?.limit || 10;
      const totalItems = result.length;
      const totalPages = Math.ceil(totalItems / limit);
      
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      
      const paginatedData = result.slice(startIndex, endIndex);

      return {
        data: paginatedData,
        meta: {
          page,
          limit,
          totalItems,
          totalPages,
          itemCount: result.length,
          pageCount: totalPages,
          hasPreviousPage: page > 1,
          hasNextPage: page < totalPages,
        },
      };
    },
  });
};

export const useCreateCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => apiClient.createCategory(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        }
    });
};

export const useUpdateCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, data}: {id: string; data: any}) => apiClient.updateCategory(id, data),
        onSuccess: () => {
             queryClient.invalidateQueries({ queryKey: ['categories'] });
        }
    });
};

export const useUpdateCategoryStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({id, status}: {id: string; status: string}) => apiClient.updateCategoryStatus(id, status),
         onSuccess: () => {
             queryClient.invalidateQueries({ queryKey: ['categories'] });
        }
    });
}

export const useDeleteCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => apiClient.deleteCategory(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        }
    });
};
