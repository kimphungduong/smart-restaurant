import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTableSession } from '@/providers/table-session-context';
import { paths } from '@/routes';
import { apiClient } from '@/services/api-client';
import { Category, MenuItem, Pagination, SortOption } from '@/types/menu.type';
import { CategoryTabs } from './components/category-tabs';
import { FeaturedCarousel } from './components/featured-carousel';
import { MenuGrid } from './components/menu-grid';
import { MenuHeader } from './components/menu-header';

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
  const navigate = useNavigate();
  const { session, verifyAndSetTableSession } = useTableSession();

  // Debug: Log session state
  useEffect(() => {
    console.log('🔍 MenuContent - Table Session:', session);
  }, [session]);

  // QR Token verification on mount
  useEffect(() => {
    const token = searchParams.get('token');
    console.log('🎫 Token from URL:', token);
    console.log('🎪 Current session:', session);

    // Check if we have a token and no valid session (no tableId)
    if (token && !session?.tableId) {
      console.log('⚡ Verifying token...');
      verifyAndSetTableSession(token).then((success) => {
        console.log('✅ Verification result:', success);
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
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Navigate to item detail page
  const handleItemClick = (itemId: string) => {
    navigate(`${paths.menu}/${itemId}`);
  };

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
      setSearchParams(newParams, { replace: true, preventScrollReset: true });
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
        // Only show active categories to customers
        const activeCategories = (data || []).filter((c: Category) => c.status === 'active');
        setCategories(activeCategories);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch featured items (admin-configured) for carousel
  useEffect(() => {
    const fetchFeaturedItems = async () => {
      try {
        const items = await apiClient.getFeaturedItems(5);
        setFeaturedItems(items || []);
      } catch (error) {
        console.error('Failed to fetch featured items:', error);
        // Fallback: fetch chef recommended items if featured endpoint fails
        try {
          const response = await apiClient.getGuestMenu({
            chefRecommended: true,
            limit: 5,
          });
          const fallbackItems = response.items || response.data || [];
          setFeaturedItems(fallbackItems);
        } catch (fallbackError) {
          console.error('Fallback fetch also failed:', fallbackError);
        }
      }
    };
    fetchFeaturedItems();
  }, []);

  // Fetch menu items when filters change
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        const params: Record<string, any> = {
          page: 1,
          limit: 8,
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
        limit: 8,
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
    updateSearchParams({ category: catId || null, sort: null, page: '1' });
  };

  const handleSortChange = (sort: SortOption) => {
    updateSearchParams({ sort: sort === 'default' ? null : sort, page: '1' });
  };

  const handleChefRecommendedToggle = () => {
    updateSearchParams({ chef: chefRecommended ? null : 'true', sort: null, page: '1' });
  };

  // Helper to determine grid title
  const getGridTitle = () => {
    if (categoryId) {
      return categories.find((c) => c.id === categoryId)?.name || 'Thực đơn';
    }
    return chefRecommended ? 'Đề xuất từ Bếp trưởng' : 'Thực đơn';
  };

  // Show featured carousel only when there's no search or category filter
  const showFeaturedCarousel = featuredItems.length > 0 && !searchQuery && !categoryId;

  return (
    <>
      <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1e1e1e] dark:text-white">
        {/* 1. Header */}
        <MenuHeader searchInput={searchInput} onSearchChange={setSearchInput} showSearch={true} />

        {/* QR Code Warning Banner - Only when no table selected */}
        {!session?.tableId && (
          <div className="border-b border-orange-100 bg-orange-50 px-4 py-3 dark:border-orange-900/30 dark:bg-orange-900/10">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-primary-orange dark:bg-orange-900/30">
                  <span className="material-symbols-outlined text-lg">qr_code_scanner</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Chưa chọn bàn</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Vui lòng quét mã QR tại bàn để đặt món
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(paths.qrScanner)}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-primary-orange px-4 py-2 text-sm font-bold text-white shadow-sm transition-transform active:scale-95"
              >
                <span className="material-symbols-outlined text-lg">qr_code_2</span>
                Quét QR
              </button>
            </div>
          </div>
        )}

        {/* 2. Category Tabs - ngay dưới Header */}
        <CategoryTabs
          categories={categories}
          selectedCategoryId={categoryId}
          onCategoryChange={handleCategoryChange}
        />

        {/* 3. Featured Carousel - 5 món đề xuất (hero style) */}
        {showFeaturedCarousel && (
          <FeaturedCarousel
            items={featuredItems}
            onItemClick={handleItemClick}
            getItemImage={getItemImage}
          />
        )}

        <main className="mx-auto max-w-7xl p-4 pb-24 sm:p-6 lg:p-8">
          {/* Header Row: Title + Filter - Luôn hiển thị */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                {getGridTitle()}
              </h2>
              {!loading && pagination && (
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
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
                </p>
              )}
            </div>

            {/* Inline Filters */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-500 dark:text-neutral-400">Sắp xếp:</span>
                <Select
                  value={sortOption}
                  onValueChange={(value) => handleSortChange(value as SortOption)}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-7 w-[130px] gap-1 border-none bg-gray-100 px-2.5 text-xs font-medium shadow-none hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20"
                  >
                    <SelectValue placeholder="Mặc định" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    align="start"
                    sideOffset={4}
                    className="w-[130px] p-0"
                  >
                    <SelectItem value="default" className="h-7 py-1 pl-2 pr-6 text-xs">
                      Mặc định
                    </SelectItem>
                    <SelectItem value="created_at" className="h-7 py-1 pl-2 pr-6 text-xs">
                      Mới nhất
                    </SelectItem>
                    <SelectItem value="popularity" className="h-7 py-1 pl-2 pr-6 text-xs">
                      Phổ biến
                    </SelectItem>
                    <SelectItem value="price_asc" className="h-7 py-1 pl-2 pr-6 text-xs">
                      Giá tăng dần
                    </SelectItem>
                    <SelectItem value="price_desc" className="h-7 py-1 pl-2 pr-6 text-xs">
                      Giá giảm dần
                    </SelectItem>
                    <SelectItem value="name" className="h-7 py-1 pl-2 pr-6 text-xs">
                      Tên A-Z
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <button
                onClick={handleChefRecommendedToggle}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  chefRecommended
                    ? 'bg-primary-orange text-white'
                    : 'bg-gray-100 text-neutral-600 hover:bg-gray-200 dark:bg-white/5 dark:text-neutral-400'
                }`}
              >
                <span className="material-symbols-outlined text-sm">recommend</span>
                Đề xuất từ Bếp trưởng
              </button>
            </div>
          </div>

          {/* Menu Grid Area - Vùng cố định */}
          <div className={`relative min-h-[60vh] ${loading ? 'overflow-hidden' : ''}`}>
            {/* Loading Spinner */}
            {loading && (
              <div className="pointer-events-none absolute inset-x-0 top-1/3 z-10 flex justify-center">
                <div className="size-8 animate-spin rounded-full border-3 border-primary-orange border-t-transparent"></div>
              </div>
            )}

            {/* Grid mờ khi loading */}
            <div
              className={`transition-opacity duration-150 ${loading ? 'pointer-events-none opacity-30' : 'opacity-100'}`}
            >
              <MenuGrid
                ref={loadMoreRef}
                title=""
                items={menuItems}
                loading={loading}
                loadingMore={loadingMore}
                hasMore={hasMore}
                onItemClick={handleItemClick}
                getItemImage={getItemImage}
              />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
