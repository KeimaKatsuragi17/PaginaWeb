import "../styles/dashboard.css";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

// ====== LOGOS ======
import logoVisualcont from "../assets/images/logo_visualcont.png";
import logoSunat from "../assets/images/logo_sunat.png";

// ===== ICONOS DROPDOWN VENTAS =====
import iconLista from "../assets/images/icon_lista.png";
import iconCruz from "../assets/images/icon_cruz.png";
import iconVentana from "../assets/images/icon_ventana.png";
import iconBusqueda from "../assets/images/icon_busqueda.png";
import iconDenegado from "../assets/images/icon_denegado.png";
import iconVentas2 from "../assets/images/icon_ventas2.png";

// ====== ICONOS DE MÓDULOS ======
import iconVentas from "../assets/images/icon_ventas.png";
import iconPuntoVenta from "../assets/images/icon_punto_venta.png";
import iconGuias from "../assets/images/icon_guias.png";
import iconRecaudacion from "../assets/images/icon_recaudacion.png";
import iconCompras from "../assets/images/icon_compras.png";
import iconResumenes from "../assets/images/icon_resumenes.png";
import iconComunicacion from "../assets/images/icon_comunicacion.png";
import iconSocio from "../assets/images/icon_socio.png";
import iconArticulos from "../assets/images/icon_articulos.png";
import iconSucursales from "../assets/images/icon_sucursales.png";
import iconAlmacenes from "../assets/images/icon_almacenes.png";
import iconTesoreria from "../assets/images/icon_tesoreria.png";
import iconMovimientos from "../assets/images/icon_movimientos.png";
import iconCostos from "../assets/images/icon_costos.png";
import iconBancos from "../assets/images/icon_bancos.png";
import iconUsuarios from "../assets/images/icon_usuarios.png";
import iconRoles from "../assets/images/icon_roles.png";
import iconCondiciones from "../assets/images/icon_condiciones.png";
import iconCierre from "../assets/images/icon_cierre.png";
import iconCambio from "../assets/images/icon_cambio.png";
import iconIntegracion from "../assets/images/icon_integracion.png";
import foto from "../assets/images/foto.jpg";

