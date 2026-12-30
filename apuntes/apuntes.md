# Apuntes: TypeScript, React y NestJS

Cosas puntuales para consultar después: qué hace cada sintaxis y por qué se usa así.

**Índice**

- **TypeScript**
  1. Compilación vs ejecución: qué pasa con los tipos
  2. `const` vs `type`: datos vs forma
  3. `type` vs `interface` vs `class`
  4. Uniones (`|`)
  5. Recibir un objeto: entero vs desestructurado
  6. `export` e `import`: default vs nombrados
- **React**
  7. Variables de estado (`useState`)
  8. `children`
  9. Fragment (`<> </>`)
  10. Operador ternario (`? :`)
  11. Hooks personalizados (`useUsers`)
  12. React Router: `Link` (viajar entre rutas)
  13. React Router: `useParams` (leer datos de la URL)
- **NestJS**
  14. `@Param` vs `@Body` vs `@Query` (y `ParseIntPipe`)

---

## TypeScript

### 1. Compilación vs ejecución: qué pasa con los tipos

El navegador y Node **solo entienden JavaScript**. TypeScript es JavaScript con tipos encima, y antes de ejecutarse se traduce a JavaScript. En esa traducción **los tipos se borran**.

```ts
// Lo que escribes (TypeScript)
function saludar(nombre: string): string {
  return `Hola ${nombre}`
}

// Lo que se ejecuta (JavaScript): los tipos desaparecieron
function saludar(nombre) {
  return `Hola ${nombre}`
}
```

Hay **dos momentos** distintos:

| | Compilación | Ejecución |
|---|---|---|
| **Cuándo** | Mientras escribes y al traducir el código | Cuando la app ya está corriendo |
| **Quién trabaja** | TypeScript (el editor, `tsc`, Vite) | El navegador o Node |
| **Qué existe** | Tipos, `type`, `interface` | Valores reales: objetos, datos del fetch, clases |
| **Qué detecta** | Errores de tipos (subrayado rojo) | Errores con datos reales (un 500, un `undefined`) |

**Consecuencias importantes:**

- **`type` e `interface` no existen al ejecutar.** No pueden revisar datos que llegan de afuera (un body, una respuesta de fetch). Por eso los DTO de Nest son `class` (ver sección 3).
- **TypeScript confía en lo que le digas sobre datos externos.** `res.json()` devuelve `any`; si escribes `useState<User[]>`, TypeScript asume que llegarán `User`, pero no lo comprueba al ejecutar.
- **El editor revisa en vivo**: VS Code tiene a TypeScript (`tsserver`) corriendo en segundo plano. Ese es el origen del subrayado rojo. Extensiones como *Pretty TypeScript Errors* solo muestran esos mismos errores con otro formato.
- **`npm run dev` (Vite) no revisa tipos**: solo los borra y ejecuta. Por eso la app puede verse bien en el navegador aunque el editor muestre errores. **`npm run build` sí los revisa** (corre `tsc`) y falla si hay errores.

**Inferencia y `strict`**

- TypeScript **deduce tipos a partir de valores**: `const nombre = "Ana"` ya es `string` sin escribirlo.
- Los **parámetros de una función no tienen valor** cuando se define la función (llega después, al llamarla), así que no hay de dónde deducir. Sin tipo, serían `any` ("cualquier cosa, no reviso").
- El proyecto tiene `"strict": true` en el `tsconfig`, que incluye `noImplicitAny`: prohíbe ese `any` silencioso. Por eso un parámetro sin tipo da error `ts(7031)` *"tiene un tipo 'any' implícito"*.

---

### 2. `const` vs `type`: datos vs forma

| | Qué hace | ¿Existe al ejecutar? |
|---|---|---|
| `const persona = { ... }` | **Crea el objeto**, con sus datos reales | ✅ Sí |
| `type Persona = { ... }` | **Describe la forma**: nombres de propiedades y sus tipos, sin datos | ❌ No, se borra al compilar |

```ts
type Persona = { nombre: string; apellido: string }      // la plantilla (reglas)

const ana: Persona = { nombre: "Ana", apellido: "Pérez" } // el objeto (datos)
const luis: Persona = { nombre: "Luis" }                  // ❌ falta apellido: el type lo detecta
```

- Un `type` solo no tiene datos: `console.log(Persona.nombre)` da error, porque `Persona` no es un valor.
- **Inferencia**: si creas el objeto con `const` sin type, TypeScript deduce la forma mirando el valor, y el autocompletado funciona igual.

```ts
const persona = { nombre: "Ana", apellido: "Pérez" }
// TypeScript infiere: { nombre: string; apellido: string }
```

