import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePagination } from '@/api/helpers';
import { DataTable } from '@/components/data-table';
import { useDisclosure } from './use-disclosure';

export interface EntityTableConfig<TSortableFields extends Record<string, any>> {
  /** Configuration for data table sorting */
  sortConfig: {
    direction: 'asc' | 'desc';
    column: keyof TSortableFields;
  };
  /** Configuration for data table tabs */
  tabsConfig?: {
    tabs: Array<{
      value: string;
      label: string;
      color?: string;
    }>;
  };
  /** Default search value */
  defaultSearch?: string;
  /** Function to create filter JSON from tab value */
  createFilterJson?: (tabValue: string) => string | undefined;
}

export interface EntityTableModals {
  /** Whether create modal is opened */
  createModalOpened: boolean;
  /** Open create modal */
  openCreateModal: () => void;
  /** Close create modal */
  closeCreateModal: () => void;
  /** Whether edit modal is opened */
  editModalOpened: boolean;
  /** Open edit modal */
  openEditModal: () => void;
  /** Close edit modal */
  closeEditModal: () => void;
  /** Whether detail drawer is opened */
  detailDrawerOpened: boolean;
  /** Open detail drawer */
  openDetailDrawer: () => void;
  /** Close detail drawer */
  closeDetailDrawer: () => void;
  /** Whether delete modal is opened */
  deleteModalOpened: boolean;
  /** Open delete modal */
  openDeleteModal: () => void;
  /** Close delete modal */
  closeDeleteModal: () => void;
}

export interface EntityTableSelection<TEntity> {
  /** Selected entity ID from URL */
  selectedEntityId: string | null;
  /** Selected mode from URL (view or edit) */
  selectedMode: 'view' | 'edit' | null;
  /** Entity to delete */
  entityToDelete: TEntity | null;
  /** Set entity to delete */
  setEntityToDelete: (entity: TEntity | null) => void;
  /** Clear selected entity from URL */
  clearSelectedEntity: () => void;
}

export interface EntityTableActions {
  /** Handle viewing an entity */
  handleViewEntity: (entityId: string) => void;
  /** Handle editing an entity */
  handleEditEntity: (entityId: string) => void;
  /** Handle deleting an entity */
  handleDeleteEntity: (entityId: string, entities: any[]) => void;
  /** Enhanced close handlers that clear URL params */
  handleCloseEditModal: () => void;
  handleCloseDetailDrawer: () => void;
  handleCancelDelete: () => void;
}

export interface EntityTableSearch {
  /** Current search value */
  search: string;
  /** Set search value */
  setSearch: (value: string) => void;
}

export interface EntityTableQuery {
  /** Current page */
  page: number;
  /** Current limit */
  limit: number;
  /** Set page */
  setPage: (page: number) => void;
  /** Set limit */
  setLimit: (limit: number) => void;
  /** Filter JSON for backend */
  filterJson: string | undefined;
  /** Sort JSON for backend */
  sortJson: string | undefined;
}

export interface EntityTableReturn<TSortableFields extends Record<string, any>, TEntity>
  extends
    EntityTableModals,
    EntityTableSelection<TEntity>,
    EntityTableActions,
    EntityTableSearch,
    EntityTableQuery {
  /** Data table state (tabs, filters, sort) */
  dataTableState: {
    tabs: ReturnType<typeof DataTable.useDataTable<TSortableFields>>['tabs'];
    filters: ReturnType<typeof DataTable.useDataTable<TSortableFields>>['filters'];
    sort: ReturnType<typeof DataTable.useDataTable<TSortableFields>>['sort'];
  };
}

/**
 * A reusable hook for managing entity table state including:
 * - Modal/drawer state management
 * - URL-based entity selection with mode distinction
 * - Search functionality
 * - Pagination
 * - Data table state (tabs, filters, sorting)
 * - CRUD action handlers
 * - URL synchronization
 */
