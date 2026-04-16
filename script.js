// ===============================
// DATOS
// ===============================
const productos = [
  { id: 1, nombre: "Mouse Gamer", precio: 50000},
  { id: 2, nombre: "Teclado Mecánico", precio: 80000 },
  { id: 3, nombre: "Monitor 24\"", precio: 1200000},
  { id: 4, nombre: "Auriculares Bluetooth", precio: 150000 },
  { id: 5, nombre: "Mouse Pad", precio: 20000 },
  { id: 6, nombre: "Webcam HD", precio: 100000 },
  { id: 7, nombre: "Micrófono USB", precio: 80000 },
  { id: 8, nombre: "Disco Duro Externo 1TB", precio: 300000 }
];

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// ===============================
// MOSTRAR PRODUCTOS
// ===============================
function mostrarProductos(lista) {
  const contenedor = document.getElementById("lista-productos");
  contenedor.innerHTML = "";

  lista.forEach(producto => {
    const div = document.createElement("div");
    div.className = "producto";

    div.innerHTML = `
      <img src="${producto.imagen}" alt="${producto.nombre}">
      <div class="info-producto">
        <h3>${producto.nombre}</h3>
        <p>${producto.precio.toLocaleString()} Gs.</p>
        <button onclick="agregarCarrito(${producto.id})">Agregar al Carrito</button>
      </div>
    `;

    contenedor.appendChild(div);
  });
}

// ===============================
// AGREGAR AL CARRITO
// ===============================
function agregarCarrito(id) {
  const producto = productos.find(p => p.id === id);

  // Verificar si ya existe en el carrito
  const existente = carrito.find(p => p.id === id);

  if (existente) {
    existente.cantidad += 1; // sumar cantidad
  } else {
    carrito.push({ ...producto, cantidad: 1 }); // nuevo producto
  }

  guardarCarrito();
  mostrarCarrito();
  mostrarNotificacion(`${producto.nombre} agregado al carrito`);
}

// ===============================
// GUARDAR
// ===============================
function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

// ===============================
// MOSTRAR CARRITO
// ===============================
function mostrarCarrito() {
  const lista = document.getElementById("carrito");
  const totalSpan = document.getElementById("total");
  const contador = document.getElementById("contador");

  lista.innerHTML = "";

  let total = 0;
  let totalItems = 0;

  carrito.forEach((producto, index) => {
    const li = document.createElement("li");

    const subtotal = producto.precio * producto.cantidad;
    total += subtotal;
    totalItems += producto.cantidad;

    li.innerHTML = `
      <div class="item-info">
        <img src="${producto.imagen}" alt="${producto.nombre}" class="item-img">
        <div>
          <strong>${producto.nombre}</strong>
          <p>${producto.precio.toLocaleString()} Gs. x ${producto.cantidad} = ${subtotal.toLocaleString()} Gs.</p>
        </div>
      </div>
      <div class="item-controls">
        <button onclick="cambiarCantidad(${index}, -1)">-</button>
        <span>${producto.cantidad}</span>
        <button onclick="cambiarCantidad(${index}, 1)">+</button>
        <button onclick="eliminarProducto(${index})" class="eliminar">🗑</button>
      </div>
    `;

    lista.appendChild(li);
  });

  totalSpan.textContent = total.toLocaleString();
  contador.textContent = totalItems;
}

// ===============================
// CAMBIAR CANTIDAD
// ===============================
function cambiarCantidad(index, delta) {
  carrito[index].cantidad += delta;
  if (carrito[index].cantidad <= 0) {
    carrito.splice(index, 1);
  }
  guardarCarrito();
  mostrarCarrito();
}

// ===============================
// ELIMINAR
// ===============================
function eliminarProducto(index) {
  carrito.splice(index, 1);
  guardarCarrito();
  mostrarCarrito();
}

// ===============================
// FILTRO
// ===============================
document.getElementById("buscador").addEventListener("input", (e) => {
  const texto = e.target.value.toLowerCase();

  const filtrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(texto)
  );

  mostrarProductos(filtrados);
});

// ===============================
// SIDEBAR
// ===============================
function toggleCarrito() {
  const sidebar = document.getElementById("sidebar-carrito");
  sidebar.classList.toggle("abierto");
}

// ===============================
// NOTIFICACIÓN
// ===============================
function mostrarNotificacion(mensaje) {
  const contenedor = document.getElementById("notificaciones");
  const notif = document.createElement("div");
  notif.className = "notificacion";
  notif.textContent = mensaje;
  contenedor.appendChild(notif);
  setTimeout(() => notif.remove(), 3000);
}
/// ===============================
// GENERAR PDF
// ===============================
function generarPDF() {
  if (carrito.length === 0) {
    alert("El carrito está vacío");
    return;
  }

  const { jsPDF } = window.jspdf;

  // Tamaño tipo ticket
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [80, 200]
  });

  let y = 10;
  let total = 0;

  // ===============================
  // HEADER
  // ===============================
  doc.setFont("courier", "bold");
  doc.setFontSize(14);
  doc.text("MI TIENDA", 40, y, { align: "center" });

  y += 5;
  doc.setFontSize(8);
  doc.setFont("courier", "normal");
  doc.text("Villarrica - Paraguay", 40, y, { align: "center" });

  y += 4;
  doc.text(new Date().toLocaleString(), 40, y, { align: "center" });

  y += 5;
  doc.line(5, y, 75, y);

  // ===============================
  // ENCABEZADO TABLA
  // ===============================
  y += 6;
  doc.setFontSize(8);
  doc.setFont("courier", "bold");

  doc.text("Prod", 5, y);
  doc.text("Cant", 45, y);
  doc.text("Subt", 75, y, { align: "right" });

  y += 2;
  doc.line(5, y, 75, y);

  // ===============================
  // PRODUCTOS
  // ===============================
  y += 5;
  doc.setFont("courier", "normal");

  carrito.forEach((producto) => {
    const subtotal = producto.precio * producto.cantidad;
    total += subtotal;

    // Nombre corto para ticket
    let nombre = producto.nombre;
    if (nombre.length > 12) {
      nombre = nombre.substring(0, 12) + ".";
    }

    doc.text(nombre, 5, y);
    doc.text(`${producto.cantidad}`, 48, y);
    doc.text(`${subtotal.toLocaleString()}`, 75, y, { align: "right" });

    y += 5;
  });

  // ===============================
  // TOTAL
  // ===============================
  y += 3;
  doc.line(5, y, 75, y);

  y += 6;
  doc.setFont("courier", "bold");
  doc.setFontSize(10);

  doc.text("TOTAL:", 5, y);
  doc.text(`${total.toLocaleString()} Gs.`, 75, y, { align: "right" });

  // ===============================
  // FOOTER
  // ===============================
  y += 10;
  doc.setFontSize(8);
  doc.setFont("courier", "normal");

  doc.text("Gracias por su compra", 40, y, { align: "center" });

  y += 4;
  doc.text("Vuelva pronto", 40, y, { align: "center" });

  // ===============================
  // VISTA PREVIA (NO DESCARGA)
  // ===============================
  window.open(doc.output("bloburl"), "_blank");
}

// ===============================
// INICIALIZAR
// ===============================
mostrarProductos(productos);
mostrarCarrito();