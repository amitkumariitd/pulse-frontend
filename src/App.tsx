import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { PlaceOrderPage } from './pages/PlaceOrderPage';
import { ActiveOrdersPage } from './pages/ActiveOrdersPage';
import { HistoricalOrdersPage } from './pages/HistoricalOrdersPage';
import { ProfitLossPage } from './pages/ProfitLossPage';

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<PlaceOrderPage />} />
          <Route path="/orders/active" element={<ActiveOrdersPage />} />
          <Route path="/orders/historical" element={<HistoricalOrdersPage />} />
          <Route path="/pnl" element={<ProfitLossPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
