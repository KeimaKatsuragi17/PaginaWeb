import "../styles/comprobantes.css";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { supabase } from "../supabaseClient";
import DatePicker from "react-datepicker";
import { es } from "date-fns/locale";

// ====== LOGOS ======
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
import imprimir from "../assets/images/document.png";

const EJEMPLOS = [];
const POR_PAGINA = 20;
const STORAGE_LIMITE_MB = 1024;
const UMBRAL_AVISO = 0.90;

export default function Comprobantes() {
  const navigate = useNavigate();
  const adminRef = useRef(null);

  // ── States ──
  const [adminOpen, setAdminOpen] = useState(false);
  const [comprobantes, setComprobantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [mostrarAvisoStorage, setMostrarAvisoStorage] = useState(false);
  const [mbUsadosReal, setMbUsadosReal] = useState(0);
  const [modalEliminar, setModalEliminar] = useState({ visible: false, id: null, nombre: "" });
  const [busqueda, setBusqueda] = useState("");
  const [idResaltado, setIdResaltado] = useState(null);
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);
  const [filtrandoPorFecha, setFiltrandoPorFecha] = useState(false);

  // ── Cargar desde Supabase ──
  const cargarComprobantes = async () => {
    setCargando(true);
    const { data, error } = await supabase
      .from("comprobantes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error:", error.message);
      setComprobantes(EJEMPLOS);
    } else {
      setComprobantes([...data, ...EJEMPLOS]);
    }

    try {
      const { data: archivos, error: storageError } = await supabase.storage
        .from("pdfs")
        .list("", { limit: 1000 });
      if (!storageError && archivos) {
        const totalBytes = archivos.reduce((acc, f) => acc + (f.metadata?.size || 0), 0);
        const totalMb = totalBytes / (1024 * 1024);
        setMbUsadosReal(totalMb);
        if (totalMb / STORAGE_LIMITE_MB >= UMBRAL_AVISO) setMostrarAvisoStorage(true);
      }
    } catch (e) {
      console.error("Error leyendo storage:", e);
    }

    setCargando(false);
    setPagina(1);
  };

  useEffect(() => { cargarComprobantes(); }, []);

  // ── Parsear fecha dd/mm/yyyy ──
  const parsearFecha = (str) => {
    if (!str) return null;
    const [dia, mes, anio] = str.split("/");
    if (!dia || !mes || !anio) return null;
    return new Date(anio, mes - 1, dia);
  };

  // ── Filtro por fecha (debe ir ANTES de paginación) ──
  const comprobantesConFiltro = filtrandoPorFecha
    ? comprobantes.filter((c) => {
        const fecha = parsearFecha(c.fecha_emision);
        if (!fecha) return false;
        const ini = new Date(fechaInicio); ini.setHours(0, 0, 0, 0);
        const finDate = fechaFin ? new Date(fechaFin) : new Date(fechaInicio);
        finDate.setHours(23, 59, 59, 999);
        return fecha >= ini && fecha <= finDate;
      })
    : comprobantes;

  // ── Paginación ──
  const totalRegistros = comprobantesConFiltro.length;
  const totalPaginas = Math.max(1, Math.ceil(totalRegistros / POR_PAGINA));
  const inicio = (pagina - 1) * POR_PAGINA;
  const fin = Math.min(inicio + POR_PAGINA, totalRegistros);
  const comprobantesVisibles = comprobantesConFiltro.slice(inicio, fin);

  // ── Totales ──
  const sumarPor = (tipo) => comprobantes
    .filter((c) => c.tipo_comprobante === tipo)
    .reduce((acc, c) => acc + (parseFloat(c.total) || 0), 0);

  const totalFacturas     = sumarPor("Factura Electrónica");
  const totalBoletas      = sumarPor("Boleta Electrónica");
  const totalNotasCredito = sumarPor("Nota Crédito Electrónica");
  const totalNotasDebito  = sumarPor("Nota Débito Electrónica");
  const totalGeneral = totalFacturas + totalBoletas + totalNotasDebito - totalNotasCredito;

  const fmt = (n) => n.toLocaleString("es-PE", { minimumFractionDigits: 2 });
  const formatTotal = (valor, moneda) => {
    const simbolo = moneda === "Dólares [USD]" ? "$" : "S/";
    return `${simbolo} ${parseFloat(valor).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // ── Storage ──
  const porcentajeUso = Math.min(100, Math.round((mbUsadosReal / STORAGE_LIMITE_MB) * 100));
  const mbRestantes = Math.max(0, STORAGE_LIMITE_MB - mbUsadosReal);

  // ── Eliminar ──
  const confirmarEliminar = (id, serie, numero) => {
    setModalEliminar({ visible: true, id, nombre: `${serie}-${numero}` });
  };
  const eliminarComprobante = async () => {
    const id = modalEliminar.id;
    setModalEliminar({ visible: false, id: null, nombre: "" });
    const comp = comprobantes.find((c) => c.id === id);
    if (comp?.pdf_url) {
      const path = comp.pdf_url.split("/pdfs/")[1];
      if (path) await supabase.storage.from("pdfs").remove([path]);
    }
    const { error } = await supabase.from("comprobantes").delete().eq("id", id);
    if (error) { alert("Error al eliminar: " + error.message); return; }
    cargarComprobantes();
  };

  // ── Búsqueda serie-número ──
  const handleBuscar = () => {
    if (!busqueda.trim()) return;
    const [serieQ, numeroQ] = busqueda.trim().toUpperCase().split("-");
    const idx = comprobantes.findIndex((c) => {
      const serieMatch = serieQ ? c.serie?.toUpperCase() === serieQ : true;
      const numMatch = numeroQ ? c.numero?.toString() === numeroQ : true;
      return serieMatch && numMatch;
    });
    if (idx === -1) { alert(`No se encontró el comprobante "${busqueda}".`); return; }
    const paginaDestino = Math.ceil((idx + 1) / POR_PAGINA);
    setPagina(paginaDestino);
    setIdResaltado(comprobantes[idx].id);
    setTimeout(() => setIdResaltado(null), 3000);
  };

  // ── Búsqueda por fecha ──
  const handleBuscarFecha = () => {
    if (!fechaInicio) { alert("Selecciona al menos una fecha de inicio."); return; }
    setFiltrandoPorFecha(true);
    setPagina(1);
  };
  const limpiarFiltroFecha = () => {
    setFechaInicio(null);
    setFechaFin(null);
    setFiltrandoPorFecha(false);
    setPagina(1);
  };

  // ── Admin / Logout ──
  const toggleAdmin = () => setAdminOpen(!adminOpen);
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  useEffect(() => {
    const handler = (e) => {
      if (adminRef.current && !adminRef.current.contains(e.target)) setAdminOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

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
                    <li>⚙ Configuración</li><li>⇄ Tipo de Cambio</li>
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
              <ul><li><img src={iconCruz} alt="" className="dropdown-icon" /><span>Crear Pedido de Venta</span></li></ul>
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
      <main className="comprobantes-main">
        <div className="comprobantes-header">
          <h1 className="comprobantes-title">Comprobantes de pago</h1>
          <div className="comprobantes-header-actions">

            {/* Buscador por fecha */}
            <div className="fecha-filter">
              <DatePicker
                selected={fechaInicio}
                onChange={(date) => { setFechaInicio(date); setFiltrandoPorFecha(false); }}
                selectsStart
                startDate={fechaInicio}
                endDate={fechaFin}
                dateFormat="dd/MM/yyyy"
                locale={es}
                placeholderText="Desde"
                className="date-input date-input-small"
                calendarClassName="custom-calendar"
                todayButton="Hoy"
                isClearable
              />
              <span className="fecha-separador">—</span>
              <DatePicker
                selected={fechaFin}
                onChange={(date) => { setFechaFin(date); setFiltrandoPorFecha(false); }}
                selectsEnd
                startDate={fechaInicio}
                endDate={fechaFin}
                minDate={fechaInicio}
                dateFormat="dd/MM/yyyy"
                locale={es}
                placeholderText="Hasta"
                className="date-input date-input-small"
                calendarClassName="custom-calendar"
                todayButton="Hoy"
                isClearable
              />
              <button className="btn-search btn-search-fecha" onClick={handleBuscarFecha}>🗓 Buscar</button>
              {filtrandoPorFecha && (
                <button className="btn-limpiar-fecha" onClick={limpiarFiltroFecha} title="Quitar filtro">✕</button>
              )}
            </div>

            {/* Buscador por serie-número */}
            <div className="date-filter">
              <input
                type="text"
                className="date-input"
                placeholder="Buscar por Serie-Número (ej: F001-300)"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleBuscar()}
              />
            </div>
            <button className="btn-search" onClick={handleBuscar}>Buscar</button>
            <li onClick={() => navigate("/emitir-factura")}>
              <button className="btn-emitir">Emitir comprobante de pago ▾</button>
            </li>
          </div>
        </div>

        {/* PAGINACIÓN */}
        <div className="comprobantes-controls">
          <div className="pagination-controls">
            <button className="pagination-btn" onClick={() => setPagina(1)} disabled={pagina === 1}>«</button>
            <button className="pagination-btn" onClick={() => setPagina((p) => Math.max(1, p - 1))} disabled={pagina === 1}>‹</button>
            <span className="pagination-text">
              {cargando
                ? "Cargando..."
                : totalRegistros === 0
                ? "Sin registros"
                : `Página ${pagina} de ${totalPaginas} — ${inicio + 1} al ${fin} de ${totalRegistros}`}
            </span>
            <button className="pagination-btn" onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas}>›</button>
            <button className="pagination-btn" onClick={() => setPagina(totalPaginas)} disabled={pagina === totalPaginas}>»</button>
          </div>
          <div className="view-controls">
            <button className="view-btn">☰</button>
            <button className="view-btn">⚙</button>
            <button className="view-btn" onClick={cargarComprobantes} title="Actualizar lista">↻</button>
          </div>
        </div>

        <div className="estado-filters">
          <button className="estado-btn anulado">⊗ Anulado</button>
          <button className="estado-btn editable">✎ Editable</button>
          <button className="estado-btn pendiente">📋 Pendiente a Facturar</button>
          <button className="estado-btn parcial">⚠ Parcial</button>
          <button className="estado-btn volver">↻ Volver a Enviar</button>
          <button className="estado-btn aceptado">✓ Aceptado</button>
          <button className="estado-btn rechazado">✗ Rechazado</button>
          <button className="estado-btn atendido">✓ Atendido</button>
        </div>

        {/* TABLA */}
        <div className="comprobantes-table-container">
          <table className="comprobantes-table">
            <thead>
              <tr>
                <th><input type="checkbox" /></th>
                <th>Fecha ▼</th>
                <th>Tipo de comprobante ▼</th>
                <th>Serie ▼</th>
                <th>Número ▼</th>
                <th>Cliente ▼</th>
                <th>Moneda</th>
                <th>Total ▼</th>
                <th>¿Enviado por correo?</th>
                <th>Imprimir</th>
                <th>PDF</th>
                <th>XML</th>
                <th>CDR</th>
                <th>SUNAT</th>
                <th>OP</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="15" className="empty-row">⏳ Cargando comprobantes...</td></tr>
              ) : comprobantesVisibles.length === 0 ? (
                <tr><td colSpan="15" className="empty-row">No hay comprobantes registrados.</td></tr>
              ) : (
                comprobantesVisibles.map((comp) => (
                  <tr key={comp.id} className={`row-aceptado ${idResaltado === comp.id ? "row-resaltado" : ""}`}>
                    <td><input type="checkbox" /></td>
                    <td>
                      {comp.fecha_emision}<br />
                      <span className="hora-small">{comp.hora || "—"}</span>
                    </td>
                    <td>{comp.tipo_comprobante}</td>
                    <td>{comp.serie}</td>
                    <td>{comp.numero}</td>
                    <td>
                      <div className="cliente-info">
                        <strong>{comp.cliente}</strong>
                        {comp.fecha_vencimiento && (
                          <span className="cliente-status">Vence: {comp.fecha_vencimiento}</span>
                        )}
                      </div>
                    </td>
                    <td>{comp.moneda === "Dólares [USD]" ? "$" : "S/"}</td>
                    <td className="total-col">{formatTotal(comp.total, comp.moneda)}</td>
                    <td className="text-center">
                      {comp.enviar_por_correo
                        ? <span className="correo-si">✓</span>
                        : <span className="correo-no">✕</span>}
                    </td>
                    <td className="text-center">
                      <button className="icon-btn"><img src={imprimir} alt="" className="dropdown2-icon" /></button>
                    </td>
                    <td className="text-center">
                      {comp.pdf_url ? (
                        <a href={comp.pdf_url} target="_blank" rel="noopener noreferrer" title={`Descargar: ${comp.pdf_nombre}`}>
                          <button className="icon-btn pdf-disponible">📄</button>
                        </a>
                      ) : (
                        <button className="icon-btn pdf-sin-archivo" title="Sin PDF adjunto">📄</button>
                      )}
                    </td>
                    <td className="text-center"><button className="icon-btn">📄</button></td>
                    <td className="text-center"><button className="icon-btn">📄</button></td>
                    <td className="text-center"><button className="icon-btn success">✓</button></td>
                    <td className="text-center">
                      {!comp.esEjemplo ? (
                        <button
                          className="icon-btn btn-eliminar"
                          title="Eliminar registro"
                          onClick={() => confirmarEliminar(comp.id, comp.serie, comp.numero)}
                        >🗑</button>
                      ) : (
                        <button className="icon-btn">☰</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* TOTALES */}
          <div className="totales-section">
            <div className="total-row"><span className="total-label">TOTAL DE FACTURAS ELECTRÓNICAS Y CONTINGENCIA EN SOLES</span><span className="total-value">{fmt(totalFacturas)} S/</span></div>
            <div className="total-row"><span className="total-label">TOTAL DE BOLETAS DE VENTA ELECTRÓNICAS Y CONTINGENCIA EN SOLES</span><span className="total-value">{fmt(totalBoletas)} S/</span></div>
            <div className="total-row"><span className="total-label">TOTAL DE DOC. INTERNOS EN SOLES</span><span className="total-value">0.00 S/</span></div>
            <div className="total-row"><span className="total-label">TOTAL DE NOTAS DE CRÉDITO ELECTRÓNICAS Y CONTINGENCIA EN SOLES</span><span className="total-value">-{fmt(totalNotasCredito)} S/</span></div>
            <div className="total-row"><span className="total-label">TOTAL DE NOTAS DE DÉBITO ELECTRÓNICAS Y CONTINGENCIA EN SOLES</span><span className="total-value">{fmt(totalNotasDebito)} S/</span></div>
            <div className="total-row"><span className="total-label">TOTAL DE PEDIDOS DE VENTA EN SOLES</span><span className="total-value">0.00 S/</span></div>
            <div className="total-row final"><span className="total-label">TOTAL (NO INCLUYE ANULADOS, RECHAZADOS Y PEDIDOS)</span><span className="total-value">{fmt(totalGeneral)} S/</span></div>
          </div>
        </div>
      </main>

      <div className="dashboard-ruc-bar">
        <p className="ruc-bar-number">20607188905 A2B TELECOMUNICACIONES PERU S.A.C.</p>
        <p className="ruc-bar-status">🟢 SUNAT - PRODUCCIÓN</p>
      </div>

      {/* MODAL ELIMINAR */}
      {modalEliminar.visible && (
        <div className="modal-overlay-storage" onClick={() => setModalEliminar({ visible: false, id: null, nombre: "" })}>
          <div className="modal-eliminar" onClick={(e) => e.stopPropagation()}>
            <div className="modal-eliminar-icon">🗑️</div>
            <h2 className="modal-eliminar-title">Eliminar comprobante</h2>
            <p className="modal-eliminar-msg">
              ¿Estás seguro que deseas eliminar el comprobante <strong>{modalEliminar.nombre}</strong>?
            </p>
            <p className="modal-eliminar-sub">Esta acción también eliminará el PDF adjunto y no se puede deshacer.</p>
            <div className="modal-eliminar-btns">
              <button className="modal-btn-cancelar" onClick={() => setModalEliminar({ visible: false, id: null, nombre: "" })}>Cancelar</button>
              <button className="modal-btn-confirmar" onClick={eliminarComprobante}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ALMACENAMIENTO */}
      {mostrarAvisoStorage && (
        <div className="modal-overlay-storage" onClick={() => setMostrarAvisoStorage(false)}>
          <div className="modal-storage" onClick={(e) => e.stopPropagation()}>
            <div className="modal-storage-icon">⚠️</div>
            <h2 className="modal-storage-title">Almacenamiento casi lleno</h2>
            <p className="modal-storage-msg">
              Estás usando <strong>{mbUsadosReal.toFixed(1)} MB</strong> de <strong>1 GB</strong> disponibles
              (<strong>{porcentajeUso}%</strong> ocupado).
            </p>
            <p className="modal-storage-sub">
              Solo quedan <strong>{mbRestantes.toFixed(0)} MB</strong> libres. Considera eliminar comprobantes antiguos o actualizar tu plan en Supabase.
            </p>
            <div className="storage-bar-container">
              <div className="storage-bar-fill" style={{ width: `${porcentajeUso}%` }}></div>
            </div>
            <p className="storage-bar-label">{mbUsadosReal.toFixed(1)} MB usados / 1,024 MB totales (1 GB)</p>
            <button className="modal-storage-btn" onClick={() => setMostrarAvisoStorage(false)}>Entendido</button>
          </div>
        </div>
      )}
    </div>
  );
}
