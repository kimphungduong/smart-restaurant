import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminTablesPage, QrDetailPage, QrPrintPage } from './tables';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/tables" replace />} />
      <Route path="/tables" element={<AdminTablesPage />} />
      <Route path="/tables/print" element={<QrPrintPage />} />
      <Route path="/tables/:id/qr" element={<QrDetailPage />} />
    </Routes>
  );
}
