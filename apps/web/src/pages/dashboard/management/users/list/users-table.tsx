import { useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { User } from '@/api/entities';
import { AddButton, RefreshButton } from '@/components/buttons';
import { DataTable } from '@/components/data-table';
import { SearchInput } from '@/components/forms/search-input';
import { LinkChip } from '@/components/link-chip';
import { ConfirmModal } from '@/components/modals';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  useDateFilter,
  useDateFilterClearEffect,
  useDeleteUser,
  useEntityTable,
  useGetUsers,
} from '@/hooks';
import { paths } from '@/routes';
import { firstLetters } from '@/utilities/';
import { formatDate } from '@/utilities/date';
import {
  CreateUserModal,
  EditUserModal,
  UserDetailDrawer,
  UserRoleBadge,
  UserStatusBadge,
} from './components';

type SortableFields = Pick<User, 'fullName' | 'username' | 'createdAt' | 'status'>;

interface UserTableColumn {
  accessor: keyof User | 'actions';
  title: string;
  width?: number;
  sortable?: boolean;
  filtering?: boolean;
  filter?: React.ReactNode;
  noWrap?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  render?: (user: User) => React.ReactNode;
}

export function UsersTable() {
  // Use the reusable entity table hook
  const {
    // Modal/drawer state
    createModalOpened,
    openCreateModal,
    closeCreateModal,
    editModalOpened,
    detailDrawerOpened,
    deleteModalOpened,
    closeDeleteModal,

    // Selection state
    selectedEntityId: selectedUserId,
    entityToDelete: userToDelete,
    setEntityToDelete: setUserToDelete,

    // Action handlers
    handleViewEntity: handleViewUser,
    handleEditEntity: handleEditUser,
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
    dataTableState: { tabs, filters, sort },
  } = useEntityTable<SortableFields, User>({
    sortConfig: {
      direction: 'asc',
      column: 'fullName',
    },
    tabsConfig: {
      tabs: [
        {
          value: '*',
          label: 'Tất cả',
        },
        {
          value: 'ADMIN',
          label: 'Admin',
          color: 'blue',
        },
        {
          value: 'BASIC',
          label: 'Basic',
          color: 'teal',
        },
        {
          value: 'WAITER',
          label: 'Phục vụ',
          color: 'orange',
        },
        {
          value: 'KITCHEN_STAFF',
          label: 'Bếp',
          color: 'red',
        },
      ],
    },
    createFilterJson: (tabValue) =>
      tabValue !== '*' ? JSON.stringify({ role: tabValue }) : undefined,
  });

  // Date filters for createdAt and updatedAt
  const createdAtFilter = useDateFilter({
    name: 'createdAt',
    label: 'Created at',
    onChange: filters.change,
  });

  useDateFilterClearEffect(filters.filters.createdAt, createdAtFilter.reset);

  const updatedAtFilter = useDateFilter({
    name: 'updatedAt',
    label: 'Updated at',
    onChange: filters.change,
  });

  useDateFilterClearEffect(filters.filters.updatedAt, updatedAtFilter.reset);

  // Delete user mutation
  const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser();

  // Use the GET users hook with debounced search included
  const { data, isLoading, refetch, isFetching } = useGetUsers({
    query: {
      page,
      limit,
      filter: filterJson,
      sort: sortJson,
      search: search || undefined,
    },
  });

  // Extract users and meta from the response
  const users = useMemo(() => data?.data ?? [], [data?.data]);
  const meta = data?.meta;

  // Status filter options
  const statusFilterValue = filters.filters.status?.value as string | undefined;

  // Handle delete user - uses the generic handler from the hook
  const handleDeleteUser = useCallback(
    (userId: string) => {
      handleDeleteEntity(userId, users);
    },
    [handleDeleteEntity, users]
  );
  // Handle actual delete confirmation
  const handleConfirmDelete = useCallback(() => {
    if (!userToDelete) {
      return;
    }

    deleteUser(
      {
        model: userToDelete,
        route: { id: userToDelete.id },
      },
      {
        onSuccess: () => {
          toast.success(`User "${userToDelete.fullName}" has been deleted successfully`);
          closeDeleteModal();
          setUserToDelete(null);
        },
        onError: (error) => {
          toast.error(error?.message || 'Failed to delete user');
        },
      }
    );
  }, [userToDelete, deleteUser, closeDeleteModal, setUserToDelete]);

  const columns: UserTableColumn[] = useMemo(
    () => [
      {
        accessor: 'id',
        title: 'User ID',
        width: 156,
        render: (user: User) => (
          <LinkChip href={paths.dashboard.management.users.view?.(user.id) || '#'}>
            {user.id.slice(0, 8)}...
          </LinkChip>
        ),
      },
      {
        accessor: 'fullName',
        title: 'Name',
        sortable: true,
        render: (user: User) => (
          <div className="flex items-center gap-3 min-w-0">
            <Avatar>
              <AvatarFallback>{firstLetters(user.fullName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 max-w-64">
              <div className="truncate">{user.fullName}</div>
              <div className="text-sm text-muted-foreground truncate">@{user.username}</div>
            </div>
          </div>
        ),
      },
      {
        accessor: 'email',
        title: 'Email',
        width: 240,
        render: (user: User) => (
          <div className="truncate" title={user.email}>
            {user.email}
          </div>
        ),
      },
      {
        accessor: 'role',
        title: 'Role',
        width: 140,
        render: (user: User) => <UserRoleBadge role={user.role} className="w-full" />,
      },
      {
        accessor: 'status',
        title: 'Status',
        width: 120,
        filtering: Boolean(filters.filters.status),
        filter: (
          <RadioGroup
            value={statusFilterValue ?? ''}
            onValueChange={(value) =>
              filters.change({
                name: 'status',
                label: 'Status',
                value: value || undefined,
                valueLabel: value || undefined,
              })
            }
          >
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="ACTIVE" id="status-active" />
                <Label htmlFor="status-active" className="font-normal cursor-pointer">
                  Active
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="INACTIVE" id="status-inactive" />
                <Label htmlFor="status-inactive" className="font-normal cursor-pointer">
                  Inactive
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="SUSPENDED" id="status-suspended" />
                <Label htmlFor="status-suspended" className="font-normal cursor-pointer">
                  Suspended
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="PENDING" id="status-pending" />
                <Label htmlFor="status-pending" className="font-normal cursor-pointer">
                  Pending
                </Label>
              </div>
            </div>
          </RadioGroup>
        ),
        render: (user: User) => <UserStatusBadge status={user.status} className="w-full" />,
      },
      {
        accessor: 'createdAt',
        title: 'Created at',
        noWrap: true,
        width: 140,
        sortable: true,
        filtering: Boolean(filters.filters.createdAt),
        filter: (
          <DataTable.DateFilter
            value={createdAtFilter.value}
            onChange={createdAtFilter.handleChange}
            placeholder="Filter by creation date"
          />
        ),
        render: (user: User) => formatDate(user.createdAt),
      },
      {
        accessor: 'updatedAt',
        title: 'Updated at',
        noWrap: true,
        width: 140,
        filtering: Boolean(filters.filters.updatedAt),
        filter: (
          <DataTable.DateFilter
            value={updatedAtFilter.value}
            onChange={updatedAtFilter.handleChange}
            placeholder="Filter by updated date"
          />
        ),
        render: (user: User) => formatDate(user.updatedAt),
      },
      {
        accessor: 'actions',
        title: 'Actions',
        textAlign: 'right',
        width: 100,
        render: (user: User) => (
          <DataTable.Actions
            onView={() => handleViewUser(user.id)}
            onEdit={() => handleEditUser(user.id)}
            onDelete={() => handleDeleteUser(user.id)}
          />
        ),
      },
    ],
    [
      handleViewUser,
      handleEditUser,
      handleDeleteUser,
      filters,
      createdAtFilter,
      updatedAtFilter,
      statusFilterValue,
    ]
  );

  return (
    <>
      <DataTable.Container>
        <DataTable.Title
          title="Users"
          description="List of all users"
          actions={
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput
                placeholder="Search users"
                defaultValue={search}
                onSearch={setSearch}
                className="w-full sm:w-64 min-w-0"
              />
              <div className="flex items-center gap-2">
                <RefreshButton
                  onClick={() => refetch()}
                  label="Refresh users"
                  disabled={isFetching}
                />
                <AddButton
                  variant="outline"
                  className="border-black-250"
                  onClick={openCreateModal}
                  label="Thêm người dùng mới"
                >
                  <span className="hidden md:inline">Thêm người dùng mới</span>
                </AddButton>
              </div>
            </div>
          }
        />
        <DataTable.Tabs tabs={tabs.tabs} onChange={tabs.change} />
        <DataTable.Filters filters={filters.filters} onClear={filters.clear} />
        <DataTable.Content>
          <DataTable.Table
            minHeight={240}
            noRecordsText={DataTable.noRecordsText('user')}
            recordsPerPageLabel={DataTable.recordsPerPageLabel('users')}
            paginationText={DataTable.paginationText('users')}
            page={page}
            records={users}
            fetching={isLoading}
            onPageChange={setPage}
            recordsPerPage={limit}
            totalRecords={meta?.totalItems ?? 0}
            onRecordsPerPageChange={setLimit}
            recordsPerPageOptions={[5, 15, 30]}
            sortStatus={sort.status}
            onSortStatusChange={sort.change}
            columns={columns}
          />
        </DataTable.Content>
      </DataTable.Container>

      <CreateUserModal opened={createModalOpened} onClose={closeCreateModal} />
      <EditUserModal
        opened={editModalOpened}
        onClose={handleCloseEditModal}
        userId={selectedUserId}
      />
      <UserDetailDrawer
        opened={detailDrawerOpened}
        onClose={handleCloseDetailDrawer}
        userId={selectedUserId}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
      />
      <ConfirmModal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title="Delete User"
        message={
          userToDelete ? (
            <>
              Are you sure you want to delete <strong>{userToDelete.fullName}</strong>?
              <br />
              This action cannot be undone.
            </>
          ) : (
            'Are you sure you want to delete this user?'
          )
        }
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="red"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
}