**¿Cuándo escribir un type a mano?** Cuando TypeScript no tiene un valor del cual deducir, o la forma se repite:
1. **Parámetros de funciones**: el valor llega después, cuando alguien llama a la función.
2. **Datos que vienen de afuera**: `res.json()` devuelve `any`, así que se tipa con, por ejemplo, `useState<User[]>`.
3. **Misma forma en varios lugares**: el type asegura que todos los objetos tengan lo mismo.

> Resumen: **el `const` pone los datos, el `type` pone las reglas.**

---

### 3. `type` vs `interface` vs `class`

| | ¿Crea objetos? | ¿Existe al ejecutar? | Para qué |
|---|---|---|---|
| `type` | ❌ No | ❌ No | Describir formas simples, props, **uniones** |
| `interface` | ❌ No | ❌ No | Describir formas de objetos, sobre todo con **herencia** (`extends`) |
| `class` | ✅ Sí, con `new` | ✅ Sí | Molde que crea objetos y además sirve como tipo |

**⭐ Mi convención (cuándo uso cada uno)**

- **Front → `type` para casi todo**: props de componentes, formas de datos (`User`), uniones.
- **`interface` solo cuando quiero extender** otra forma. Me resulta más cómodo y legible `extends` que la intersección `&` de los type:

```ts
// Con interface (la que prefiero)
interface Persona { nombre: string }
interface Empleado extends Persona { sueldo: number }

// Lo mismo con type (funciona, pero me resulta menos claro)
type Persona2 = { nombre: string }
type Empleado2 = Persona2 & { sueldo: number }
```

- **`class` solo en el back**: los DTO de Nest.

```ts
class CreateUserDto {
  @IsString() name: string
  @IsEmail() email: string
}
```

**Por qué los DTO de Nest son `class` y no `type`/`interface`**: el `ValidationPipe` revisa el body *mientras corre el servidor*. Los `type` e `interface` ya no existen en ese momento (se borraron al compilar, ver sección 1); la clase sí, junto con sus decoradores (`@IsString`, `@IsEmail`), que son las reglas que el pipe lee.

**`extends` vs `implements`**:
- `extends`: **heredar**. Una interface extiende otra (suma propiedades), o una clase extiende otra clase (hereda código).
- `implements`: una clase **promete cumplir** la forma de una interface. No hereda nada, solo se revisa que tenga todo.

**Diferencia con Java**:
- En Java un objeto siempre necesita una clase. En JavaScript, un objeto es solo un conjunto de pares clave-valor y se crea directo con `{ }`. Las clases son opcionales.
- Java revisa *de qué clase* es el objeto (tipado nominal). TypeScript revisa *qué forma tiene* (tipado estructural): si tiene las propiedades correctas, sirve, venga de donde venga.
- Las propiedades son públicas por defecto, así que no se usan getters/setters salvo que haga falta encapsular.
- Un `type`/`interface` se parece más a una **interface de Java** (un contrato) que a una clase, pero no hace falta declarar `implements` para cumplirlo: basta con tener la forma.

---

### 4. Uniones (`|`): "puede ser esto, o esto, o esto"

Una unión limita los valores o tipos permitidos a las opciones que tú das. Se escriben con `|` (se lee "o") dentro de un **tipo**, y ese tipo se aplica a un `const`, un parámetro o una prop.

**Unión de tipos**: la variable puede tener uno de varios tipos.

```ts
let id: number | string
id = 5        // ✅
id = "abc"    // ✅
id = true     // ❌ boolean no está entre las opciones
```

**Unión de valores literales**: la variable solo puede tener ciertos valores exactos. Es la más útil.

```ts
type Rol = 'admin' | 'editor' | 'lector'

const rol: Rol = 'admin'      // ✅
const otro: Rol = 'jefe'      // ❌ 'jefe' no está en la lista
```

- El editor autocompleta las opciones válidas y marca error si escribes una que no existe (por ejemplo, un error de tipeo como `'admn'`).
- Se usan mucho en props: `variante: 'primario' | 'peligro'` para un botón.
- `children?: React.ReactNode` también es una unión por dentro: `string | number | ReactElement | null | undefined | ...`.
- El `?` de una propiedad opcional equivale a agregar `| undefined`.

---

### 5. Recibir un objeto: entero vs desestructurado

Una función que recibe un objeto **siempre recibe un solo parámetro**: el objeto. Lo que cambia es qué haces con él apenas llega.

**Forma A: objeto entero.** Le pones un nombre (cualquiera: `props`, `userData`, `datos`) y accedes con punto.

```tsx
function BasicCard(props: BasicCardProps) {
  return <h2>{props.name}</h2>
}
```

