import "../styles/emitir-factura.css";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

import DatePicker from "react-datepicker";
import { es } from "date-fns/locale";
import { supabase } from "../supabaseClient";
import logoVisualcont from "../assets/images/logo_visualcont.png";
import logoSunat from "../assets/images/logo_sunat.png";
import foto from "../assets/images/foto.jpg";

// ===== ICONOS DROPDOWN VENTAS =====
import iconLista from "../assets/images/icon_lista.png";
import iconCruz from "../assets/images/icon_cruz.png";
import iconVentana from "../assets/images/icon_ventana.png";
import iconBusqueda from "../assets/images/icon_busqueda.png";
import iconDenegado from "../assets/images/icon_denegado.png";
import iconVentas2 from "../assets/images/icon_ventas2.png";

export default function EmitirFactura() {
  const navigate = useNavigate();

  const [adminOpen, setAdminOpen] = useState(false);
  const adminRef = useRef(null);
  const fileInputRef = useRef(null);

  // ── Campos que SÍ se guardan ──
  const [fechaEmision, setFechaEmision] = useState(new Date());
  const [fechaVencimiento, setFechaVencimiento] = useState(null);
  const [tipoComprobante, setTipoComprobante] = useState("Factura Electrónica");
  const [serie, setSerie] = useState("F001");
  const [numero, setNumero] = useState("296");
  const [moneda, setMoneda] = useState("Soles [S/]");
  const [total, setTotal] = useState("");
  const [enviarPorCorreo, setEnviarPorCorreo] = useState(false);
  const [pdfArchivo, setPdfArchivo] = useState(null);
  const [totalItem, setTotalItem] = useState("");

  // ── Campos decorativos (texto libre) ──
  const [direccion, setDireccion] = useState("");
  const [condPago, setCondPago] = useState("");
  const [vendedor, setVendedor] = useState("");
  const [centroCosto, setCentroCosto] = useState("");
  const [tc, setTc] = useState("3.358");
  const [ordenCompra, setOrdenCompra] = useState("");

  // ── Feedback ──
  const [guardado, setGuardado] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState("");
  const [cargando, setCargando] = useState(false);

  const toggleAdmin = () => setAdminOpen(!adminOpen);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (adminRef.current && !adminRef.current.contains(event.target)) {
        setAdminOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePdfChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setPdfArchivo(file);
      setErrorGuardar("");
    } else if (file) {
      setErrorGuardar("Solo se permiten archivos PDF.");
      setPdfArchivo(null);
    }
  };

  const handleGuardar = async () => {
    // Validaciones
    if (!fechaEmision || !serie || !numero || !totalItem) {
      setErrorGuardar("Completa los campos obligatorios: Fecha Emisión, Serie, Número y Total.");
      return;
    }
    if (!pdfArchivo) {
      setErrorGuardar("Debes seleccionar un archivo PDF antes de guardar.");
      return;
    }

    setCargando(true);
    setErrorGuardar("");

    try {
      // 1 ── Subir el PDF a Supabase Storage
      const nombreArchivo = `${Date.now()}_${pdfArchivo.name.replace(/\s+/g, "_")}`;

      const { error: uploadError } = await supabase.storage
        .from("pdfs")
        .upload(nombreArchivo, pdfArchivo, { contentType: "application/pdf" });

      if (uploadError) throw new Error(`Error al subir PDF: ${uploadError.message}`);

      // 2 ── Obtener la URL pública del PDF
      const { data: urlData } = supabase.storage
        .from("pdfs")
        .getPublicUrl(nombreArchivo);

      const pdfUrl = urlData.publicUrl;

      // 3 ── Guardar los metadatos en la tabla comprobantes
      const { error: insertError } = await supabase
        .from("comprobantes")
        .insert({
          fecha_emision:     fechaEmision ? fechaEmision.toLocaleDateString("es-PE") : "",
          fecha_vencimiento: fechaVencimiento ? fechaVencimiento.toLocaleDateString("es-PE") : "",
          tipo_comprobante:  tipoComprobante,
          serie,
          numero,
          cliente:           "20467534026 AMERICA MOVIL PERU SAC",
          moneda,
          total:             parseFloat(totalItem) || 0,
          enviar_por_correo: enviarPorCorreo,
          pdf_nombre:        pdfArchivo.name,
          pdf_url:           pdfUrl,
        });

      if (insertError) throw new Error(`Error al guardar: ${insertError.message}`);

      // 4 ── Éxito
      setGuardado(true);
      setTimeout(() => setGuardado(false), 3500);

      // Limpiar formulario
      setFechaVencimiento(null);
      setSerie("F001");
      setNumero("");
      setTotalItem("");
      setPdfArchivo(null);
      setEnviarPorCorreo(false);
      if (fileInputRef.current) fileInputRef.current.value = "";

    } catch (err) {
      setErrorGuardar(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="dashboard-container">
      {/* ================= HEADER ================= */}
      <header className="dashboard-header">
        <div className="header-logos">
          <img src={logoVisualcont} alt="VisualCONT" className="logo-visualcont" />
          <img src={logoSunat} alt="SUNAT" className="logo-sunat" />
        </div>
        <div className="header-actions">
          <button className="btn-header">Servicio Técnico</button>
          <button className="btn-header">👤 A2B</button>
          <div className="admin-wrapper" ref={adminRef}>
            <button className="btn-header" onClick={toggleAdmin}>⚙️ Administración</button>
            {adminOpen && (
              <div className="admin-panel">
                <div className="admin-header">
                  <img src={foto} alt="Empresa" className="admin-logo" />
                  <h4>20607188905 A2B TELECOMUNICACIONES PERU S.A.C.</h4>
                  <p className="sunat-status"><span className="dot"></span> SUNAT - PRODUCCIÓN</p>
                </div>
                <div className="admin-section">
                  <p className="section-title">ADMINISTRACIÓN</p>
                  <ul>
                    <li>⚙ Configuración</li>
                    <li>⇄ Tipo de Cambio</li>
                    <li>{"</>"} Integración (APIREST)</li>
                    <li>🛡 Centinela <span className="badge">Nuevo</span></li>
                  </ul>
                </div>
                <div className="admin-section">
                  <p className="section-title">MANTENIMIENTO</p>
                  <ul>
                    <li>🏢 Sucursales</li><li>📍 Centro de Costos</li>
                    <li>🏦 Bancos</li><li>👥 Usuarios</li>
                    <li>⚖ Roles</li><li>📄 Condiciones de Pago</li>
                    <li>📅 Control de Cierre</li>
                  </ul>
                </div>
                <div className="admin-section">
                  <p className="section-title">FACTURADOR</p>
                  <ul>
                    <li>🆕 Último cambio <span className="badge">Nuevo</span></li>
                    <li>📰 Noticias</li>
                    <li>💾 Backup (copia de seguridad)</li>
                  </ul>
                </div>
                <div className="admin-section">
                  <p className="section-title">PERSONAL</p>
                  <ul>
                    <li>👤 Mi Perfil</li>
                    <li className="logout-item" onClick={handleLogout}>🚪 Cerrar sesión</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ================= NAVBAR ================= */}
      <nav className="dashboard-navbar">
        <li onClick={() => navigate("/dashboard")}>
          <button className="nav-item active">🏠 Inicio</button>
        </li>
        <li className="nav-item nav-dropdown">
          <img src={iconVentas2} alt="" className="dropdown-icon" />
          <span>Ventas ▾</span>
          <div className="dropdown-menu-ventas">
            <div className="dropdown-section">
              <p className="dropdown-title">COMPROBANTE DE PAGO (VENTA)</p>
              <ul>
                <li onClick={() => navigate("/comprobantes")}>
                  <img src={iconLista} alt="" className="dropdown-icon" />
                  <span>Lista de Comprobantes de Pago</span>
                </li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">ELECTRÓNICOS</p>
              <ul>
                <li onClick={() => navigate("/emitir-factura")}><img src={iconCruz} alt="" className="dropdown-icon" /><span>Emitir Factura Electrónica</span></li>
                <li><img src={iconCruz} alt="" className="dropdown-icon" /><span>Emitir Boleta Electrónica</span></li>
                <li><img src={iconCruz} alt="" className="dropdown-icon" /><span>Emitir Nota Crédito Electrónica</span></li>
                <li><img src={iconCruz} alt="" className="dropdown-icon" /><span>Emitir Nota Débito Electrónica</span></li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">INTERNOS</p>
              <ul>
                <li><img src={iconCruz} alt="" className="dropdown-icon" /><span>Crear Pedido de Venta</span></li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">CONSOLIDADO</p>
              <ul>
                <li><img src={iconVentana} alt="" className="dropdown-icon" /><span>Consistencia de Comprobantes de Pago</span></li>
                <li><img src={iconBusqueda} alt="" className="dropdown-icon" /><span>Consulta Integrada</span></li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">ANULACIONES</p>
              <ul>
                <li><img src={iconDenegado} alt="" className="dropdown-icon" /><span>Lista de Comunicación de Baja</span></li>
                <li><img src={iconCruz} alt="" className="dropdown-icon" /><span>Crear Comunicación de Baja</span></li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">RESUMEN DE BOLETAS DE VENTA Y NOTAS</p>
              <ul>
                <li><img src={iconLista} alt="" className="dropdown-icon" /><span>Lista de Resúmenes Diario</span></li>
                <li><img src={iconCruz} alt="" className="dropdown-icon" /><span>Crear Resumen Diario</span></li>
              </ul>
            </div>
          </div>
        </li>
        <button className="nav-item">👥 Socios de Negocio ▾</button>
        <button className="nav-item">📄 Artículos ▾</button>
        <button className="nav-item">📊 Reportes ▾</button>
      </nav>

      {/* ================= CONTENIDO ================= */}
      <main className="emitir-factura-main">
        <div className="breadcrumb">
          <span onClick={() => navigate("/comprobantes")} className="breadcrumb-link">Comprobantes de pago</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">Factura Electrónica</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">Crear</span>
        </div>

        <div className="top-actions">
          <div className="left-actions">
            <button className="btn-enviar-sunat">📤 Enviar a Sunat</button>
            <button className="btn-cancelar" onClick={() => navigate("/comprobantes")}>Cancelar</button>
          </div>
          <div className="right-actions">
            <button className="btn-opciones">Opciones ▾</button>
          </div>
        </div>

        <div className="estado-tabs">
          <button className="estado-tab">💾 Guardar Borrador</button>
          <button className="estado-tab active">📝 Borrador</button>
          <button className="estado-tab">✉️ Emitido</button>
        </div>

        {/* FORMULARIO 3 COLUMNAS */}
        <div className="formulario-container">

          {/* COL 1 */}
          <div className="form-col">
            <div className="form-group">
              <label>Cliente</label>
              <select className="form-select">
                <option>20467534026 AMERICA MOVIL PERU SAC</option>
              </select>
            </div>
            <div className="form-group">
              <label>Dirección</label>
              <input type="text" className="form-input" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Ingresar dirección" />
            </div>
            <div className="form-group">
              <label>Serie</label>
              <input
                type="text"
                className="form-input"
                value={serie}
                onChange={(e) => setSerie(e.target.value)}
                placeholder="Ej: F001"
              />
            </div>
            <div className="form-group">
              <label>Número <span className="info-icon">ⓘ</span></label>
              <div className="input-with-edit">
                <input type="number" className="form-input" value={numero} onChange={(e) => setNumero(e.target.value)} />
              </div>
            </div>
            <div className="form-group-toggle">
              <label className="toggle-switch">
                <input type="checkbox" checked={enviarPorCorreo} onChange={(e) => setEnviarPorCorreo(e.target.checked)} />
                <span className="toggle-slider"></span>
              </label>
              <span className="toggle-label">¿Enviar por correo al cliente?</span>
            </div>
          </div>

          {/* COL 2 */}
          <div className="form-col">
            <div className="form-group">
              <label>Transacción <span className="info-icon">ⓘ</span></label>
              <select className="form-select"><option>Venta Interna</option></select>
            </div>
            <div className="form-group">
              <label>Con. de Pago</label>
              <input type="text" className="form-input" value={condPago} onChange={(e) => setCondPago(e.target.value)} placeholder="Ingresar condición" />
              <a href="#" className="link-cobrar">🔗 Cuenta por Cobrar</a>
            </div>
            <div className="form-group">
              <label>Moneda <span className="info-icon">ⓘ</span></label>
              <select className="form-select" value={moneda} onChange={(e) => setMoneda(e.target.value)}>
                <option value="Soles [S/]">Soles [S/]</option>
                <option value="Dólares [USD]">Dólares [USD]</option>
              </select>
            </div>
            <div className="form-group">
              <label>Vendedor <span className="info-icon">ⓘ</span></label>
              <input type="text" className="form-input" value={vendedor} onChange={(e) => setVendedor(e.target.value)} placeholder="Ingresar vendedor" />
            </div>
            <div className="form-group">
              <label>Centro de Costo</label>
              <input type="text" className="form-input" value={centroCosto} onChange={(e) => setCentroCosto(e.target.value)} placeholder="Ingresar centro" />
            </div>
          </div>

          {/* COL 3 */}
          <div className="form-col">
            <div className="form-group">
              <label>Fecha Emisión</label>
              <DatePicker
                selected={fechaEmision}
                onChange={(date) => setFechaEmision(date)}
                dateFormat="dd/MM/yyyy"
                locale={es}
                placeholderText="dd/mm/aaaa"
                className="form-input datepicker-input"
                calendarClassName="custom-calendar"
                todayButton="Hoy"
                isClearable={false}
              />
            </div>
            <div className="form-group">
              <label>Fecha Vencimiento</label>
              <DatePicker
                selected={fechaVencimiento}
                onChange={(date) => setFechaVencimiento(date)}
                dateFormat="dd/MM/yyyy"
                locale={es}
                placeholderText="dd/mm/aaaa"
                className="form-input datepicker-input"
                calendarClassName="custom-calendar"
                todayButton="Hoy"
                isClearable
                minDate={fechaEmision}
              />
            </div>
            <div className="form-group">
              <label>T/C</label>
              <input type="text" className="form-input" value={tc} onChange={(e) => setTc(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Orden de Compra</label>
              <input type="text" className="form-input" value={ordenCompra} onChange={(e) => setOrdenCompra(e.target.value)} />
            </div>
            <div className="form-group">
              <label>IGV</label>
              <select className="form-select"><option>18%</option></select>
            </div>
            <div className="form-group">
              <label>Tipo Comp.</label>
              <select className="form-select" value={tipoComprobante} onChange={(e) => setTipoComprobante(e.target.value)}>
                <option value="Factura Electrónica">Factura Electrónica</option>
                <option value="Boleta Electrónica">Boleta Electrónica</option>
                <option value="Nota Crédito Electrónica">Nota Crédito Electrónica</option>
                <option value="Nota Débito Electrónica">Nota Débito Electrónica</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABS DETALLE */}
        <div className="detalle-tabs">
          <button className="tab-btn active">📋 Detalle del Comprobante</button>
          <button className="tab-btn">📄 Guía de Remisión</button>
          <button className="tab-btn">🧾 Pedido de Venta</button>
          <button className="tab-btn">📎 Documentos Adicionales</button>
        </div>

        {/* TABLA DE ITEMS */}
        <div className="items-section">
          <div className="buscar-codigo">
            <input type="text" className="buscar-input" placeholder="Buscar por Código de Barra" />
            <button className="buscar-btn">🔍</button>
          </div>
          <div className="lista-precio-header">
            <span>Lista de Precio</span>
            <span className="info-icon">ⓘ</span>
            <select className="lista-precio-select"><option>Lista de Precio Principal</option></select>
            <button className="icon-btn-clear-small">✕</button>
          </div>
          <table className="items-table">
            <thead>
              <tr>
                <th className="col-num">#</th>
                <th className="col-servicio">⬇ Bien o Servicio</th>
                <th className="col-und">UND.</th>
                <th className="col-qty">Cant.</th>
                <th className="col-igvtipo">Tipo IGV <span className="info-icon">ⓘ</span></th>
                <th className="col-valunit">V.Unit.</th>
                <th className="col-precio">P.Unit.</th>
                <th className="col-subtotal">SubTotal</th>
                <th className="col-impuesto">Impuesto</th>
                <th className="col-total">Total</th>
                <th className="col-op">OP</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td><select className="table-select"><option>Elegir</option></select></td>
                <td><select className="table-select-small"><option>Elegir</option></select></td>
                <td><input type="number" className="table-input-small" defaultValue="1" /></td>
                <td><select className="table-select-medium"><option>Gravado - Operación Onerosa</option></select></td>
                <td><input type="number" className="table-input" defaultValue="0.00" step="0.01" /></td>
                <td><input type="number" className="table-input" defaultValue="0.00" step="0.01" /></td>
                <td>0.00</td>
                <td><input type="number" className="table-input" defaultValue="0.00" step="0.01" /></td>
                <td>
                  <input
                    type="number"
                    className="table-input table-input-total"
                    value={totalItem}
                    onChange={(e) => setTotalItem(e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                  />
                </td>
                <td><button className="icon-btn-menu">☰</button></td>
              </tr>
            </tbody>
          </table>
          <div className="agregar-buttons">
            <button className="btn-agregar">+ Agregar nuevo ítem</button>
            <button className="btn-importar">📥 Importar ítems</button>
          </div>
        </div>

        {/* FOOTER: NOTAS + TOTALES */}
        <div className="footer-section">
          <div className="info-adicional">
            <label>Información adicional</label>
            <textarea className="textarea-info" placeholder="Notas adicionales"></textarea>

            {/* Botones PDF + Guardar */}
            <div className="guardar-row">
              <button
                className="btn-subir-pdf"
                onClick={() => fileInputRef.current.click()}
                title="Seleccionar archivo PDF"
              >
                📎 {pdfArchivo ? pdfArchivo.name : "Subir PDF"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                style={{ display: "none" }}
                onChange={handlePdfChange}
              />
              <button className="btn-guardar-registro" onClick={handleGuardar} disabled={cargando}>
                {cargando ? "⏳ Guardando..." : "💾 Guardar"}
              </button>
            </div>

            {guardado && <p className="msg-guardado">✅ Registro guardado correctamente.</p>}
            {errorGuardar && <p className="msg-error">⚠️ {errorGuardar}</p>}
          </div>

          {/* Totales decorativos */}
          <div className="totales-box">
            <div className="total-row"><span className="total-label">Descuento (%)</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Descuento (-)</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Total Descuento (-)</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Total Exportación</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Total Exonerada</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Total Inafecta</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Total Gravada</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Total IGV</span><span className="total-value">0.00</span></div>
            <div className="total-row"><span className="total-label">Total Gratuita</span><span className="total-value">0.00</span></div>
            <div className="total-row-final">
              <span className="total-label-final">Otros Cargos No Afectos</span>
              <span className="total-value-final">0.00</span>
            </div>
          </div>
        </div>
      </main>

      <div className="dashboard-ruc-bar">
        <p className="ruc-bar-number">20607188905 A2B TELECOMUNICACIONES PERU S.A.C.</p>
        <p className="ruc-bar-status">🟢 SUNAT - PRODUCCIÓN</p>
      </div>
    </div>
  );
}