export default function Dashboard() {

  const [adminOpen, setAdminOpen] = useState(false);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const adminRef = useRef(null);

  const navigate = useNavigate();

  const toggleAdmin = () => {
    setAdminOpen(!adminOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleAccessDenied = () => {
    setShowAccessDenied(true);
  };

  const closeAccessDenied = () => {
    setShowAccessDenied(false);
  };

  const modulos = [
    { id: 1, nombre: "Ventas", icon: iconVentas, iconClass: "icon-ventas", badge: null },
    { id: 2, nombre: "Punto de Venta", icon: iconPuntoVenta, iconClass: "icon-punto-venta", badge: "NUEVO" },
    { id: 3, nombre: "Guías", icon: iconGuias, iconClass: "icon-guias", badge: null },
    { id: 4, nombre: "Recaudación de IGV", icon: iconRecaudacion, iconClass: "icon-recaudacion", badge: null },
    { id: 5, nombre: "Compras", icon: iconCompras, iconClass: "icon-compras", badge: null },
    { id: 6, nombre: "Resúmenes Diario", icon: iconResumenes, iconClass: "icon-resumenes", badge: null },
    { id: 7, nombre: "Comunicación de Baja", icon: iconComunicacion, iconClass: "icon-comunicacion", badge: null },
    { id: 8, nombre: "Socio de Negocio", icon: iconSocio, iconClass: "icon-socio", badge: null },
    { id: 9, nombre: "Artículos", icon: iconArticulos, iconClass: "icon-articulos", badge: null },
    { id: 10, nombre: "Sucursales", icon: iconSucursales, iconClass: "icon-sucursales", badge: null },
    { id: 11, nombre: "Almacenes", icon: iconAlmacenes, iconClass: "icon-almacenes", badge: null },
    { id: 12, nombre: "Tesorería", icon: iconTesoreria, iconClass: "icon-tesoreria", badge: "NUEVO" },
    { id: 13, nombre: "Movimientos de Al...", icon: iconMovimientos, iconClass: "icon-movimientos", badge: null },
    { id: 14, nombre: "Centro de Costos", icon: iconCostos, iconClass: "icon-costos", badge: null },
    { id: 15, nombre: "Bancos", icon: iconBancos, iconClass: "icon-bancos", badge: null },
    { id: 16, nombre: "Usuarios", icon: iconUsuarios, iconClass: "icon-usuarios", badge: null },
    { id: 17, nombre: "Roles", icon: iconRoles, iconClass: "icon-roles", badge: null },
    { id: 18, nombre: "Condiciones de Pago", icon: iconCondiciones, iconClass: "icon-condiciones", badge: null },
    { id: 19, nombre: "Centro de Cierre", icon: iconCierre, iconClass: "icon-cierre", badge: null },
    { id: 20, nombre: "Tipo de Cambio", icon: iconCambio, iconClass: "icon-cambio", badge: null },
    { id: 21, nombre: "Integración (apirest)", icon: iconIntegracion, iconClass: "icon-integracion", badge: null },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (adminRef.current && !adminRef.current.contains(event.target)) {
        setAdminOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="dashboard-container">
      {/* HEADER */}
      <header className="dashboard-header">
        <div className="header-logos">
          <img src={logoVisualcont} alt="VisualCONT" className="logo-visualcont" />
          <img src={logoSunat} alt="SUNAT" className="logo-sunat" />
        </div>

        <div className="header-actions">
          <button className="btn-header" onClick={handleAccessDenied}>Servicio Técnico</button>
          <button className="btn-header">👤 A2B</button>
          <div className="admin-wrapper" ref={adminRef}>
            <button className="btn-header" onClick={toggleAdmin}>
              ⚙️ Administración
            </button>

            {adminOpen && (
              <div className="admin-panel">
                <div className="admin-header">
                  <img src={foto} alt="Empresa" className="admin-logo" />
                  <h4>20607188905 A2B TELECOMUNICACIONES PERU S.A.C.</h4>
                  <p className="sunat-status">
                    <span className="dot"></span> SUNAT - PRODUCCIÓN
                  </p>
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
                    <li>🏢 Sucursales</li>
                    <li>📍 Centro de Costos</li>
                    <li>🏦 Bancos</li>
                    <li>👥 Usuarios</li>
                    <li>⚖ Roles</li>
                    <li>📄 Condiciones de Pago</li>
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
                    <li className="logout-item" onClick={handleLogout}>
                      🚪 Cerrar sesión
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* NAVBAR */}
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
                <li onClick={() => navigate("/emitir-factura")}>
                  <img src={iconCruz} alt="" className="dropdown-icon" />
                  <span>Emitir Factura Electrónica</span>
                </li>
                <li onClick={handleAccessDenied}>
                  <img src={iconCruz} alt="" className="dropdown-icon" />
                  <span>Emitir Boleta Electrónica</span>
                </li>
                <li onClick={handleAccessDenied}>
                  <img src={iconCruz} alt="" className="dropdown-icon" />
                  <span>Emitir Nota Crédito Electrónica</span>
                </li>
                <li onClick={handleAccessDenied}>
                  <img src={iconCruz} alt="" className="dropdown-icon" />
                  <span>Emitir Nota Débito Electrónica</span>
                </li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">INTERNOS</p>
              <ul>
                <li onClick={handleAccessDenied}>
                  <img src={iconCruz} alt="" className="dropdown-icon" />
                  <span>Crear Pedido de Venta</span>
                </li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">CONSOLIDADO</p>
              <ul>
                <li onClick={handleAccessDenied}>
                  <img src={iconVentana} alt="" className="dropdown-icon" />
                  <span>Consistencia de Comprobantes de Pago</span>
                </li>
                <li onClick={handleAccessDenied}>
                  <img src={iconBusqueda} alt="" className="dropdown-icon" />
                  <span>Consulta Integrada</span>
                </li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">ANULACIONES</p>
              <ul>
                <li onClick={handleAccessDenied}>
                  <img src={iconDenegado} alt="" className="dropdown-icon" />
                  <span>Lista de Comunicación de Baja</span>
                </li>
                <li onClick={handleAccessDenied}>
                  <img src={iconCruz} alt="" className="dropdown-icon" />
                  <span>Crear Comunicación de Baja</span>
                </li>
              </ul>
            </div>
            <div className="dropdown-section">
              <p className="dropdown-title">RESUMEN DE BOLETAS DE VENTA Y NOTAS</p>
              <ul>
                <li onClick={handleAccessDenied}>
                  <img src={iconLista} alt="" className="dropdown-icon" />
                  <span>Lista de Resúmenes Diario</span>
                </li>
                <li onClick={handleAccessDenied}>
                  <img src={iconCruz} alt="" className="dropdown-icon" />
                  <span>Crear Resumen Diario</span>
                </li>
              </ul>
            </div>
          </div>
        </li>
        <button className="nav-item" onClick={handleAccessDenied}>👥 Socios de Negocio ▾</button>
        <button className="nav-item" onClick={handleAccessDenied}>📄 Artículos ▾</button>
        <button className="nav-item" onClick={handleAccessDenied}>📊 Reportes ▾</button>
      </nav>

      {/* CONTENIDO */}
      <main className="dashboard-main">
        <div className="dashboard-content-wrapper">
          <h1 className="dashboard-welcome">Bienvenido(a), A2B</h1>

          <div className="modulos-grid">
            {modulos.map((modulo) => (
              <div 
                key={modulo.id} 
                className="modulo-card"
                onClick={handleAccessDenied}
              >
                <div className="modulo-icon">
                  <img src={modulo.icon} alt={modulo.nombre} className={modulo.iconClass} />
                </div>
                <p className="modulo-nombre">{modulo.nombre}</p>
                {modulo.badge && <span className="modulo-badge">{modulo.badge}</span>}
              </div>
            ))}
          </div>

          <p className="dashboard-warning">
            Los reportes de "Registro de Ventas", "Clientes importantes" y "Ventas de Usuarios" fueron trasladados al Reporte de Ventas <a href="#">Ver aquí</a>
          </p>
        </div>

        <div className="dashboard-ruc-bar">
          <p className="ruc-bar-number">20607188905 A2B TELECOMUNICACIONES PERU S.A.C.</p>
          <p className="ruc-bar-status">🟢 SUNAT - PRODUCCIÓN</p>
        </div>

        <footer className="dashboard-footer">
          <div className="footer-left">
            <div className="footer-facturador">
              <div className="facturador-logo">
                <div className="facturador-icon">📄</div>
                <div>
                  <h3>Facturador</h3>
                  <p>GENERADOR DE FACTURA ELECTRONICA - SUNAT</p>
                </div>
              </div>
              <p className="footer-link">VER RESOLUCIÓN DE INTENDENCIA 034-005-0007579</p>
              <p className="footer-indecopi">INDECOPI 00144-2017</p>
            </div>
          </div>

          <div className="footer-center">
            <h4>RECURSOS</h4>
            <ul>
              <li><a href="#">› Blog</a></li>
              <li><a href="#">› Busca tu comprobante de pago</a></li>
              <li><a href="#">› Manuales del facturador electrónico</a></li>
            </ul>
            <h4>OSE</h4>
            <ul>
              <li><a href="#">› Consulta validez OSE [TF]</a></li>
              <li><a href="#">› Consulta validez OSE [NB]</a></li>
            </ul>
            <h4>SUNAT</h4>
            <ul>
              <li><a href="#">› Código de producto SUNAT</a></li>
              <li><a href="#">› Consulta de validez CPE</a></li>
              <li><a href="#">› Consulta de validez XML</a></li>
              <li><a href="#">› Consulta integrada de validez de CPE</a></li>
              <li><a href="#">› Preguntas frecuentes</a></li>
              <li><a href="#">› Procedimiento de contingencia</a></li>
              <li><a href="#">› Padrón obligados de CPE</a></li>
            </ul>
          </div>

          <div className="footer-right">
            <h4>CONTACTO</h4>
            <p>📍 <strong>Dirección:</strong> Jr. Coyllur nro. 280 Urb. Zarate (Cdra 18 Av Gran Chimu) | Manuel Segura Nro. 253 Dpto. 6 Sta.Beatr (PS1)</p>
            <p>⏰ <strong>Atención:</strong> Lunes a viernes de 8:30am a 6:30pm y Sábados de 8:30am a 1:00pm</p>
            <p>📞 <strong>Teléfonos:</strong> (01)6830948 - (01)6830946 - 987284345 - 959667882 | Línce (01)2650903 - 987286303</p>
            <p>✉️ <strong>Emails:</strong> ventas@grupovisualcont.com, asistencia@grupovisualcont.com, seesualreperu@gmail.com</p>
          </div>
        </footer>

        <div className="dashboard-copyright">
          Copyright © 2016-2026 Grupo VisualCont. Todos los derechos reservados.
          <span className="version">v2.11.0</span>
        </div>
      </main>

      {/* MODAL ACCESO DENEGADO */}
      {showAccessDenied && (
        <div className="modal-overlay" onClick={closeAccessDenied}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-error">🚫</div>
            <h2 className="modal-title">Acceso no Autorizado</h2>
            <p className="modal-message">
              No tienes permisos para acceder a esta sección.
            </p>
            <button className="modal-btn-close" onClick={closeAccessDenied}>
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}