**Forma B: desestructurado.** Lo desarmas en la misma entrada y te quedas con las propiedades como variables sueltas.

```tsx
function BasicCard({ name, email, children }: BasicCardProps) {
  return <h2>{name}</h2>
}
```

La forma B es un atajo para:

```tsx
function BasicCard(props: BasicCardProps) {
  const { name, email, children } = props
  ...
}
```

**Por qué se usan sin punto: el punto está escondido**

La desestructuración **sí accede con punto**, solo que lo hace por ti. JavaScript la ejecuta así:

```tsx
function BasicCard(props: BasicCardProps) {
  const name = props.name         // ← el punto que no escribiste
  const email = props.email
  const children = props.children
  ...
}
```

Después de eso, `name` ya no es "un atributo del objeto": es una **variable normal** con una copia del valor. Por eso se usa directo, sin `props.`.

**No es cosa de React, es JavaScript puro.** Funciona con cualquier objeto y cualquier función:

```js
const persona = { nombre: "Ana", edad: 30 }
const { nombre, edad } = persona      // nombre = persona.nombre, edad = persona.edad
console.log(nombre)                   // "Ana"

function saludar({ nombre }) { return `Hola ${nombre}` }
saludar({ nombre: "Ana", edad: 30 })  // "Hola Ana" (sin React de por medio)
```

React solo arma el objeto con los atributos que escribiste (`<Greeting title="Hola" name="Joe" />` → `{ title: "Hola", name: "Joe" }`) y llama a tu función con él: `Greeting(objeto)`. El "sacar" las propiedades lo hace JavaScript.

**Los nombres tienen que coincidir** (en JS y en TS): la desestructuración de objetos busca **por nombre**. Si el componente se usa con `title="..."`, adentro hay que sacar `{ title }`. Con `{ titulo }` buscaría `props.titulo`, que no existe → `undefined`.

- El **orden no importa**: `{ name, title }` = `{ title, name }`. (Al revés que en arrays, como `[name, setName]` del `useState`, donde importa la posición y el nombre es libre.)
- Para usar **otro nombre** adentro se renombra con `:` → `{ title: titulo }` = "saca `title` y guárdalo como `titulo`". Izquierda: el nombre de la prop. Derecha: el tuyo.
- En **JavaScript**, un nombre mal escrito no avisa: solo llega `undefined`. En **TypeScript**, el type marca el error en el editor (y también en el lugar donde se usa el componente, si falta una prop obligatoria o pasas una que no existe).

**Desestructuración anidada**: el molde copia la forma del objeto, así que se puede entrar en un objeto de adentro.

```jsx
// props = { name: "Ryan", address: { city: "New York", street: "123 Main" } }
function UserCard({ name, address: { city, street } }) { ... }
// city = props.address.city, street = props.address.street
```

- Aquí `address: { ... }` no renombra: significa "entra en `address` y saca esto". La variable `address` **no se crea**.
- Alternativa más legible: `const { city, street } = address` dentro de la función.

**Cómo se lee la forma B:**

```
{ name, email, children }  :  BasicCardProps
└── izquierda ──────────┘     └── derecha ─┘
qué variables saco             tipo del objeto COMPLETO
(JavaScript)                   (TypeScript, se borra al compilar)
```

- A la izquierda van **solo nombres**, sin tipos. Puedes sacar todas las propiedades o solo las que uses.
- A la derecha va el tipo **del objeto entero**, no de cada variable por separado. Puede ser un type con nombre (`BasicCardProps`) o uno en línea (`{ name: string; email: string }`): son lo mismo.
- Lo que el que llama **debe pasar** lo decide el type (derecha), no lo que saques a la izquierda.

**⭐ Cuándo usar cada una** (lo importante):

> El criterio: **¿voy a pasar el objeto completo a otro lado, o voy a usar sus partes por separado?**

- **React (componentes) → desestructurar.** El objeto *termina* en el componente: cada parte va a un lugar distinto de la pantalla (`name` al `h2`, `email` al `p`, `children` donde lo ubiques). Tenerlas sueltas evita escribir `props.` en todos lados y se lee más limpio.
- **Back (service con Prisma) → objeto entero.** El objeto *pasa de largo*: entra por el controller, pasa por el service y llega a Prisma **sin desarmarse**, porque Prisma recibe objetos (`create({ data: userData })`) y `userData` ya tiene la forma que espera. Desarmarlo obligaría a volver a armarlo: `data: { name, email }`.

```ts
createUser(userData: CreateUserDto) {
  return this.prisma.user.create({ data: userData })   // se entrega tal cual
}
```

