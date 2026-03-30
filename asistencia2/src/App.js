import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement } from "chart.js";
import { QrReader } from "react-qr-reader";

ChartJS.register(CategoryScale, LinearScale, BarElement);
import './App.css';
import { useState, useEffect } from "react";
import { auth, db } from "./firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";
import { collection, addDoc, getDocs } from "firebase/firestore";

function App()  {
  const [usuarios, setUsuarios] = useState([]);
  const [scan, setScan] = useState(false);
  const LAT_PERMITIDA = -12.0641380;
  const LNG_PERMITIDA =  -75.2309451;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [historial, setHistorial] = useState([]);
  const esAdmin = user?.email === "samuelcordova@gmail.com";
  const totalEntradas = historial.filter(item => item.tipo === "entrada").length;
  const totalSalidas = historial.filter(item => item.tipo === "salida").length;
  const data = {
  labels: ["Entradas", "Salidas"],
  datasets: [
    {
      label: "Asistencia",
      data: [totalEntradas, totalSalidas],
    },
  ],
};
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  // Detectar usuario
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // Obtener historial
  const obtenerUsuarios = async () => {
  const querySnapshot = await getDocs(collection(db, "asistencia"));

  const lista = querySnapshot.docs.map(doc => doc.data().user);

  const unicos = [...new Set(lista)];

  setUsuarios(unicos);
};
  const obtenerHistorial = async () => {
    const querySnapshot = await getDocs(collection(db, "asistencia"));

    const datos = querySnapshot.docs
      .map(doc => doc.data())
      .filter(item => esAdmin || item.user === user.email)
      .reverse();

    setHistorial(datos);
  };

  useEffect(() => {
  if (user) {
    {esAdmin && (
  <div className="admin-panel">
    <h3>👨‍💼 Usuarios registrados</h3>

    {usuarios.map((u, index) => (
      <div key={index} className="user-item">
        {u}
      </div>
    ))}
  </div>
)}
    obtenerHistorial();
    if (esAdmin) {
      obtenerUsuarios();
    }
  }
}, [user]);

  const login = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      alert(error.message);
    }
  };

  const register = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      alert("Usuario registrado");
    } catch (error) {
      alert(error.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

const marcarEntrada = async () => {
  navigator.geolocation.getCurrentPosition(async (position) => {
    const { latitude, longitude } = position.coords;

    const distancia = calcularDistancia(
      LAT_PERMITIDA,
      LNG_PERMITIDA,
      latitude,
      longitude
    );

    if (distancia > 0.1) { // 0.1 km = 100 metros
      alert("❌ No estás en la ubicación permitida");
      return;
    }

    await addDoc(collection(db, "asistencia"), {
      user: user.email,
      tipo: "entrada",
      fecha: new Date().toLocaleString('es-PE'),
      lat: latitude,
      lng: longitude
    });

    obtenerHistorial();
  });
};
  };
  const marcarSalida = async () => {
  navigator.geolocation.getCurrentPosition(async (position) => {
    const { latitude, longitude } = position.coords;

    await addDoc(collection(db, "asistencia"), {
      user: user.email,
      tipo: "salida",
      fecha: new Date().toLocaleString('es-PE'),
      lat: latitude,
      lng: longitude
    });

    obtenerHistorial();
  });
};
    await addDoc(collection(db, "asistencia"), {
      user: user.email,
      tipo: "salida",
      fecha: new Date().toLocaleString('es-PE')
    });
    obtenerHistorial();
  ;

  // 🔥 DASHBOARD (USUARIO LOGUEADO)
  if (user) {
    return (
      <div className="dashboard">

        <div className="header">
          <div>
            <h2>¡Hola, {user.email}!</h2>
            {esAdmin && <p>👑 Admin</p>}
            <p>Sección Asignada: A</p>
          </div>

          <div className="header-right">
            <span>Total Sesiones: {historial.length}</span>
            <button onClick={logout} className="logout-btn">
              Cerrar Sesión
            </button>
          </div>
        </div>

        <div className="actions">
          <button onClick={() => setScan(true)}>📷 Escanear QR</button>
          {scan && (
  <div className="qr-box">
    <QrReader
      onResult={(result, error) => {
        if (!!result) {
          const texto = result?.text;

          if (texto === "ASISTENCIA_OK") {
            marcarEntrada(); // puedes cambiar a salida si quieres
            alert("✅ Asistencia registrada con QR");
          } else {
            alert("❌ QR inválido");
          }

          setScan(false);
        }
      }}
      style={{ width: "100%" }}
    />
  </div>
)}
         <div className="stats">
          <div className="chart">
  <Bar data={data} />
</div>
  <div className="stat-card">
    <h3>Entradas</h3>
    <p>{totalEntradas}</p>
  </div>

  <div className="stat-card">
    <h3>Salidas</h3>
    <p>{totalSalidas}</p>
  </div>
</div> 
          <button onClick={marcarEntrada}>🟢 Entrada</button>
          <button onClick={marcarSalida}>🔴 Salida</button>
        </div>
<div className="filters">
 <div className="filter-box">
  <p>Desde</p>
  <input type="date" onChange={(e) => setFechaInicio(e.target.value)} />
</div>

<div className="filter-box">
  <p>Hasta</p>
  <input type="date" onChange={(e) => setFechaFin(e.target.value)} />
</div>
  <div className="filter-box">
    <p>Estado</p>
    <select onChange={(e) => setFiltroTipo(e.target.value)}>
    <option>Todos</option>
    <option>entrada</option>
    <option>salida</option>
    </select>
  </div>

  <div className="filter-box">
    <p>Usuario</p>
    <select>
      <option>Mi usuario</option>
    </select>
  </div>

  <div className="filter-box">
    <p>Vista</p>
    <button>Ver</button>
  </div>

  <div className="filter-box">
    <p>Resumen</p>
    <button>Ver</button>
  </div>

</div>

<div className="cards">
  {historial
    .filter((item) => {
      const cumpleTipo = filtroTipo === "Todos" || item.tipo === filtroTipo;

      const fechaItem = new Date(item.fecha);

      const cumpleInicio = fechaInicio
        ? fechaItem >= new Date(fechaInicio)
        : true;

      const cumpleFin = fechaFin
        ? fechaItem <= new Date(fechaFin)
        : true;

      return cumpleTipo && cumpleInicio && cumpleFin;
    })
    .map((item, index) => (
      <div key={index} className="card">
        <h3>{item.tipo.toUpperCase()}</h3>
        <p>{item.fecha}</p>
        {item.lat && (
  <p>
    📍 {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
  </p>
)}
      </div>
    ))}
</div>

      </div>
    );
} //
  // 🔐 LOGIN
  return (
    <div className="container">
      <div className="login-box">
        <h2>Asistencia App</h2>

        <input 
          type="email"
          placeholder="Correo"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input 
          type="password"
          placeholder="Contraseña"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={login}>Iniciar sesión</button>
        <button onClick={register} className="register-btn">
          Registrarse
        </button>
      </div>
    </div>
  );


export default App;
const calcularDistancia = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // radio de la tierra en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // km
};