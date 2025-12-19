import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/services/api-client';
import type { Table, TableFilters } from '@/types/table.types';
import { useReactToPrint } from 'react-to-print';
import QRCode from 'react-qr-code';

export default function QrPrintPage() {
  const navigate = useNavigate();
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filterLocation, setFilterLocation] = useState<string>('all');
  
  // Print Config
  const [paperSize, setPaperSize] = useState('A4');
  const [columns, setColumns] = useState(3);
  const [showLogo, setShowLogo] = useState(true);
  const [wifiSsid, setWifiSsid] = useState('SmartRest_Guest');
  const [wifiPass, setWifiPass] = useState('welcome123');

  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getTables({ sortBy: 'tableNumber', sortOrder: 'ASC' });
      setTables(data);
      // Default select all
      setSelectedIds(new Set(data.filter((t: Table) => t.qrToken).map((t: Table) => t.id)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const locations = Array.from(new Set(tables.map((t: Table) => t.location).filter(Boolean)));
  
  const filteredTables = tables.filter((t: Table) => {
      if (filterLocation !== 'all' && t.location !== filterLocation) return false;
      return true;
  });

  const handleSelectAll = (checked: boolean) => {
      if (checked) {
          const ids = filteredTables.filter(t => t.qrToken).map(t => t.id);
          setSelectedIds(new Set(ids));
      } else {
          setSelectedIds(new Set());
      }
  };

  const toggleSelect = (id: string) => {
      const newSet = new Set(selectedIds);
      if (newSet.has(id)) {
          newSet.delete(id);
      } else {
          newSet.add(id);
      }
      setSelectedIds(newSet);
  };

  const getSelectedTables = () => {
      return tables.filter(t => selectedIds.has(t.id));
  }

  const handlePrint = useReactToPrint({
      content: () => printRef.current,
      documentTitle: 'QR-Codes-Batch',
  } as any);
  
  const handleExportZip = async () => {
       try {
        const blob = await apiClient.downloadAllQrCodes('zip');
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `all-table-qr-codes.zip`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (err: any) {
        alert('Lỗi khi tải ZIP: ' + err.message);
      }
  }

    const handleExportPdfBackend = async () => {
       try {
        const blob = await apiClient.downloadAllQrCodes('pdf');
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `all-tables-qr-codes.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (err: any) {
        alert('Lỗi khi tải PDF: ' + err.message);
      }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark text-text-main dark:text-white">
        {/* Sidebar Controls */}
        <aside className="w-96 flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a120b] shadow-sm z-10">
            <div className="p-6 pb-2">
                <div className="flex items-center gap-2 mb-2 cursor-pointer text-gray-500 hover:text-primary" onClick={() => navigate('/admin/tables')}>
                    <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                    <span className="text-sm font-medium">Quay lại</span>
                </div>
                <h1 className="text-2xl font-black leading-tight tracking-[-0.033em] mb-1">In & Xuất QR</h1>
                <p className="text-text-secondary text-sm">Chọn bàn để tạo mã in hàng loạt</p>
            </div>
            
             <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3 py-2">
                    <input 
                        type="checkbox" 
                        checked={selectedIds.size > 0 && selectedIds.size === filteredTables.filter(t => t.qrToken).length}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary" 
                    />
                    <label className="font-bold text-sm select-none">Chọn tất cả ({filteredTables.length} bàn)</label>
                </div>
                
                 <select 
                    value={filterLocation}
                    onChange={(e) => setFilterLocation(e.target.value)}
                    className="w-full mt-2 text-sm rounded-lg border-gray-200 bg-[#f5f2f0] py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
                 >
                     <option value="all">Tất cả khu vực</option>
                     {locations.map(loc => (
                         <option key={loc} value={loc || ''}>{loc}</option>
                     ))}
                 </select>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {filteredTables.map((table: Table) => (
                    <div key={table.id} className={`flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 border ${selectedIds.has(table.id) ? 'border-primary/30 bg-primary/5' : 'border-transparent'}`} onClick={() => table.qrToken && toggleSelect(table.id)}>
                        <div className="flex items-center gap-3">
                             <input 
                                type="checkbox" 
                                checked={selectedIds.has(table.id)}
                                disabled={!table.qrToken}
                                onChange={() => {}}
                                className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" 
                            />
                            <div>
                                <p className={`text-sm font-medium ${!table.qrToken && 'text-gray-400'}`}>{table.tableNumber}</p>
                                <p className="text-xs text-text-secondary">{table.location}</p>
                            </div>
                        </div>
                        {!table.qrToken && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded">Chưa có QR</span>}
                    </div>
                ))}
                {filteredTables.length === 0 && <p className="text-center text-gray-500 text-sm py-4">Không tìm thấy bàn nào</p>}
            </div>

            {/* Config Panel */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 dark:bg-[#2c2016] space-y-4">
                 <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">Cấu hình in</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-xs font-medium mb-1 text-gray-600 dark:text-gray-400">Khổ giấy</label>
                        <select value={paperSize} onChange={(e) => setPaperSize(e.target.value)} className="w-full text-xs rounded-lg border-gray-300">
                            <option value="A4">A4 (210x297)</option>
                            <option value="Letter">Letter</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium mb-1 text-gray-600 dark:text-gray-400">Số cột</label>
                        <select value={columns} onChange={(e) => setColumns(Number(e.target.value))} className="w-full text-xs rounded-lg border-gray-300">
                            <option value="2">2 Cột</option>
                            <option value="3">3 Cột</option>
                            <option value="4">4 Cột</option>
                        </select>
                    </div>
                </div>
                 <label className="flex items-center gap-2">
                    <input type="checkbox" checked={showLogo} onChange={e => setShowLogo(e.target.checked)} className="rounded text-primary focus:ring-primary" />
                    <span className="text-xs font-medium">Logo nhà hàng</span>
                </label>
                 <div className="bg-white dark:bg-black/20 p-2 rounded border border-gray-200 dark:border-gray-700 space-y-2">
                    <div className="relative">
                        <span className="absolute left-2 top-1.5 text-gray-400 material-symbols-outlined text-[14px]">wifi</span>
                        <input className="w-full text-xs border-gray-200 dark:border-gray-600 rounded pl-7 py-1" placeholder="Tên WiFi (SSID)" value={wifiSsid} onChange={e => setWifiSsid(e.target.value)}/>
                    </div>
                    <div className="relative">
                        <span className="absolute left-2 top-1.5 text-gray-400 material-symbols-outlined text-[14px]">key</span>
                        <input className="w-full text-xs border-gray-200 dark:border-gray-600 rounded pl-7 py-1" placeholder="Mật khẩu WiFi" value={wifiPass} onChange={e => setWifiPass(e.target.value)}/>
                    </div>
                </div>
            </div>
        </aside>

        {/* Main Preview Area */}
        <main className="flex-1 flex flex-col bg-[#f0f2f5] dark:bg-[#0f0f0f] relative overflow-hidden">
             <div className="flex items-center justify-between px-8 py-4 bg-white/90 dark:bg-[#1a120b]/90 backdrop-blur-sm z-20 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
                <div className="flex flex-col">
                    <h2 className="text-lg font-bold">Xem trước bản in</h2>
                    <p className="text-xs text-green-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        Đã chọn {getSelectedTables().length} bàn
                    </p>
                </div>
                 <div className="flex gap-3">
                    <button onClick={handleExportZip} className="flex items-center gap-2 px-4 h-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 transition-all shadow-sm text-sm font-medium">
                        <span className="material-symbols-outlined text-[18px]">folder_zip</span>
                        <span>ZIP PNG</span>
                    </button>
                    <button onClick={handleExportPdfBackend} className="flex items-center gap-2 px-4 h-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 transition-all shadow-sm text-sm font-medium">
                         <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                        <span>PDF (Backend)</span>
                    </button>
                    <button onClick={handlePrint} className="flex items-center gap-2 px-6 h-10 bg-primary hover:bg-[#e0650e] text-white rounded-xl font-bold text-sm shadow-lg shadow-orange-500/20 transition-all active:scale-95">
                        <span className="material-symbols-outlined text-[20px]">print</span>
                        <span>In Trang Này (PDF)</span>
                    </button>
                </div>
            </div>

            {/* Printable Content */}
            <div className="flex-1 overflow-auto py-6 px-8 flex justify-center items-start">
                 <div ref={printRef} className="bg-white text-black p-8 shadow-2xl w-[794px] my-4" style={{ width: '210mm', minHeight: '297mm' }}>
                    <div className="w-full text-center text-[10px] text-gray-300 mb-4 not-printable">
                         Preview Mode included in Print
                    </div>
                    
                    <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                        {getSelectedTables().map((table: Table) => (
                            <div key={table.id} className="border border-gray-200 p-4 rounded-xl flex flex-col items-center justify-between aspect-[3/4] bg-white relative break-inside-avoid">
                                <div className="text-center mt-1">
                                    <p className="text-[9px] uppercase tracking-[0.2em] font-black text-gray-400">Smart Restaurant</p>
                                </div>
                                <div className="w-32 h-32 bg-white p-1 my-2">
                                     <QRCode 
                                        value={table.qrToken ? `http://localhost:5173/customer/menu?token=${table.qrToken}` : ''} 
                                        size={128}
                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                        viewBox={`0 0 256 256`}
                                    />
                                </div>
                                <div className="text-center w-full space-y-1">
                                    <h3 className="text-3xl font-black text-gray-900 tracking-tight">{table.tableNumber}</h3>
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{table.location}</p>
                                </div>
                                <div className="bg-primary/10 rounded-full py-1.5 px-4 my-2">
                                    <p className="text-[11px] font-bold text-primary flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[14px]">photo_camera</span>
                                        Quét để gọi món
                                    </p>
                                </div>
                                <div className="w-full pt-3 mt-1 border-t border-dashed border-gray-200">
                                    <div className="flex flex-col items-center text-center">
                                        <div className="flex items-center gap-1.5 text-gray-600 mb-0.5">
                                            <span className="material-symbols-outlined text-[14px]">wifi</span>
                                            <span className="text-[10px] font-bold">{wifiSsid}</span>
                                        </div>
                                        <p className="text-[9px] text-gray-400 font-mono">Pass: {wifiPass}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>
            </div>
        </main>
    </div>
  );
}
