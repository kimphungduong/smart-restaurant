import { useEffect, useState } from 'react';
import { FiChevronDown, FiChevronUp, FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { apiClient } from '@/services/api-client';

interface ModifierOption {
  id: string;
  name: string;
  priceAdjustment: number;
  status: string;
  displayOrder: number;
}

interface ModifierGroup {
  id: string;
  name: string;
  selectionType: 'single' | 'multiple';
  isRequired: boolean;
  minSelections: number;
  maxSelections?: number;
  displayOrder: number;
  status: string;
  options: ModifierOption[];
}

export default function ModifierGroupsPage() {
  const [groups, setGroups] = useState<ModifierGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  // Form states
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ModifierGroup | null>(null);
  const [showOptionForm, setShowOptionForm] = useState<string | null>(null);
  const [editingOption, setEditingOption] = useState<ModifierOption | null>(null);

  // Group form data
  const [groupForm, setGroupForm] = useState({
    name: '',
    selectionType: 'single' as 'single' | 'multiple',
    isRequired: false,
    minSelections: 0,
    maxSelections: 1,
  });

  // Option form data
  const [optionForm, setOptionForm] = useState({
    name: '',
    priceAdjustment: 0,
  });

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getModifierGroups();
      setGroups(data);
    } catch (err: any) {
      setError(err.message || 'Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGroup = async () => {
    try {
      if (editingGroup) {
        await apiClient.updateModifierGroup(editingGroup.id, groupForm);
      } else {
        await apiClient.createModifierGroup(groupForm);
      }
      setShowGroupForm(false);
      setEditingGroup(null);
      setGroupForm({
        name: '',
        selectionType: 'single',
        isRequired: false,
        minSelections: 0,
        maxSelections: 1,
      });
      loadGroups();
    } catch (err: any) {
      setError(err.message || 'Lỗi lưu nhóm modifier');
    }
  };

  const handleDeleteGroup = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa nhóm này?')) return;
    try {
      await apiClient.deleteModifierGroup(id);
      loadGroups();
    } catch (err: any) {
      setError(err.message || 'Lỗi xóa nhóm');
    }
  };

  const handleEditGroup = (group: ModifierGroup) => {
    setEditingGroup(group);
    setGroupForm({
      name: group.name,
      selectionType: group.selectionType,
      isRequired: group.isRequired,
      minSelections: group.minSelections,
      maxSelections: group.maxSelections || 1,
    });
    setShowGroupForm(true);
  };

  const handleSaveOption = async (groupId: string) => {
    try {
      if (editingOption) {
        await apiClient.updateModifierOption(editingOption.id, optionForm);
      } else {
        await apiClient.createModifierOption(groupId, optionForm);
      }
      setShowOptionForm(null);
      setEditingOption(null);
      setOptionForm({ name: '', priceAdjustment: 0 });
      loadGroups();
    } catch (err: any) {
      setError(err.message || 'Lỗi lưu tùy chọn');
    }
  };

  const handleDeleteOption = async (optionId: string) => {
    if (!confirm('Bạn có chắc muốn xóa tùy chọn này?')) return;
    try {
      await apiClient.deleteModifierOption(optionId);
      loadGroups();
    } catch (err: any) {
      setError(err.message || 'Lỗi xóa tùy chọn');
    }
  };

  const handleEditOption = (groupId: string, option: ModifierOption) => {
    setEditingOption(option);
    setOptionForm({
      name: option.name,
      priceAdjustment: Number(option.priceAdjustment),
    });
    setShowOptionForm(groupId);
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2 text-[#8c725f]">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-[1000px]">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-[#181411]">
              Nhóm Tùy chọn (Modifiers)
            </h1>
            <p className="text-[#8c725f] text-sm">
              Quản lý các nhóm tùy chọn như Size, Topping, Đường đá...
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/admin/menu"
              className="flex h-10 items-center gap-2 rounded-xl bg-white border border-[#e6e2de] px-4 text-[#181411] text-sm font-bold hover:bg-gray-50"
            >
              ← Về Menu
            </Link>
            <button
              onClick={() => {
                setShowGroupForm(true);
                setEditingGroup(null);
                setGroupForm({
                  name: '',
                  selectionType: 'single',
                  isRequired: false,
                  minSelections: 0,
                  maxSelections: 1,
                });
              }}
              className="flex h-10 items-center gap-2 rounded-xl bg-primary hover:bg-[#e0650f] px-5 text-white text-sm font-bold shadow-md"
            >
              <FiPlus className="text-lg" /> Thêm Nhóm
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-500">
              ✕
            </button>
          </div>
        )}

        {/* Group Form Modal */}
        {showGroupForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <h2 className="text-lg font-bold mb-4">
                {editingGroup ? 'Sửa Nhóm' : 'Thêm Nhóm Mới'}
              </h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Tên nhóm *</label>
                  <input
                    type="text"
                    value={groupForm.name}
                    onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                    placeholder="VD: Kích cỡ, Topping..."
                    className="w-full h-10 px-3 border border-[#e6e2de] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Loại chọn</label>
                  <select
                    value={groupForm.selectionType}
                    onChange={(e) =>
                      setGroupForm({
                        ...groupForm,
                        selectionType: e.target.value as 'single' | 'multiple',
                      })
                    }
                    className="w-full h-10 px-3 border border-[#e6e2de] rounded-lg text-sm"
                  >
                    <option value="single">Chọn 1 (Single)</option>
                    <option value="multiple">Chọn nhiều (Multiple)</option>
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={groupForm.isRequired}
                    onChange={(e) => setGroupForm({ ...groupForm, isRequired: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label className="text-sm">Bắt buộc chọn</label>
                </div>
                {groupForm.selectionType === 'multiple' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Chọn tối thiểu</label>
                      <input
                        type="number"
                        value={groupForm.minSelections}
                        onChange={(e) =>
                          setGroupForm({ ...groupForm, minSelections: Number(e.target.value) })
                        }
                        min={0}
                        className="w-full h-10 px-3 border border-[#e6e2de] rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Chọn tối đa</label>
                      <input
                        type="number"
                        value={groupForm.maxSelections}
                        onChange={(e) =>
                          setGroupForm({ ...groupForm, maxSelections: Number(e.target.value) })
                        }
                        min={1}
                        className="w-full h-10 px-3 border border-[#e6e2de] rounded-lg text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowGroupForm(false)}
                  className="px-4 h-10 rounded-lg border border-[#e6e2de] text-sm font-medium"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveGroup}
                  className="px-4 h-10 rounded-lg bg-primary text-white text-sm font-bold"
                >
                  Lưu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Groups List */}
        <div className="flex flex-col gap-4">
          {groups.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center border border-[#e6e2de]">
              <p className="text-[#8c725f]">Chưa có nhóm tùy chọn nào.</p>
            </div>
          ) : (
            groups.map((group) => (
              <div
                key={group.id}
                className="bg-white rounded-xl shadow-sm border border-[#e6e2de] overflow-hidden"
              >
                {/* Group Header */}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                  onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)}
                >
                  <div className="flex items-center gap-3">
                    {expandedGroup === group.id ? <FiChevronUp /> : <FiChevronDown />}
                    <div>
                      <h3 className="font-bold text-[#181411]">{group.name}</h3>
                      <p className="text-xs text-[#8c725f]">
                        {group.selectionType === 'single' ? 'Chọn 1' : 'Chọn nhiều'} •
                        {group.isRequired ? ' Bắt buộc' : ' Tùy chọn'} •{group.options?.length || 0}{' '}
                        tùy chọn
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleEditGroup(group)}
                      className="p-2 rounded-lg hover:bg-gray-100 text-[#8c725f]"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDeleteGroup(group.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>

                {/* Options (Expanded) */}
                {expandedGroup === group.id && (
                  <div className="border-t border-[#e6e2de] bg-[#faf9f8] p-4">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-medium text-sm text-[#181411]">Các tùy chọn</h4>
                      <button
                        onClick={() => {
                          setShowOptionForm(group.id);
                          setEditingOption(null);
                          setOptionForm({ name: '', priceAdjustment: 0 });
                        }}
                        className="flex items-center gap-1 text-sm text-primary font-medium"
                      >
                        <FiPlus /> Thêm
                      </button>
                    </div>

                    {/* Option Form */}
                    {showOptionForm === group.id && (
                      <div className="bg-white p-3 rounded-lg border border-[#e6e2de] mb-3">
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div>
                            <label className="text-xs font-medium mb-1 block">Tên tùy chọn *</label>
                            <input
                              type="text"
                              value={optionForm.name}
                              onChange={(e) =>
                                setOptionForm({ ...optionForm, name: e.target.value })
                              }
                              placeholder="VD: Size L, Thêm phô mai..."
                              className="w-full h-9 px-3 border border-[#e6e2de] rounded text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium mb-1 block">Giá thêm (VNĐ)</label>
                            <input
                              type="number"
                              value={optionForm.priceAdjustment}
                              onChange={(e) =>
                                setOptionForm({
                                  ...optionForm,
                                  priceAdjustment: Number(e.target.value),
                                })
                              }
                              className="w-full h-9 px-3 border border-[#e6e2de] rounded text-sm"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setShowOptionForm(null)}
                            className="px-3 h-8 text-sm border rounded"
                          >
                            Hủy
                          </button>
                          <button
                            onClick={() => handleSaveOption(group.id)}
                            className="px-3 h-8 text-sm bg-primary text-white rounded font-medium"
                          >
                            Lưu
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Options List */}
                    {group.options?.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {group.options.map((option) => (
                          <div
                            key={option.id}
                            className="flex items-center justify-between bg-white p-3 rounded-lg border border-[#e6e2de]"
                          >
                            <div>
                              <span className="font-medium text-[#181411]">{option.name}</span>
                              {Number(option.priceAdjustment) > 0 && (
                                <span className="ml-2 text-primary text-sm font-medium">
                                  +{Number(option.priceAdjustment).toLocaleString()}đ
                                </span>
                              )}
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleEditOption(group.id, option)}
                                className="p-1.5 rounded hover:bg-gray-100 text-[#8c725f]"
                              >
                                <FiEdit2 className="text-sm" />
                              </button>
                              <button
                                onClick={() => handleDeleteOption(option.id)}
                                className="p-1.5 rounded hover:bg-red-50 text-red-500"
                              >
                                <FiTrash2 className="text-sm" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#8c725f] text-center py-4">
                        Chưa có tùy chọn nào.
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
