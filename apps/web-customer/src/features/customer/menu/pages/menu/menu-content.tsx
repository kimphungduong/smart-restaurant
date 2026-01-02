import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '@/services/api-client';
import { useTableSession } from '@/providers/table-session-context';
import { useCart } from '@/providers/cart-context';
import { ItemDetailModal } from '../../components/item-detail-modal';
import { MenuHeader } from './components/menu-header';
import { MenuFilters } from './components/menu-filters';
import { MenuHero } from './components/menu-hero';
import { MenuGrid } from './components/menu-grid';
import { Category, MenuItem, Pagination, SortOption } from '../../types';

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// Helper functions
const getItemImage = (item: MenuItem) =>
  item.primaryPhoto || item.imageUrl || 'https://placehold.co/400x300';

export function MenuContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { session, verifyAndSetTableSession } = useTableSession();
  const { totalItems } = useCart();

  // QR Token verification on mount
  useEffect(() => {
    const token = searchParams.get('token');
    if (token && !session) {
      verifyAndSetTableSession(token).then((success) => {
        if (success) {
          // Remove token from URL after successful verification
          const newParams = new URLSearchParams(searchParams);
          newParams.delete('token');
          setSearchParams(newParams, { replace: true });
        }
      });
    }
  }, [searchParams, session, verifyAndSetTableSession, setSearchParams]);

  // State from URL
  const searchQuery = searchParams.get('q') || '';
  const categoryId = searchParams.get('category') || '';
  const sortOption = (searchParams.get('sort') as SortOption) || 'default';
  const chefRecommended = searchParams.get('chef') === 'true';

  // Local state
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);


  // Refs for infinite scroll
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Debounced search
  const debouncedSearch = useDebounce(searchInput, 300);

  // Update URL search params helper
  const updateSearchParams = useCallback(
    (updates: Record<string, string | null>) => {
      const newParams = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === '') {
          newParams.delete(key);
        } else {
          newParams.set(key, value);
        }
      });
      setSearchParams(newParams, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Sync debounced search to URL
  useEffect(() => {
    if (debouncedSearch !== searchQuery) {
      updateSearchParams({ q: debouncedSearch || null, page: '1' });
    }
  }, [debouncedSearch]);

  // Fetch categories (only once)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await apiClient.getCategories();
        setCategories(data || []);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch menu items when filters change
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        const params: Record<string, any> = {
          page: 1,
          limit: 20,
        };

        if (searchQuery) params.q = searchQuery;
        if (categoryId) params.categoryId = categoryId;
        if (sortOption !== 'default') params.sort = sortOption;
        if (chefRecommended) params.chefRecommended = true;

        const response = await apiClient.getGuestMenu(params);
        const items = response.items || response.data || [];

        setMenuItems(items);
        setPagination(response.pagination || null);
        setHasMore(
          response.pagination ? response.pagination.page < response.pagination.totalPages : false
        );
      } catch (error) {
        console.error('Failed to fetch menu items:', error);
        setMenuItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [searchQuery, categoryId, sortOption, chefRecommended]);

  // Load more items for infinite scroll
  const loadMoreItems = useCallback(async () => {
    if (loadingMore || !hasMore || !pagination) return;

    try {
      setLoadingMore(true);
      const nextPage = pagination.page + 1;

      const params: Record<string, any> = {
        page: nextPage,
        limit: 20,
      };

      if (searchQuery) params.q = searchQuery;
      if (categoryId) params.categoryId = categoryId;
      if (sortOption !== 'default') params.sort = sortOption;
      if (chefRecommended) params.chefRecommended = true;

      const response = await apiClient.getGuestMenu(params);
      const newItems = response.items || response.data || [];

      setMenuItems((prev) => [...prev, ...newItems]);
      setPagination(response.pagination || null);
      setHasMore(
        response.pagination ? response.pagination.page < response.pagination.totalPages : false
      );

      // Update URL with new page
      updateSearchParams({ page: String(nextPage) });
    } catch (error) {
      console.error('Failed to load more items:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [
    loadingMore,
    hasMore,
    pagination,
    searchQuery,
    categoryId,
    sortOption,
    chefRecommended,
    updateSearchParams,
  ]);

  // Setup intersection observer for infinite scroll
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          loadMoreItems();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [hasMore, loading, loadingMore, loadMoreItems]);

  // Filter handlers
  const handleCategoryChange = (catId: string) => {
    updateSearchParams({ category: catId || null, page: '1' });
  };

  const handleSortChange = (sort: SortOption) => {
    updateSearchParams({ sort: sort === 'default' ? null : sort, page: '1' });
  };

  const handleChefRecommendedToggle = () => {
    updateSearchParams({ chef: chefRecommended ? null : 'true', page: '1' });
  };

  // Helper to determine grid title
  const getGridTitle = () => {
    if (categoryId) {
      return categories.find((c) => c.id === categoryId)?.name || 'Thực đơn';
    }
    return chefRecommended ? 'Đề xuất từ Bếp trưởng' : 'Thực đơn';
  };

  // Determine featured item
  const featuredItem = menuItems.find((item) => item.isChefRecommended) || menuItems[0];
  const showFeatured =
    featuredItem &&
    !searchQuery &&
    !categoryId &&
    !chefRecommended &&
    pagination?.page === 1;

  return (
    <>
      <ItemDetailModal
        isOpen={!!selectedItemId}
        onClose={() => setSelectedItemId(null)}
        itemId={selectedItemId}
      />

      <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1e1e1e] dark:text-white">
        <MenuHeader
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          cartItemCount={totalItems}
          tableNumber={session?.tableNumber}
        />

        <MenuFilters
          categories={categories}
          selectedCategoryId={categoryId}
          sortOption={sortOption}
          isChefRecommended={chefRecommended}
          onCategoryChange={handleCategoryChange}
          onSortChange={handleSortChange}
          onChefRecommendedToggle={handleChefRecommendedToggle}
        />

        <main className="mx-auto max-w-7xl p-4 pb-24 sm:p-6 lg:p-8">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="size-10 animate-spin rounded-full border-4 border-primary-orange border-t-transparent"></div>
            </div>
          ) : (
            <>
              {/* Results count */}
              {pagination && (
                <div className="mb-4 text-sm text-neutral-500 dark:text-neutral-400">
                  Tìm thấy{' '}
                  <span className="font-bold text-neutral-900 dark:text-white">
                    {pagination.total}
                  </span>{' '}
                  món
                  {searchQuery && (
                    <>
                      {' '}
                      cho "<span className="font-medium">{searchQuery}</span>"
                    </>
                  )}
                </div>
              )}

              {/* Featured Section */}
              {showFeatured && (
                <MenuHero
                  featuredItem={featuredItem}
                  onItemClick={setSelectedItemId}
                  getItemImage={getItemImage}
                />
              )}

              {/* Menu Grid */}
              <MenuGrid
                ref={loadMoreRef}
                title={getGridTitle()}
                items={menuItems}
                loading={loading}
                loadingMore={loadingMore}
                hasMore={hasMore}
                onItemClick={setSelectedItemId}
                getItemImage={getItemImage}
              />
            </>
          )}
        </main>
      </div>
    </>
  );
}
