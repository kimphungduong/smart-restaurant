import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminTablesPage } from './tables';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/tables" replace />} />
      <Route path="/tables" element={<AdminTablesPage />} />
    </Routes>
  );
}