- Es una **tendencia, no una regla** de front vs back: en el back se desestructura si necesitas revisar una parte (por ejemplo, validar el email antes de guardar), y en React se usa `props` entero si hay que pasarle todas las props a un hijo.
- Pasar el objeto entero a Prisma es seguro gracias al **DTO + `ValidationPipe({ whitelist: true })`**: borra las propiedades que no están en el DTO antes de que el objeto llegue al service.

**⚠️ Errores típicos**

```tsx
// ❌ Tipos DENTRO de la desestructuración
function BasicCard({ name: string, email: string })
// En una desestructuración, ":" significa RENOMBRAR:
// "saca name y guárdalo en una variable llamada string" → no es un tipo

// ❌ Llaves alrededor del nombre del type
function BasicCard(props: { BasicCardProps })
// Las llaves después de ":" crean un tipo NUEVO en línea,
// con una propiedad llamada BasicCardProps sin tipo. Va sin llaves: props: BasicCardProps

// ❌ Forma A pero usando variables sueltas
function BasicCard(props: BasicCardProps) {
  return <h2>{name}</h2>   // name no existe: es props.name (o desestructurar)
}

// ❌ Sin ningún tipo
function BasicCard({ name, email })
// Error ts(7031) "tiene un tipo 'any' implícito" (ver sección 1: strict / noImplicitAny)
```

> Las llaves `{ }` significan cosas distintas según dónde están: en el lugar del parámetro son **desestructuración** (JS); después de `:` son un **tipo** (TS).

---

### 6. `export` e `import`: default vs nombrados

Cada archivo es un **módulo**: todo lo que declares adentro es **privado** de ese archivo, salvo lo que marques con `export`. Lo que no se exporta no se puede importar desde ningún otro lado.

Hay dos tipos de export:

| | Export **nombrado** | Export **default** |
|---|---|---|
| Cómo se exporta | `export function Navbar() {...}` | `export default Product` |
| Cuántos por archivo | Todos los que quieras | **Solo uno** |
| Cómo se importa | **Con llaves**: `import { Navbar } from './Product'` | **Sin llaves**: `import Product from './Product'` |
| Nombre al importar | **El mismo** con que se exportó | **Cualquiera**: el archivo dice "esto es lo principal" |

**Ejemplo**

```js
// Product.js
function Product() { ... }            // sin export aquí...
export function Navbar() { ... }      // export nombrado
function Ayudante() { ... }           // sin export: PRIVADA, nadie la puede importar

export default Product                // ...se exporta como default aquí abajo
```

```js
// index.js
import Product from './Product'                  // el default, sin llaves
import { Navbar } from './Product'               // el nombrado, con llaves
import Product, { Navbar } from './Product'      // los dos en una línea (default primero)
import { Ayudante } from './Product'             // ❌ no existe: no se exportó
```

**⚠️ `export default` no exporta "todo el archivo"**: exporta **solo** lo que nombras (`Product`). Si `Navbar` no tuviera su propio `export`, no habría forma de usarla desde otro archivo. Cada cosa que quieras usar afuera necesita su export.

**Si todo es nombrado** (sin default), se importa todo con llaves:

```js
// Product.js
export function Product() { ... }
export function Navbar() { ... }

// index.js
import { Product, Navbar } from './Product'
```

**Detalles útiles**

- **Renombrar un nombrado** al importar: `import { Navbar as Menu } from './Product'`.
- **Por qué las llaves**: un import nombrado es como **desestructurar** el módulo (sección 5): de todo lo que exporta, saca `Navbar`. Por eso tiene que coincidir el nombre. El default no lleva llaves porque es un solo valor y le pones el nombre que quieras.
- **`import type { User } from './types'`**: importa solo un tipo. Se borra al compilar (sección 1), así que no agrega nada al código final.
- **En el back (Nest con ESM)** las rutas de import de archivos propios terminan en `.js` aunque el archivo sea `.ts`: `import { UsersService } from './users.service.js'`. Es porque la ruta apunta al archivo JavaScript que existirá *después* de compilar.
- **Convención**: en React es común un componente principal por archivo con `export default` (como `BasicCard` o `Home`). Para cosas chicas que viven juntas (varios helpers, tipos, componentes pequeños) se usan exports nombrados.

---

## React

### 7. Variables de estado (`useState`)

**Qué son**: valores que React **recuerda entre renders** y que, cuando cambian, hacen que el componente **se vuelva a renderizar** para mostrar lo nuevo. Son la forma de decirle a React "este dato cambió, actualiza la pantalla".

**Por qué no sirve una variable normal**

