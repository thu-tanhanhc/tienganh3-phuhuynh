import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { curriculum } from './data';
import { HomePage } from './pages/HomePage';
import { UnitPage } from './pages/UnitPage';
import { ReviewPage } from './pages/ReviewPage';
import { QrSheetPage } from './pages/QrSheetPage';

export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        {curriculum.units.map((u) => (
          <Route key={u.slug} path={u.route} element={<UnitPage unitId={u.id} />} />
        ))}
        {curriculum.reviews.map((r) => (
          <Route key={r.slug} path={r.route} element={<ReviewPage reviewId={r.id} />} />
        ))}
        <Route path="/qr-sheet" element={<QrSheetPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
