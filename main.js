const validacion = /^(\([0-9]+[+\-/*][0-9]+\)|\([0-9]+[+\-/*][0-9]+\)[+\-/*][0-9]+|[0-9]+[+\-/*]\([0-9]+[+\-/*][0-9]+\)|\([0-9]+[+\-/*][0-9]+\)[+\-/*]\([0-9]+[+\-/*][0-9]+\))$/;

let btn1 = document.getElementById("btn_generar");
let arbol = document.getElementById("contenido_arbol");
let dibujo = ``;

const estilos = {
    color: '#1221a5ff',
    outline: false,
    endPlugOutline: false,
    endPlugSize: 1,
    startPlug: 'behind',
    endPlug: 'behind'
};


const nodo = (valor,id) => {  
    return `<div class='col-2 align-self-end'><span id="${id}" class='btn btn-danger rounded-circle'>${valor}</span></div>`;
};

const nodo2 = (valor,id) => {
    return `<div class='col-2'><span id="${id}" class='btn btn-danger rounded-circle'>${valor}</span></div>`;
};

const generar_arbol = (expresion,id) =>{
    let hojas = expresion.split(/[+\-/*]/);
    let operador = expresion.replace(/[0-9]+/g,"");
    dibujo  = `<div class="row justify-content-around" style="height: 100px;">`;
    dibujo += `${hojas[0] ? nodo(hojas[0], "a"+id) : ""}`;
    dibujo += nodo2(operador, "o"+id);
    dibujo += `${hojas[1] ? nodo(hojas[1], "b"+id) : ""}</div>`;
    arbol.innerHTML += `<div class="col">${dibujo}</div>`;
};

// ========================
// CLASE NODO
// ========================
class Nodo {
    constructor(valor, izquierda = null, derecha = null) {
        this.valor = valor;
        this.izquierda = izquierda;
        this.derecha = derecha;
    }
}

// ========================
// CONSTRUIR ÁRBOL
// ========================
function construirArbol(expresion) {
    expresion = expresion.replace(/\s+/g, ""); // quitar espacios

    // Encontrar operador de menor precedencia (+ - nivel 1, * / nivel 2)
    function encontrarOperador(expr) {
        let nivel = 0;
        let pos = -1;
        let prioridad = Infinity;
        for (let i = 0; i < expr.length; i++) {
            let c = expr[i];
            if (c === "(") nivel++;
            else if (c === ")") nivel--;
            else if ((c === "+" || c === "-") && nivel === 0 && prioridad >= 1) {
                prioridad = 1;
                pos = i;
            } else if ((c === "*" || c === "/") && nivel === 0 && prioridad >= 2) { // 👈 corregido
                prioridad = 2;
                pos = i;
            }
        }
        return pos;
    }

    // Caso base: número
    if (/^\d+$/.test(expresion)) return new Nodo(expresion);

    // Quitar paréntesis exteriores
    if (expresion[0] === "(" && expresion[expresion.length - 1] === ")") {
        let sub = expresion.substring(1, expresion.length - 1);
        if (encontrarOperador(sub) !== -1) expresion = sub;
    }

    let pos = encontrarOperador(expresion);
    if (pos !== -1) {
        let operador = expresion[pos];
        let izquierda = construirArbol(expresion.substring(0, pos));
        let derecha = construirArbol(expresion.substring(pos + 1));
        return new Nodo(operador, izquierda, derecha);
    }

    return new Nodo(expresion);
}

// ========================
// RECORRIDOS
// ========================
function preorden(nodo) {
    if (!nodo) return [];
    return [nodo.valor].concat(preorden(nodo.izquierda), preorden(nodo.derecha));
}

function inorden(nodo) {
    if (!nodo) return "";
    if (!nodo.izquierda && !nodo.derecha) return nodo.valor; // hoja
    return "(" + inorden(nodo.izquierda) + " " + nodo.valor + " " + inorden(nodo.derecha) + ")";
}

function postorden(nodo) {
    if (!nodo) return [];
    return [].concat(postorden(nodo.izquierda), postorden(nodo.derecha), [nodo.valor]);
}

// ========================
// DIBUJAR CONEXIONES
// ========================
const conectar = (expresion,id) => {
    let hojas = expresion.split(/[+\-/*]/);
    if (hojas[0]){
        new LeaderLine(
            document.getElementById("o"+id),
            document.getElementById("a"+id),
            estilos
        );
    }else{
        new LeaderLine(
            document.getElementById("o"+id),
            document.getElementById("o"+(id-1)),
            estilos
        );
    }
    if (hojas[1]){
        new LeaderLine(
            document.getElementById("o"+id),
            document.getElementById("b"+id),
            estilos
        );
    }else{
        new LeaderLine(
            document.getElementById("o"+id),
            document.getElementById("o"+(id-1)),
            estilos
        );
    }
};

const determinar_operaciones = (expresion) => {
    let op = expresion.split(/\)+|\(+/g);
    return op
        .map((operacion)=> operacion.replace(/[()]/g,"")) // quita todos los () 
        .filter((operacion)=> operacion.trim() !== "");   // quita vacíos
};

// ========================
// EVENTO CLICK
// ========================
btn1.addEventListener("click", () => {
    arbol.innerHTML = "";
    let cont = 0;
    let expresion = document.getElementById("expresion").value;

    // Mostrar expresión
    document.getElementById("expresionMostrada").textContent = expresion || "---";

    if (validacion.test(expresion)) {
        // Construir árbol y calcular recorridos
        let raiz = construirArbol(expresion);

        document.getElementById("preorden").textContent = preorden(raiz).join(" ");
        document.getElementById("inorden").textContent = inorden(raiz);
        document.getElementById("postorden").textContent = postorden(raiz).join(" ");

        // Dibujar árbol (tu lógica original)
        if (/^\([0-9]+[+\-/*]{1}[0-9]+\)[+\-/*][0-9]+$|^[0-9]+[+\-/*]{1}\([0-9]+[+\-/*]{1}[0-9]+\)$|^\([0-9]+[+\-/*]{1}[0-9]+\)[+\-/*]\([0-9]+[+\-/*]{1}[0-9]+\)$/.test(expresion)) {
            let operaciones = determinar_operaciones(expresion);
            operaciones.map((op) => {
                if (op != "") {
                    generar_arbol(op, cont);
                    cont++;
                }
            });
            cont = 0;
            operaciones.map((op) => {
                if (/^[0-9]+[+\-/*]{1}[0-9]+$/.test(op)) {
                    conectar(op, cont);
                }
                cont += op != "" ? 1 : 0;
            });
            if (cont > 2) {
                new LeaderLine(
                    document.getElementById("o0"),
                    document.getElementById("o1"),
                    estilos
                );
                new LeaderLine(
                    document.getElementById("o1"),
                    document.getElementById("o2"),
                    estilos
                );
            }
        } else {
            generar_arbol(expresion);
        }
    } else {
        alert("Expresion matematica no valida!!");
    }
});