export function useEntityTable<TSortableFields extends Record<string, any>, TEntity = any>(
  config: EntityTableConfig<TSortableFields>
): EntityTableReturn<TSortableFields, TEntity> {
  const { page, limit, setLimit, setPage } = usePagination();
  const [searchParams, setSearchParams] = useSearchParams();

  // Modal/drawer state management
  const [createModalOpened, { open: openCreateModal, close: closeCreateModal }] =
    useDisclosure(false);
  const [editModalOpened, { open: openEditModal, close: closeEditModal }] = useDisclosure(false);
  const [detailDrawerOpened, { open: openDetailDrawer, close: closeDetailDrawer }] =
    useDisclosure(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] =
    useDisclosure(false);

  // Entity selection state
  const [entityToDelete, setEntityToDelete] = useState<TEntity | null>(null);

  // URL-based selection
  const selectedEntityId = searchParams.get('id');
  const selectedMode = searchParams.get('mode') as 'view' | 'edit' | null;

  // Search state
  const [search, setSearch] = useState(config.defaultSearch || '');

  // Data table state
  const { tabs, filters, sort } = DataTable.useDataTable<TSortableFields>({
    sortConfig: config.sortConfig,
    tabsConfig: config.tabsConfig,
  });

  // Create filter JSON for backend
  const filterJson = (() => {
    // base filter from tab
    let baseFilter: Record<string, any> = {};

    if (config.createFilterJson && tabs.value) {
      const tabFilter = config.createFilterJson(tabs.value);
      if (tabFilter) {
        try {
          baseFilter = JSON.parse(tabFilter);
        } catch {
          // if createFilterJson returned something that's not JSON, ignore
          baseFilter = {};
        }
      }
    } else if (tabs.value && tabs.value !== '*') {
      baseFilter = { role: tabs.value };
    }

    // merge with any column filters from DataTable
    const merged = { ...(baseFilter || {}), ...(filters.query || {}) };

    return Object.keys(merged).length > 0 ? JSON.stringify(merged) : undefined;
  })();

  // Convert sort format from "field:direction" to JSON format expected by backend
  const sortJson = useMemo(() => {
    if (sort.query) {
      const [field, direction] = sort.query.split(':');
      return JSON.stringify({ [field]: direction.toUpperCase() });
    }
    return undefined;
  }, [sort.query]);

  // Handle URL-based entity selection with mode distinction
  useEffect(() => {
    if (selectedEntityId && selectedMode) {
      if (selectedMode === 'view' && !detailDrawerOpened) {
        // Close edit modal if open and open detail drawer
        if (editModalOpened) {
          closeEditModal();
        }
        openDetailDrawer();
      } else if (selectedMode === 'edit' && !editModalOpened) {
        // Close detail drawer if open and open edit modal
        if (detailDrawerOpened) {
          closeDetailDrawer();
        }
        openEditModal();
      }
    } else if (!selectedEntityId || !selectedMode) {
      // Clear all modals/drawers when no selection
      if (detailDrawerOpened) {
        closeDetailDrawer();
      }
      if (editModalOpened) {
        closeEditModal();
      }
    }
  }, [
    selectedEntityId,
    selectedMode,
    detailDrawerOpened,
    editModalOpened,
    openDetailDrawer,
    openEditModal,
    closeDetailDrawer,
    closeEditModal,
  ]);

  // Reset to first page when search or filters change
  useEffect(() => {
    setPage(1);
  }, [search, filters.query, setPage]);
  // Action handlers
  const handleViewEntity = useCallback(
    (entityId: string) => {
      setSearchParams({ id: entityId, mode: 'view' });
    },
    [setSearchParams]
  );

  const handleEditEntity = useCallback(
    (entityId: string) => {
      setSearchParams({ id: entityId, mode: 'edit' });
    },
    [setSearchParams]
  );

  const handleDeleteEntity = useCallback(
    (entityId: string, entities: TEntity[]) => {
      const entity = entities.find((e: any) => e.id === entityId);
      if (entity) {
        setEntityToDelete(entity);
        openDeleteModal();
      }
    },
    [setEntityToDelete, openDeleteModal]
  );

  // Function to clear selected entity and mode from URL
  const clearSelectedEntity = useCallback(() => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.delete('id');
      newParams.delete('mode');
      return newParams;
    });
  }, [setSearchParams]);

  // Enhanced close handlers that clear the URL param
  const handleCloseEditModal = useCallback(() => {
    clearSelectedEntity();
  }, [clearSelectedEntity]);

  const handleCloseDetailDrawer = useCallback(() => {
    clearSelectedEntity();
  }, [clearSelectedEntity]);

  const handleCancelDelete = useCallback(() => {
    setEntityToDelete(null);
  }, [setEntityToDelete]);

  return {
    // Modal/drawer state
    createModalOpened,
    openCreateModal,
    closeCreateModal,
    editModalOpened,
    openEditModal,
    closeEditModal,
    detailDrawerOpened,
    openDetailDrawer,
    closeDetailDrawer,
    deleteModalOpened,
    openDeleteModal,
    closeDeleteModal,

    // Selection state
    selectedEntityId,
    selectedMode,
    entityToDelete,
    setEntityToDelete,
    clearSelectedEntity,

    // Action handlers
    handleViewEntity,
    handleEditEntity,
    handleDeleteEntity,
    handleCloseEditModal,
    handleCloseDetailDrawer,
    handleCancelDelete,

    // Search
    search,
    setSearch,

    // Query params
    page,
    limit,
    setPage,
    setLimit,
    filterJson,
    sortJson,

    // Data table state
    dataTableState: {
      tabs,
      filters,
      sort,
    },
  };
}