```tsx
function Contador() {
  let cuenta = 0
  return <button onClick={() => cuenta++}>{cuenta}</button>   // ❌ siempre muestra 0
}
```

- Cambiar `cuenta` no le avisa nada a React, así que no vuelve a renderizar.
- Y aunque renderizara, en cada render la función se ejecuta desde cero y `let cuenta = 0` vuelve a empezar.

El estado resuelve las dos cosas: React **guarda el valor fuera de la función** y te lo entrega en cada render, y el `set` **le avisa** que hay que renderizar de nuevo.

**Cómo se declara**

```tsx
const [name, setName] = useState('')
//     │      │                  └── valor inicial (solo se usa en el primer render)
//     │      └── función para cambiar el valor
//     └── valor actual
```

`useState` devuelve un **array de dos posiciones**:

| Posición | Qué es | Ejemplo |
|---|---|---|
| `[0]` | El **valor actual** del estado | `''`, después `'Ana'`... |
| `[1]` | La **función `set`** para cambiarlo | `setName` |

Los corchetes `[name, setName]` son **desestructuración de array** (igual que la de objetos de la sección 5, pero con `[ ]`):

```tsx
const [name, setName] = useState('')

// es un atajo para:
const estado = useState('')
const name = estado[0]
const setName = estado[1]
```

- En un array importa la **posición**, no el nombre. Por eso los nombres los eliges tú: la convención es `algo` y `setAlgo`.
- En la desestructuración de **objetos** pasa lo contrario: importa el nombre de la propiedad (`{ name, email }`), no el orden.

**Valor inicial y tipo**

```tsx
const [name, setName] = useState('')                 // string, se infiere del ''
const [cargando, setCargando] = useState(false)      // boolean
const [users, setUsers] = useState<User[]>([])       // con [] vacío TypeScript no sabe qué irá
                                                     // dentro, así que se indica con <User[]>
```

**Cómo se cambia: siempre con el `set`**

```tsx
setName('Ana')                  // reemplaza el valor y agenda un re-render
name = 'Ana'                    // ❌ no se puede (es const) y además React no se enteraría
```

Al llamar al `set`: React guarda el valor nuevo → vuelve a ejecutar el componente → en ese nuevo render, `name` ya vale `'Ana'` → compara y actualiza solo lo que cambió en el DOM.

> ⚠️ El valor **no cambia en la misma línea**: después de `setName('Ana')`, la variable `name` sigue teniendo el valor viejo hasta el próximo render. El `set` no modifica la variable; pide un render nuevo donde la variable tendrá el valor nuevo.

**Arrays y objetos: crear uno nuevo, no modificar el existente**

React decide si algo cambió comparando **si es el mismo array/objeto** que antes. Si lo modificas por dentro (`push`, `splice`), sigue siendo el mismo, y React puede no darse cuenta.

```tsx
users.push(newUser); setUsers(users)                          // ❌ mismo array modificado

setUsers([...users, newUser])                                 // ✅ agregar: array nuevo con todo + el nuevo
setUsers(users.filter((u) => u.id !== id))                    // ✅ eliminar: filter devuelve uno nuevo
setUsers(users.map((u) => (u.id === id ? updatedUser : u)))   // ✅ editar: map devuelve uno nuevo
```

---

### 8. `children`: el contenido entre las etiquetas

`children` es **lo que pones entre la etiqueta de apertura y la de cierre** cuando usas un componente. El componente lo recibe como una prop más y decide dónde mostrarlo.

```tsx
<BasicCard name="Ana" email="ana@mail.com">
  <button>Eliminar</button>        {/* ← esto es children */}
</BasicCard>
```

Por dentro, el elemento queda así: `children` viaja en las props igual que `name`.

```js
{ type: BasicCard, props: { name: "Ana", email: "ana@mail.com", children: <button> } }
```

Escribirlo como prop explícita es exactamente lo mismo (pero nadie lo escribe así):

```tsx
<BasicCard name="Ana" email="ana@mail.com" children={<button>Eliminar</button>} />
```

**⚠️ Con `/>` no hay children.** `/>` significa "se abre y se cierra aquí mismo, sin interior". Lo que escribas después queda **al lado** (un hermano), no adentro:

```tsx
<BasicCard name="Ana" email="ana@mail.com" />
<h1>texto</h1>                     {/* ← NO es children: queda afuera */}
```

Para que sea children hay que abrir con `>` y cerrar con `</BasicCard>`, igual que `<div>...</div>`.

**En el componente, `{children}` va donde quieras que aparezca**

