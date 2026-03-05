import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Comprobantes from "./pages/Comprobantes";
import EmitirFactura from "./pages/Emitirfactura";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/comprobantes" element={<Comprobantes />} />
        <Route path="/emitir-factura" element={<EmitirFactura />} />
      </Routes>
    </Router>
  );
}

export default App;