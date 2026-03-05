import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

import fondoLogin from "../assets/images/fondo_login.jpg";
import logoVisualcont from "../assets/images/logo_visualcont.png";
import logoSunat from "../assets/images/logo_sunat.png";

import iconInstagram from "../assets/images/icon_instagram.png";
import iconFacebook from "../assets/images/icon_facebook.png";
import iconYoutube from "../assets/images/icon_youtube.png";
import iconTiktok from "../assets/images/icon_tiktok.png";

// ====== ICONOS NUEVOS (BOTONES E INPUTS) ======
import iconSoporte from "../assets/images/icon_soporte.png";
import iconNoticias from "../assets/images/icon_noticias.png";

import iconUsuario from "../assets/images/icon_usuario.png";
import iconPassword from "../assets/images/icon_password.png";

import iconAceptar from "../assets/images/icon_aceptar.png";

export default function Login() {
  const navigate = useNavigate();

  // ESTADOS PARA INPUTS
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");

  // CREDENCIALES CORRECTAS (puedes cambiar luego)
  const usuarioCorrecto = import.meta.env.VITE_LOGIN_USER;
  const passwordCorrecto = import.meta.env.VITE_LOGIN_PASS;

  const handleLogin = () => {
    if (usuario === usuarioCorrecto && password === passwordCorrecto) {
      navigate("/dashboard"); // REDIRECCIONA AL DASHBOARD
    } else {
      alert("❌ Usuario o contraseña incorrectos");
    }
  };

  return (
    <div className="login-container">
      {/* LADO IZQUIERDO */}
      <div
        className="login-left"
        style={{ backgroundImage: `url(${fondoLogin})` }}
      >
        {/* LOGO VISUALCONT */}
        <div className="login-left-logo">
          <img src={logoVisualcont} alt="VisualCONT" />
        </div>

        <div className="login-left-content">
          <p className="login-description">
            Gestiona tu empresa con el <br />
            Software ERP más completo <br />
            del mercado.
          </p>

          <div className="login-buttons">
            {/* BOTON SOPORTE */}
            <button className="btn-blue">
              <img src={iconSoporte} alt="Soporte" className="btn-icon" />
              Solicitar Soporte
            </button>

            {/* BOTON NOTICIAS */}
            <button className="btn-blue">
              <img src={iconNoticias} alt="Noticias" className="btn-icon" />
              Noticias Tributarias
            </button>
          </div>
        </div>

        {/* ICONOS REDES */}
        <div className="social-icons">
          <img src={iconInstagram} alt="Instagram" />
          <img src={iconFacebook} alt="Facebook" />
          <img src={iconYoutube} alt="Youtube" />
          <img src={iconTiktok} alt="TikTok" />
        </div>
      </div>

      {/* LADO DERECHO */}
      <div className="login-right">
        <div className="login-box">
          {/* LOGO SUNAT */}
          <div className="login-logos">
            <img src={logoSunat} alt="Sunat" />
          </div>

          <h2 className="login-box-title">INICIO DE SESIÓN</h2>

          <div className="login-form">
            {/* INPUT USUARIO */}
            <label>Usuario</label>
            <div className="input-icon-container">
              <div className="input-icon-wrapper">
                <img src={iconUsuario} alt="Usuario" className="input-icon" />
              </div>

              <input
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Ingrese usuario"
              />
            </div>

            {/* INPUT PASSWORD */}
            <label>Contraseña</label>
            <div className="input-icon-container">
              <div className="input-icon-wrapper">
                <img src={iconPassword} alt="Password" className="input-icon" />
              </div>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingrese contraseña"
              />
            </div>

            <div className="login-remember">
              <input type="checkbox" />
              <span>Mantener sesión</span>
            </div>

            {/* BOTON ACEPTAR */}
            <button className="btn-login" onClick={handleLogin}>
              <img src={iconAceptar} alt="Aceptar" className="btn-icon" />
              Aceptar
            </button>

            {/* LINK CONSULTAR */}
            <p className="login-link">🔍 Consultar Comprobante de Pago</p>
          </div>
        </div>
      </div>
    </div>
  );
}