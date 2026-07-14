import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { Layout } from "./components/Layout";
import { MessageProvider } from "./context/MessageProvider";
import Activity from "./pages/Activity";
import Compose from "./pages/Compose";
import Overview from "./pages/Overview";

function App() {
  return (
    <MessageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout title="Overview" />}>
            <Route index element={<Overview />} />
          </Route>
          <Route element={<Layout title="Compose" />}>
            <Route path="compose" element={<Compose />} />
          </Route>
          <Route element={<Layout title="Activity" />}>
            <Route path="activity" element={<Activity />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" richColors closeButton />
    </MessageProvider>
  );
}

export default App;