```tsx
type BasicCardProps = {
  name: string
  email: string
  children?: React.ReactNode
}

function BasicCard({ name, email, children }: BasicCardProps) {
  return (
    <div className="...">
      <h2>{name}</h2>
      <p>{email}</p>
      {children}          {/* puede ir arriba, al medio, dentro de otro div... */}
    </div>
  )
}
```

- `children` **ya tiene su valor desde la primera línea** de la función: llega junto con las otras props. No es "lo que sobra al final". Donde pongas `{children}` es solo **dónde se ve**, igual que `{name}` en el `h2`.
- Se puede poner dos veces (se muestra dos veces) o no ponerlo (llega pero no se muestra).

**El tipo: `children?: React.ReactNode`**

- En TypeScript hay que declararlo en el type como cualquier prop; si no, la desestructuración da error *"la propiedad 'children' no existe"*. En un `.jsx` no hace falta porque no se revisan tipos.
- **`ReactNode`** = todo lo que React sabe mostrar: texto, números, elementos, listas (lo que devuelve un `map`), `null`. Si fuera `string`, no podrías pasar un `<button>`.
- **`?`** = opcional: así se puede usar el componente con o sin contenido (`<BasicCard ... />` y `<BasicCard ...>...</BasicCard>`).
- Alternativa al `React.`: `import type { ReactNode } from 'react'` y escribir `children?: ReactNode`.

**Para qué sirve**: componentes "marco" que definen el diseño sin saber el contenido. Una misma `Caja` con fondo, sombra y título sirve para una lista, un formulario o lo que sea. Dentro de children puede haber otros componentes (composición); no es un bucle infinito porque el anidamiento lo escribes tú y tiene un final.

---

### 9. Fragment (`<> </>`): agrupar sin agregar un `div`

**El problema**: un componente (o un `return`) solo puede devolver **un** elemento raíz. Esto da error:

```tsx
return (
  <Header />
  <Main />      // ❌ dos elementos sueltos
)
```

La razón: el JSX se convierte en una llamada de función que devuelve un objeto, y una función solo devuelve un valor.

**Solución con `div`**: funciona, pero agrega un `<div>` extra al DOM que no sirve para nada y puede romper el layout (flex, grid).

```tsx
return (
  <div>          {/* div extra en el HTML final */}
    <Header />
    <Main />
  </div>
)
```

**Solución con Fragment**: agrupa los elementos para React, pero **no genera ninguna etiqueta** en el DOM.

```tsx
return (
  <>
    <Header />
    <Main />
  </>
)
// HTML final: solo lo de Header y Main, sin envoltorio
```

- `<> </>` es la forma corta de `<Fragment> </Fragment>`.
- **Dentro de un `map` que necesita `key`**, la forma corta no acepta atributos. Hay que usar la larga:

```tsx
import { Fragment } from 'react'

{users.map((user) => (
  <Fragment key={user.id}>
    <h2>{user.name}</h2>
    <p>{user.email}</p>
  </Fragment>
))}
```

---

### 10. Operador ternario (`? :`): un if/else en una línea

```
condición ? valorSiEsTrue : valorSiEsFalse
```

- Lo que va antes de `?` es la **condición** (lo que iría dentro del `if`).
- Lo que va entre `?` y `:` es el resultado **si es verdadera** (el `if`).
- Lo que va después de `:` es el resultado **si es falsa** (el `else`).

```ts
const edad = 20
const mensaje = edad >= 18 ? 'Mayor de edad' : 'Menor de edad'

// Equivale a:
let mensaje2
if (edad >= 18) {
  mensaje2 = 'Mayor de edad'
} else {
  mensaje2 = 'Menor de edad'
}
```

**Por qué en JSX se usa el ternario y no el `if`**: dentro de las llaves `{ }` del JSX solo pueden ir **expresiones**, es decir, cosas que *producen un valor* (`name`, `2 + 2`, `users.map(...)`). El `if` no produce un valor: es una **instrucción** que decide qué código ejecutar. El ternario sí produce un valor, así que puede ir dentro de `{ }`.

```tsx
<button>
  {encendido ? 'Apagar' : 'Encender'}
</button>

{users.length > 0
  ? users.map((user) => <BasicCard key={user.id} name={user.name} email={user.email} />)
  : <p>No hay usuarios todavía</p>}

<div className={activo ? 'bg-green-500' : 'bg-gray-300'}>...</div>
```

**Variante con `&&`: "mostrar solo si"** (cuando no hay `else`):

```tsx
{cargando && <p>Cargando...</p>}
// si cargando es true → muestra el <p>
// si cargando es false → no muestra nada
```

> ⚠️ Cuidado con números: `{users.length && <Lista />}` muestra un **0** en pantalla cuando la lista está vacía, porque `0 && ...` devuelve `0` y React sí dibuja los números. Usar una comparación: `{users.length > 0 && <Lista />}`.

