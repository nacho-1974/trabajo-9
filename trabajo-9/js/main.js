class Producto {
    constructor(id, nombre, precio, categoria, stock) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.categoria = categoria;
        this.stock = stock;
    }
}

const productosIniciales = [
    new Producto(1, "Zapatillas Urbanas", 50000, "Calzado", 10),
    new Producto(2, "Remera Oversize", 20000, "Indumentaria", 25),
    new Producto(3, "Buzo Hoodie", 35000, "Indumentaria", 8),
    new Producto(4, "Gorra Trucker", 12000, "Accesorios", 15),
    new Producto(5, "Medias Deportivas", 5000, "Accesorios", 30)
];

let catalogo = [];


const contenedor = document.getElementById("contenedor-productos");
const formulario = document.getElementById("form-producto");
const inputBusqueda = document.getElementById("busqueda");
const mensajeError = document.getElementById("mensaje-error");
const bannerPromo = document.getElementById("banner-promocion");

const guardarCatalogoEnStorage = () => localStorage.setItem("catalogo_productos", JSON.stringify(catalogo));


setTimeout(() => {
    if (bannerPromo) {
        bannerPromo.textContent = "🔥 ¡Cupón: DESCUENTO10 para 10% OFF en toda la tienda!";
        bannerPromo.style.display = "block";
    }
}, 3000);


const obtenerCatalogo = () => new Promise((resolve) => {
    setTimeout(() => {
        const guardado = localStorage.getItem("catalogo_productos");
        resolve(guardado ? (JSON.parse(guardado) ?? productosIniciales) : productosIniciales);
    }, 1500);
});


async function inicializarApp() {
    contenedor.innerHTML = "<p class='mensaje-estado'>⏳ Cargando catálogo...</p>";
    try {
        catalogo = await obtenerCatalogo();
        aplicarFiltro();
    } catch (error) {
        contenedor.innerHTML = "<p class='mensaje-estado'>⚠️ Ocurrió un error al cargar los productos.</p>";
    } finally {
        guardarCatalogoEnStorage();
    }
}

function renderizarProductos(lista) {
    contenedor.innerHTML = lista.length ? "" : "<p class='mensaje-estado'>No se encontraron productos.</p>";

    lista.forEach(({ id, nombre, precio, categoria, stock }) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta";
        tarjeta.innerHTML = `
            <h3>${nombre}</h3>
            <p class="cat">${categoria}</p>
            <p class="precio">$${precio}</p>
            <p class="stock">Stock: ${stock} u.</p>
            <div class="acciones">
                <button type="button" class="btn-stock" data-id="${id}">-1 Stock</button>
                <button type="button" class="btn-eliminar" data-id="${id}">Eliminar</button>
            </div>
        `;
        contenedor.appendChild(tarjeta);
    });
}

function aplicarFiltro() {
    const texto = (inputBusqueda?.value ?? "").trim().toLowerCase();
    const filtrados = catalogo.filter(p => 
        p.nombre.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto)
    );
    renderizarProductos(filtrados);
}

contenedor.addEventListener("click", (e) => {
    const id = parseInt(e.target.dataset.id, 10);

    if (e.target.classList.contains("btn-eliminar")) {
        const idx = catalogo.findIndex(p => p.id === id);
        if (idx !== -1) catalogo.splice(idx, 1);
    } else if (e.target.classList.contains("btn-stock")) {
        const prod = catalogo.find(p => p.id === id);
        if (prod && prod.stock > 0) prod.stock--;
    } else return;

    guardarCatalogoEnStorage();
    aplicarFiltro();
});

formulario.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const precio = parseFloat(document.getElementById("precio").value);
    const categoria = document.getElementById("categoria").value.trim();
    const stock = parseInt(document.getElementById("stock").value, 10);

    if (mensajeError) mensajeError.textContent = "";

    if (!nombre || isNaN(precio) || precio <= 0 || !categoria || isNaN(stock) || stock < 0) {
        if (mensajeError) mensajeError.textContent = "Completá todos los campos con datos válidos.";
        return;
    }

    const nuevoId = catalogo.length > 0 ? Math.max(...catalogo.map(p => p.id)) + 1 : 1;
    catalogo.push(new Producto(nuevoId, nombre, precio, categoria, stock));
    
    guardarCatalogoEnStorage();
    aplicarFiltro();
    formulario.reset();
});

inputBusqueda.addEventListener("input", aplicarFiltro);
inputBusqueda.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        inputBusqueda.value = "";
        aplicarFiltro();
    }
});

inicializarApp();

