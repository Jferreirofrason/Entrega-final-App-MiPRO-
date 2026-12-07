import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MENSAJES_DE_ACCESO,
  clasificarFalloDeAcceso,
  leerEscenarioAcceso,
} from "../src/app/logic/acceso.ts";

test("sin conexión, el fallo es de conexión aunque el escenario diga otra cosa", () => {
  // Sin señal, ningún servidor contestó: decir "la contraseña no es
  // correcta" manda a corregir un dato que estaba bien.
  assert.equal(clasificarFalloDeAcceso(false, "credenciales"), "conexion");
  assert.equal(clasificarFalloDeAcceso(false, "servicio"), "conexion");
  assert.equal(clasificarFalloDeAcceso(false, null), "conexion");
});

test("con conexión, manda el escenario, y sin escenario el acceso funciona", () => {
  assert.equal(clasificarFalloDeAcceso(true, "credenciales"), "credenciales");
  assert.equal(clasificarFalloDeAcceso(true, "servicio"), "servicio");
  assert.equal(clasificarFalloDeAcceso(true, null), null);
});

test("el escenario sale de la URL y lo desconocido no inventa un fallo", () => {
  assert.equal(leerEscenarioAcceso("?acceso=credenciales"), "credenciales");
  assert.equal(leerEscenarioAcceso("?acceso=conexion"), "conexion");
  assert.equal(leerEscenarioAcceso("?acceso=servicio"), "servicio");
  assert.equal(leerEscenarioAcceso("?acceso=bloqueada"), "bloqueada");
  assert.equal(leerEscenarioAcceso("?acceso=cualquiera"), null);
  assert.equal(leerEscenarioAcceso(""), null);
});

test("la cuenta bloqueada solo aparece si la informan, nunca la deduce la app", () => {
  // No hay conteo de intentos en ninguna parte: dos intentos fallidos
  // seguidos NO bloquean nada. El estado llega de afuera o no llega.
  assert.equal(clasificarFalloDeAcceso(true, "bloqueada"), "bloqueada");
  assert.equal(clasificarFalloDeAcceso(true, null), null);
  // Y sin conexión tampoco: nadie pudo informar un bloqueo.
  assert.equal(clasificarFalloDeAcceso(false, "bloqueada"), "conexion");
});

test("credenciales no comparte mensaje con ningún otro fallo", () => {
  // Es el defecto que se reportó: contraseña equivocada contestaba con el
  // error de servidor. Lo que esta prueba cuida es que no vuelvan a ser el
  // mismo texto.
  const otros = (["conexion", "servicio", "bloqueada"] as const).map(
    (f) => MENSAJES_DE_ACCESO[f].texto,
  );
  assert.ok(!otros.includes(MENSAJES_DE_ACCESO.credenciales.texto));
  for (const m of Object.values(MENSAJES_DE_ACCESO)) {
    assert.ok(m.texto.length > 0, "ningún fallo se queda sin mensaje");
  }
});

test("conexión y servicio dicen lo mismo, porque es lo que pidió el refinamiento", () => {
  // Se clasifican aparte (el navegador sabe si no hay señal) pero desde el
  // lado de la persona son el mismo problema.
  assert.equal(
    MENSAJES_DE_ACCESO.conexion.texto,
    MENSAJES_DE_ACCESO.servicio.texto,
  );
});

test("los textos son los que pidió negocio, literales", () => {
  assert.equal(
    MENSAJES_DE_ACCESO.credenciales.texto,
    "Revisa tu correo y contraseña e inténtalo nuevamente.",
  );
  assert.equal(
    MENSAJES_DE_ACCESO.conexion.texto,
    "No pudimos iniciar sesión. Inténtalo nuevamente en unos minutos.",
  );
});

test("solo el fallo de credenciales señala los campos", () => {
  // Los otros tres no son culpa de lo que se escribió: no marcan los campos
  // en rojo. Un bloqueo tampoco, la contraseña puede estar bien.
  assert.equal(MENSAJES_DE_ACCESO.credenciales.enLosCampos, true);
  assert.equal(MENSAJES_DE_ACCESO.conexion.enLosCampos, false);
  assert.equal(MENSAJES_DE_ACCESO.servicio.enLosCampos, false);
  assert.equal(MENSAJES_DE_ACCESO.bloqueada.enLosCampos, false);
});

test("el mensaje de credenciales no dice cuál de los dos datos está mal", () => {
  const texto = MENSAJES_DE_ACCESO.credenciales.texto.toLowerCase();
  assert.ok(texto.includes("correo") && texto.includes("contraseña"));
  assert.ok(!texto.includes("no existe"), "no confirma qué correos están registrados");
});