**Cuándo no usarlo**: si hay más de dos casos, anidar ternarios (`a ? x : b ? y : z`) se vuelve ilegible. En ese caso conviene resolverlo con `if` **antes** del `return` y guardar el resultado en una variable.

---

### 11. Hooks personalizados (`useUsers`)

Un **hook personalizado** es una **función normal** cuyo nombre empieza con `use` y que adentro usa otros hooks (`useState`, `useEffect`). Sirve para **sacar lógica de un componente** y dejarla en otro archivo.

```ts
// hooks/useUsers.ts
export function useUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => { /* GET /users → setUsers(data) */ }, [])

  const handleCreateUser = async () => { /* ... */ }
  const handleDeleteUser = async () => { /* ... */ }

  return { users, name, setName, email, setEmail, handleCreateUser, handleDeleteUser }
}
```

```tsx
// pages/Home.tsx
function Home() {
  const { users, name, setName, email, setEmail, handleCreateUser, handleDeleteUser } = useUsers()
  return ( /* ...JSX que usa esas variables... */ )
}
```

**Cómo leer el `const` de Home** (la parte que confunde):

Parecen muchas variables declaradas a la vez, pero es **una sola llamada a una función**:

1. `useUsers()` se ejecuta y **retorna un objeto** con todo lo que puso en su `return`.
2. Las llaves `{ ... }` a la izquierda **desestructuran** ese objeto (igual que en la sección 5): sacan cada propiedad y la guardan en una variable con el mismo nombre.

Es lo mismo que escribir:

```tsx
const resultado = useUsers()          // un objeto con todo
const users = resultado.users
const name = resultado.name
const setName = resultado.setName
// ...
```

Y no hace falta sacarlo todo: solo se desestructura lo que Home usa (por eso `handleUpdateUser` puede quedar fuera).

**`useState` se sigue usando, solo cambió de lugar**

Home no reemplazó `useState` por otra cosa: llama a una función que **por dentro** llama a `useState`. Cada vez que React renderiza Home:

1. React ejecuta `Home()`.
2. Home ejecuta `useUsers()`.
3. Dentro del hook se ejecutan los `useState` (y el resto del código).
4. El hook retorna el objeto → Home lo desestructura y lo usa en el JSX.

Para React es **exactamente igual** que si los `useState` estuvieran escritos dentro de Home: es como si el código del hook se "pegara" ahí al ejecutarse.

**El hook no guarda nada: el estado sigue siendo de Home**

React asocia el estado al **componente que ejecutó** el `useState`, y ese es Home. Consecuencia: si otro componente también llama a `useUsers()`, recibe **su propia copia** de `users`, `name` y `email`. El hook comparte **lógica** (código), no **datos**.

**Ejemplo: escribir en el input**

1. `onChange` llama a `setName("J")`.
2. React guarda `"J"` en el estado de Home y vuelve a ejecutar `Home()`.
3. Home vuelve a llamar a `useUsers()`.
4. Ahora `useState('')` devuelve `"J"` (el valor inicial solo se usa la primera vez).
5. El hook retorna `name: "J"` y el input la muestra.

**`return` del hook vs `export` del archivo**

| | Qué hace |
|---|---|
| `export function useUsers` | permite que **otro archivo** importe la función |
| `return { ... }` | entrega los valores a **quien la llama** (Home), cada vez que se ejecuta |

**Reglas de los hooks**

- El nombre empieza con `use` (React y el linter lo reconocen así).
- Solo se llaman **dentro de componentes o de otros hooks**, nunca en funciones normales ni en archivos sueltos.
- Siempre en el **nivel superior** del componente: no dentro de `if`, `for` ni funciones internas. React identifica cada `useState` por el **orden** en que se llama, así que ese orden tiene que ser el mismo en cada render.

> ⭐ Hook vs service: el **hook** maneja estado y decide qué hacer (validar, cuándo pedir, qué hacer con la respuesta). Un **service** solo hace el `fetch` (la comunicación HTTP). Por ahora todo está en el hook; separar el service es un paso más de orden.

### 12. React Router: `Link` (viajar entre rutas)

`Link` sirve para **ir a otra ruta** de la app. Viene de React Router (`import { Link } from "react-router"`).

```tsx
<Link to="/" className="bg-vurp rounded-3xl px-4 py-2">← Volver</Link>
```

**Es una etiqueta `<a>` de HTML.** En el navegador se dibuja como `<a href="/">`. Si parece botón, es **solo por las clases** de Tailwind: la etiqueta dice qué es; las clases dicen cómo se ve.

**No necesita `onClick`**, porque un `<a>` ya sabe navegar solo. Se le dice a dónde ir con `to` (React Router pone el `href` real).

**¿Por qué no un `<a href>` normal?** Porque `<a href>` **recarga toda la página** (React parte de cero y se pierde el estado). `Link` intercepta el clic y cambia la URL **sin recargar**.

| Si el clic... | Usar |
|---|---|
| lleva a otra página | `Link` (o `navigate` desde código) |
| hace una acción en la misma página (eliminar, agregar) | `button` + `onClick` |

> ⭐ `navigate` (de `useNavigate()`) hace lo mismo que `Link`, pero desde código: `onClick={() => navigate("/users/11")}`. Se usa cuando la navegación ocurre dentro de una función.

### 13. React Router: `useParams` (leer datos de la URL)

`useParams` **lee las partes variables de la URL**. Esas partes se definen en la ruta, en `App.tsx`, con `:`.

```tsx
// App.tsx — el molde de la ruta
<Route path="/users/:id" element={<UserInformation />} />

// UserInformation.tsx — leer el valor
const { id } = useParams();
```

Con la URL `/users/11`, React Router compara con el molde y arma el objeto `{ id: "11" }`. `useParams()` devuelve ese objeto, y `{ id }` lo desestructura.

- **El nombre tiene que coincidir:** `:id` en la ruta → `{ id }` en el componente. Si la ruta dijera `:userId`, sería `{ userId }`.
- **Siempre llega como texto** (`"11"`, no `11`), porque una URL es texto.
- **Por qué sirve:** como el dato vive en la URL, al recargar (F5) no se pierde. La página lee el id y busca el usuario sola, sin depender del Home.

> ⭐ Es la misma idea que en NestJS: `@Get(':id')` es el molde y `@Param('id')` es el `useParams` del backend (sección 14).

---

## NestJS

### 14. `@Param` vs `@Body` vs `@Query` (y `ParseIntPipe`)

Una petición HTTP puede traer datos en **tres lugares**, y cada decorador lee uno:

```
PATCH  http://localhost:3000/users/5?notify=true      body: { "email": "nuevo@mail.com" }
                                  └┬┘ └─────┬────┘          └─────────────┬──────────────┘
                              @Param('id')  @Query('notify')         @Body()
```

| Decorador | Lee de | Se usa para | Ejemplo |
|---|---|---|---|
| `@Param('id')` | La ruta (`/users/:id`) | **Identificar** un recurso: cuál usuario | `/users/5` |
| `@Query('search')` | Después del `?` | **Filtrar, buscar, ordenar, paginar** | `/users?search=ana` |
| `@Body()` | El cuerpo de la petición | **Los datos** que se crean o cambian | `{ "name": "Ana", "email": "..." }` |

**Convención REST** (qué usa cada endpoint del CRUD):

```ts
@Get()                      // GET    /users             → nada (o @Query para filtrar)
@Get(':id')                 // GET    /users/5           → @Param
@Post()                     // POST   /users             → @Body (no hay id: lo crea la base)
@Patch(':id')               // PATCH  /users/5           → @Param + @Body
@Delete(':id')              // DELETE /users/5           → solo @Param, sin body
```

```ts
@Patch(':id')
updateUser(
  @Param('id', ParseIntPipe) id: number,   // cuál usuario (de la URL)
  @Body() userData: UpdateUserDto,          // qué cambiar (del body)
) {
  return this.usersService.updateUser(id, userData)
}
```

- El nombre en `@Param('id')` tiene que coincidir con el de la ruta `':id'`.
- `@Body()` sin nombre entrega el objeto completo; `@Body('name')` entregaría solo esa propiedad.

**`ParseIntPipe`: por qué hace falta**

Todo lo que viene en la URL es **texto**. En `/users/5`, el id llega como `"5"` (string), aunque escribas `id: number`: ese tipo es de TypeScript y se borra al ejecutar (sección 1), así que no convierte nada.

- **Sin `ParseIntPipe`**: Prisma recibe `"5"` donde espera un número → error **500**.
- **Con `ParseIntPipe`**: Nest convierte `"5"` → `5` antes de llamar a tu función. Si llega `/users/abc`, responde **400** (*"Validation failed (numeric string is expected)"*) sin llegar a tu código.

**⚠️ Errores típicos**
- `@Body('id')` para el id → el id va en la URL, no en el body.
- Mandar body en un DELETE → no hace falta: la URL (`/users/5`) ya dice cuál borrar.
- Olvidar el id en la URL del PATCH/DELETE (`/users` en vez de `/users/5`) → Nest no encuentra la ruta (404).
