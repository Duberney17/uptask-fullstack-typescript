# UpTask — Mapa de sub-habilidades

> **Habilidad:** construir UpTask.
> Siguiendo la práctica deliberada (Anders Ericsson, *Peak*), la habilidad se divide en **sub-habilidades**: partes pequeñas que se practican una por una y luego se conectan. Van **en el orden en que las enseña el curso** de Juan Pablo De la Torre.
>
> ⚠️ **Sub-habilidad ≠ componente de React.** Una sub-habilidad es algo que *sabes hacer* (por ejemplo, "validar datos en el servidor"). Los componentes de React (`TaskCard.tsx`, `ProjectForm.tsx`…) solo aparecen en "Dónde se practica", como el lugar del código donde se ejercita esa sub-habilidad.

## 1. Qué es el proyecto

**UpTask** es un administrador de proyectos y tareas: cada proyecto tiene un cliente, una descripción y tareas que avanzan por 5 estados (Pendiente → En Espera → En Progreso → En Revisión → Completado), en un tablero por columnas.

| Parte | Stack |
|---|---|
| Backend (`Uptask_Server`) | Node + **Express 5** + TypeScript, **Mongoose 9** (MongoDB Atlas), **express-validator**, **cors**, dotenv, nodemon + ts-node. Puerto 7000. |
| Frontend (`Uptask_Frontend`) | **React 19** + **Vite 8** + TypeScript, **Tailwind 4**, **React Router 7**, **TanStack React Query 5**, **Zod 4**, **React Hook Form**, **axios**, **Headless UI 2**, Heroicons, React Toastify. Puerto 5173. |
| Pruebas de API | Colección de **Bruno** en `Uptask_Server/Uptask/`. |

**Estado general:** el CRUD completo de proyectos y tareas está **hecho** en el backend y en el frontend. Falta todo lo de **usuarios**: autenticación, permisos, equipo, notas, perfil, arrastrar y soltar, y despliegue.

> **Sobre el orden:** no hay historial de git, así que el orden sale de la estructura del código y de cómo avanza el curso de UpTask (Juan Pablo De la Torre). **Las sub-habilidades que faltan (16 a 24) son una estimación.** Conviene confirmarlos con el temario del curso.

---

## 2. Sub-habilidades en orden (como las enseña el curso)

### Bloque A — Backend: API de proyectos y tareas

#### 1. Levantar un servidor Express y conectarlo a MongoDB — HECHO
- **Para qué:** arrancar Express, leer `.env` y conectarse a MongoDB.
- **Conceptos clave:** separar `index.ts` (escucha el puerto) de `server.ts` (configura la app) · middleware `express.json()` · variables de entorno · conexión asíncrona con `exit(1)` si falla.
- **Herramientas:** Express (servidor HTTP minimalista y estándar) · Mongoose (esquemas y validación sobre MongoDB) · dotenv (secretos fuera del código) · nodemon + ts-node (recargar TypeScript al guardar).
- **Dónde se practica:** `Uptask_Server/src/index.ts`, `src/server.ts`, `src/config/db.ts`, `.env`.
- **Conexiones:** todo lo demás del backend se monta sobre `app`. Los datos entran por `express.json()` y llegan a la base de datos a través de Mongoose.

#### 2. Construir un CRUD en el backend (modelo → ruta → controlador) — HECHO
- **Para qué:** crear, listar, ver, editar y eliminar proyectos.
- **Conceptos clave:** arquitectura **modelo → ruta → controlador** · métodos HTTP y códigos de estado (200, 201, 404, 500) · `populate()` para traer documentos relacionados · **una sola respuesta por petición** (el error que tuvimos con `res.send` + `res.json`).
- **Herramientas:** Mongoose (`Schema`, `model`, `findById`, `save`, `deleteOne`) · Router de Express.
- **Dónde se practica:** `src/models/Project.ts`, `src/routes/projectRouter.ts`, `src/controllers/projectController.ts`.
- **Conexiones:** el router recibe la petición, pasa por las validaciones (sub-habilidad 3) y el controlador usa el modelo. Responde JSON `{ message, project }` al frontend (sub-habilidad 10).

#### 3. Validar los datos de entrada en el servidor — HECHO
- **Para qué:** rechazar con un 400 los datos incompletos o los ids mal formados, antes de tocar la base de datos.
- **Conceptos clave:** validar **en el servidor** siempre (el frontend se puede saltar) · middleware en cadena: `[validaciones] → handleInputErrors → controlador` · formato de error `{ errors: [{ msg }] }`.
- **Herramientas:** express-validator (`body()`, `param()`, `validationResult`): reglas declarativas, sin escribir `if` a mano.
- **Dónde se practica:** `src/routes/projectRouter.ts` (reglas), `src/middleware/validation.ts`.
- **Conexiones:** se ejecuta entre el router y el controlador. Sus mensajes de error llegan al frontend, donde `ProjectAPI` y `TaskAPI` los leen con `errors[0].msg`.

#### 4. Modelar relaciones y rutas anidadas (proyecto → tareas) — HECHO
- **Para qué:** crear, listar, ver, editar y eliminar tareas **dentro** de un proyecto.
- **Conceptos clave:** relación 1 a N (`project.tasks[]` ↔ `task.project`) · rutas anidadas `/projects/:projectID/tasks/:taskID` · `Promise.all` para guardar dos documentos a la vez · mantener las dos referencias sincronizadas al crear y al borrar.
- **Herramientas:** Mongoose (`Types.ObjectId`, `ref`) · Express Router.
- **Dónde se practica:** `src/models/Task.ts`, `src/controllers/taskController.ts`, `src/routes/projectRouter.ts` (sección Tasks).
- **Conexiones:** depende del sub-habilidad 5 (los middleware dejan `req.project` y `req.task` listos). Responde `{ message, task }`.

#### 5. Reutilizar lógica con middleware (existencia y pertenencia) — HECHO
- **Para qué:** comprobar que el proyecto y la tarea existen y que la tarea pertenece a ese proyecto, sin repetir el código en cada controlador.
- **Conceptos clave:** `router.param()` (se ejecuta automáticamente cuando la ruta tiene ese parámetro) · ampliar `Request` con `declare global` (`req.project`, `req.task`) · `next()` frente a cortar con `return res.status(...)`.
- **Herramientas:** Express (middleware), `isValidObjectId` de Mongoose.
- **Dónde se practica:** `src/middleware/project.ts`, `src/middleware/task.ts`.
- **Conexiones:** se ejecuta antes de los controladores de tareas. **Es el mismo patrón que tendrá el middleware `authenticate` (sub-habilidad 19).**

#### 6. Restringir valores con enums (estado de la tarea) — HECHO
- **Para qué:** mover una tarea entre los 5 estados.
- **Conceptos clave:** `enum` en el esquema (la base de datos solo acepta esos valores) · `as const` + `typeof` para derivar el tipo de los estados · validar con `isIn(Object.values(...))`.
- **Herramientas:** Mongoose enum, express-validator.
- **Dónde se practica:** `src/models/Task.ts` (`taskStatus`), `taskController.updateStatus`, ruta `POST /:projectID/tasks/:taskID/status`.
- **Conexiones:** la usa el `<select>` de `TaskDetailsModal` (sub-habilidad 15). Es la misma acción que hará más adelante el arrastrar y soltar (sub-habilidad 23).

#### 7. Conectar frontend y backend de orígenes distintos (CORS) — HECHO
- **Para qué:** permitir que el frontend (puerto 5173) llame al backend (puerto 7000).
- **Conceptos clave:** política de mismo origen del navegador · petición *preflight* `OPTIONS` · lista blanca de orígenes desde `.env`.
- **Herramientas:** paquete `cors` (maneja los encabezados y el preflight por ti).
- **Dónde se practica:** `src/config/cors.ts`, `src/server.ts`, `.env` (`FRONTEND_URL`).
- **Conexiones:** es lo primero que atraviesa cada petición del frontend.
- ⚠️ **Rechaza las peticiones sin `Origin`.** Por eso Bruno o Postman pueden fallar mientras desarrollas.

---

### Bloque B — Frontend: consumir la API

#### 8. Estructurar una SPA: rutas, parámetros de URL y layouts — HECHO
- **Para qué:** el esqueleto de la app: qué vista se muestra en cada URL, con un header y un menú comunes.
- **Conceptos clave:** `BrowserRouter` / `Routes` / `Route` · **ruta de layout + `<Outlet />`** · **parámetros de ruta** (`:projectId` con `useParams`) frente a **parámetros de búsqueda** (`?newTask=true` con `useSearchParams`) · alias `@/`.
- **Herramientas:** React Router 7 (estándar en React) · Tailwind 4 (estilos rápidos sin archivos CSS) · Headless UI (menús y modales accesibles sin estilos impuestos).
- **Dónde se practica:** `src/main.tsx`, `src/router.tsx`, `src/layouts/AppLayout.tsx`, `src/components/NavMenu.tsx`, `vite.config.ts`, `tsconfig.app.json`. (`src/App.tsx` ya no se usa.)
- **Conexiones:** el router decide qué vista se monta, y cada vista lee sus ids de la URL para pedir datos (sub-habilidades 11 a 15).

#### 9. Tipar y validar datos con Zod — HECHO
- **Para qué:** una sola definición de cada forma de datos, que sirve para TypeScript (al escribir el código) y para validar lo que manda el backend (mientras la app corre).
- **Conceptos clave:** esquema → `z.infer` (el tipo sale del esquema) · `safeParse` sobre las respuestas de la API · `Pick`, `.extend()`, `z.enum`, `z.array` · tipos indexados como `Project['_id']` o `Task['status']`.
- **Herramientas:** Zod: TypeScript desaparece al ejecutar y Zod no.
- **Dónde se practica:** `src/types/index.ts`, `src/utils/index.ts` (`statusTranslations`, `formatDate`).
- **Conexiones:** lo usan las funciones de la API (sub-habilidad 10) para validar y los formularios para tipar `FormData`. **Si el backend cambia su respuesta, el error aparece aquí.**

#### 10. Consumir una API con axios (capa de API) — HECHO
- **Para qué:** concentrar todas las peticiones HTTP en funciones, para que las vistas no sepan de URLs ni de axios.
- **Conceptos clave:** instancia de axios con `baseURL` desde `.env` (`VITE_API_URL`) · patrón *try → petición → Zod → return / catch → `isAxiosError` → mensaje claro* · **una función por endpoint** · parámetros agrupados en un objeto (`{ projectId, taskId, formData }`).
- **Herramientas:** axios (instancias, *interceptors*, convierte a JSON solo; el interceptor volverá en el sub-habilidad 20) · variables `VITE_` de Vite.
- **Dónde se practica:** `src/lib/axios.ts`, `src/api/ProjectAPI.ts`, `src/api/TaskAPI.ts`, `.env`, `src/vite-env.d.ts`.
- **Conexiones:** React Query (sub-habilidad 11) llama a estas funciones como `queryFn` o `mutationFn`. Ellas hablan con el backend (bloque A).

#### 11. Manejar datos del servidor con React Query (caché e invalidación) — HECHO
- **Para qué:** pedir, guardar en caché y refrescar los datos del backend sin `useState` ni `useEffect`.
- **Conceptos clave:** `useQuery` (leer) frente a `useMutation` (cambiar) · **`queryKey` como cajón de la caché** (`['projects']`, `['project', id]`, `['task', id]`) · **`invalidateQueries` después de cada mutación** · `enabled` y `retry` · `isLoading`, `isError` e `isPending`.
- **Herramientas:** TanStack React Query + Devtools (caché, reintentos, recarga en segundo plano).
- **Dónde se practica:** `src/main.tsx` (`QueryClientProvider`), y cada vista o modal que pide o cambia datos.
- **Conexiones:** es el puente entre la API (sub-habilidad 10) y la interfaz (12 a 15). Las mutaciones invalidan keys y eso redibuja los componentes de React que las usan.

#### 12. Construir formularios con validación — HECHO
- **Para qué:** capturar y validar en el navegador los datos de proyectos y tareas.
- **Conceptos clave:** `register` + reglas · `handleSubmit` (solo envía si todo es válido) · `errors` · `defaultValues` frente a **`values`** (llenar el formulario cuando llegan los datos al editar) · formulario reutilizable para crear y editar.
- **Herramientas:** React Hook Form (sin un `useState` por campo, pocos re-renders).
- **Dónde se practica:** `src/components/projects/ProjectForm.tsx`, `src/components/tasks/TaskForm.tsx`, `src/components/ErrorMessage.tsx`.
- **Conexiones:** al enviar, se llama a `mutation.mutate(formData)` (sub-habilidad 11).

#### 13. Dar feedback al usuario (notificaciones) — HECHO
- **Para qué:** avisar al usuario del éxito o del error de cada acción.
- **Conceptos clave:** el **mensaje de éxito viene del backend** (`{ message }`) · el contenedor va en el **layout** para sobrevivir a `navigate()` · `toastId` para no duplicar.
- **Herramientas:** React Toastify.
- **Dónde se practica:** `src/layouts/AppLayout.tsx` (`ToastContainer`), y los `onSuccess` / `onError` de cada mutación.
- **Conexiones:** recibe el `message` del controlador del backend y el `error.message` armado en la capa de API.

#### 14. Integrar todo: CRUD de proyectos en la interfaz — HECHO
- **Para qué:** dashboard, crear, editar, ver y eliminar proyectos.
- **Conceptos clave:** listar con `map` + `key` · estado vacío · editar = **GET por id + PUT** · redirigir con `useNavigate` después de mutar · el id viaja de la vista a la tarjeta como *prop*.
- **Herramientas:** las de las sub-habilidades 8 a 13 · Headless UI `Menu` (menú ⋮).
- **Dónde se practica:** `src/views/DashboardView.tsx`, `src/views/projects/CreateProjectView.tsx`, `EditProjectView.tsx`, `ProjectDetailsView.tsx`, `src/components/projects/ProjectCard.tsx`.
- **Conexiones:** usa `ProjectAPI` · keys `['projects']`, `['editProject', id]` y `['project', id]`.

#### 15. Integrar todo: CRUD de tareas con modales controlados por la URL — HECHO
- **Para qué:** tablero de tareas por estado, con modales para crear, ver, editar y cambiar el estado, y la opción de eliminar.
- **Conceptos clave:** **modales controlados por la URL** (`?newTask=true`, `?editTask=<id>`, `?viewTask=<id>`) · agrupar con `filter` por estado · tareas incluidas en el proyecto (`populate` + `projectDetailsSchema`) · id incorrecto → toast + `<Navigate replace>`.
- **Herramientas:** Headless UI `Dialog` y `Menu` · React Query · Zod.
- **Dónde se practica:** `src/components/tasks/*` (`TaskList`, `TaskCard`, `AddTaskModal`, `EditTaskModal`, `TaskDetailsModal`, `TaskForm`), `src/api/TaskAPI.ts`.
- **Conexiones:** leen `projectId` de la ruta y `taskId` de la URL. Las mutaciones invalidan `['project', id]` (el tablero) y `['task', id]` (el modal).

#### Transversal — Manejar errores de punta a punta — PARCIAL
- **Para qué:** que cada fallo se vea con un mensaje entendible y la app no se rompa.
- **Hecho:** errores 400/404/500 del backend convertidos en mensajes; estados de carga y de error en las vistas; toasts.
- **Falta:** página 404 para rutas que no existen · *error boundary* · los mensajes de validación del backend siguen en inglés · confirmación antes de eliminar.
- **Dónde se practica:** las capas de API (`catch`), las vistas (`isError`), los controladores del backend (`try/catch`).

---

### Bloque C — Lo que falta (orden estimado del curso)

#### 16. Registrar usuarios de forma segura y confirmar cuentas — HECHO
- **Para qué:** crear usuarios con la contraseña segura y la cuenta confirmada por email.
- **Conceptos clave:** **hash con bcrypt** (no se puede revertir) · modelo `User` (`confirmed`) · modelo `Token` de un solo uso que expira · enviar emails.
- **Herramientas:** bcrypt · Nodemailer + Mailtrap (bandeja de correo falsa para pruebas).
- **Dónde se practica:** `src/models/User.ts`, `src/models/Token.ts` (TTL de 10 min), `src/utils/auth.ts` (`hashPassword`), `src/utils/token.ts` (`crypto.randomInt`), `src/config/nodemailer.ts`, `src/emails/AuthEmail.ts`, `src/controllers/AuthController.ts`, `src/routes/authRouter.ts` (`POST /api/auth/create-account`, `POST /api/auth/confirm-account`).
- **Nota:** en esta red los puertos SMTP 2525 y 25 están bloqueados; se usa **587**. Nodemon no recarga el `.env`: reiniciar el backend al cambiarlo.
- **Conexiones:** nuevo router `/api/auth` en `server.ts`. Lo consumirá `AuthAPI` (sub-habilidad 18).

#### 17. Iniciar sesión y recuperar el acceso (JWT) — HECHO
- **Para qué:** iniciar sesión y recuperar el acceso.
- **Conceptos clave:** `bcrypt.compare` · **JWT** (firmado, se puede leer pero no falsificar; nunca lleva secretos) · reutilizar el modelo `Token` para el *reset*.
- **Herramientas:** jsonwebtoken.
- **Dónde se practica:** `src/utils/jwt.ts` (`generateJWT`, expira en 7 días), `src/utils/auth.ts` (`checkPassword`), `src/controllers/AuthController.ts` (`login`, `requestConfirmationCode`, `forgotPassword`, `validateToken`, `updatePasswordWithToken`), `src/routes/authRouter.ts` (`/login`, `/request-code`, `/forgot-password`, `/validate-token`, `/update-password/:token`), `src/emails/AuthEmail.ts`, `.env` (`JWT_SECRET`).
- **Conexiones:** el login devuelve el JWT, que guardará el frontend (sub-habilidad 20).

#### 18. Construir el flujo de autenticación en la interfaz — HECHO
- **Para qué:** pantallas de registro, login, confirmar cuenta (PIN), pedir un código nuevo, olvidé mi contraseña y nueva contraseña.
- **Conceptos clave:** un segundo layout (`AuthLayout`) en el router · input de PIN que se envía solo al completarse · `watch` para comparar las dos contraseñas · pantalla en dos pasos con `useState` (validar el código → nuevo password).
- **Herramientas:** React Hook Form, React Query, React Toastify. El PIN es un componente propio, sin librería.
- **Dónde se practica:** `layouts/AuthLayout.tsx`, `views/auth/*` (Login, Register, ConfirmAccount, RequestNewCode, ForgotPassword, NewPassword), `components/auth/*` (PinInput, AuthCard, FormField, SubmitButton), `api/AuthAPI.ts`, esquemas de auth en `types/index.ts`.
- **Conexiones:** llama a `/api/auth/*` (sub-habilidades 16 y 17). El login recibe el JWT pero todavía no lo guarda: eso es la sub-habilidad 20.

#### 19. Proteger la API (middleware de autenticación) — HECHO
- **Para qué:** que solo los usuarios con sesión iniciada usen la API de proyectos y tareas.
- **Conceptos clave:** leer `Authorization: Bearer <token>` · `jwt.verify` · dejar `req.user` (el mismo patrón que `req.project`) · 401 frente a 403.
- **Herramientas:** jsonwebtoken, middleware de Express.
- **Dónde se practica:** `middleware/auth.ts` (`authenticate`), `projectRouter.ts` (`router.use(authenticate)`), `authRouter.ts` (`GET /api/auth/user`, devuelve quién es el dueño del token).
- **Conexiones:** se ejecuta antes del sub-habilidad 5 en cada ruta protegida.

#### 20. Manejar la sesión en el frontend (token, interceptor, rutas protegidas) — HECHO
- **Para qué:** guardar el JWT, enviarlo en cada petición, saber quién está conectado, bloquear el acceso a `AppLayout` sin sesión y cerrar sesión.
- **Conceptos clave:** **interceptor de axios** (agrega el token a todas las peticiones) · `useQuery(['user'])` como fuente de "¿quién soy?" · `<Navigate>` si no hay sesión · cerrar sesión = borrar el token y la caché.
- **Herramientas:** axios interceptors, React Query, React Router, `localStorage`.
- **Dónde se practica:** `lib/axios.ts` (interceptor), `api/AuthAPI.ts` (`login` guarda el token, `getUser`), `hooks/useAuth.ts`, `layouts/AppLayout.tsx` (`<Navigate>` al login), `components/NavMenu.tsx` (nombre del usuario y cerrar sesión), `views/auth/LoginView.tsx` (redirige al dashboard), `main.tsx` (un solo `ToastContainer`).
- **Conexiones:** cierra el ciclo con el sub-habilidad 19: el token viaja del frontend al middleware del backend.

#### 21. Autorizar acciones según el rol (manager) — HECHO
- **Para qué:** que cada usuario vea **solo sus proyectos** y que solo el manager pueda editarlos o eliminarlos.
- **Conceptos clave:** **autenticación (quién eres) frente a autorización (qué puedes hacer)** · campo `manager` en `Project` · filtrar las consultas por `req.user` · comprobar permisos en el backend **y** ocultar botones en el frontend.
- **Dónde se practica:** `models/Project.ts` (`manager`), `projectController` (asignar, filtrar y 403), `utils/project.ts` (`isManager`), `middleware/project.ts` (`hasProjectAccess`, `isProjectManager`), `projectRouter.ts`; en el frontend `utils/index.ts`, `ProjectCard`, `ProjectDetailsView`, `TaskList` y `TaskCard` (prop `canEdit`).
- **Regla clave:** el backend protege (403); el frontend solo oculta botones.
- **Conexiones:** usa `req.user` (sub-habilidad 19) y el usuario de `useAuth` (sub-habilidad 20).

#### 22. Colaboración en equipo y permisos — HECHO
- **Para qué:** agregar o quitar colaboradores por email; los colaboradores ven el proyecto y cambian estados, pero no lo editan.
- **Conceptos clave:** relación N a N (`project.team[]`) · buscar un usuario por email · permisos distintos para manager y colaborador · quién completó o cambió cada tarea (historial).
- **Dónde se practica:** `routes` y `controllers` de equipo, vistas de equipo, `TaskDetailsModal` (historial).
- **Conexiones:** amplía el sub-habilidad 21. Las tareas registran `req.user` al cambiar de estado.

#### 23. Notas, perfil y arrastrar y soltar — PARCIAL (notas y perfil hechos)
- **Para qué:** notas dentro de cada tarea; editar el perfil y cambiar la contraseña; mover tareas entre columnas arrastrándolas.
- **Conceptos clave:** otro recurso anidado (notas, con el patrón de las tareas) · pedir la contraseña antes de acciones peligrosas · **actualización optimista** en React Query (`setQueryData`) para que el arrastre se vea al instante.
- **Herramientas:** dnd-kit.
- **Dónde se practica:** modelo y rutas de notas, vistas de perfil, `TaskList` con `DndContext`.
- **Conexiones:** el arrastre llama al mismo endpoint de estado (sub-habilidad 6).

#### 24. Desplegar la aplicación — FALTA
- **Para qué:** publicar el backend y el frontend en internet.
- **Conceptos clave:** variables de entorno de producción · *build* de Vite · CORS con el dominio real · URL de la base de datos.
- **Herramientas:** p. ej. Render (backend) y Vercel o Netlify (frontend).
- **Conexiones:** cambia `VITE_API_URL` y `FRONTEND_URL` por las URLs reales.

---

## 3. Conexiones: el viaje de una petición

Ejemplo real: **editar una tarea**. En gris, lo que se agregará con la autenticación.

```mermaid
sequenceDiagram
    autonumber
    participant UI as TaskCard / EditTaskModal<br/>(React)
    participant RQ as React Query<br/>(useMutation + caché)
    participant API as TaskAPI.updateTask<br/>(axios + Zod)
    participant CORS as cors<br/>(server.ts)
    participant R as projectRouter
    participant MW as Middleware<br/>validaciones · projectExists · taskExists · taskBelongsToProject
    participant C as taskController.updateTask
    participant DB as Mongoose → MongoDB Atlas

    UI->>UI: Clic "Editar Tarea" → URL ?editTask=<id>
    UI->>RQ: handleSubmit → mutation.mutate({ projectId, taskId, formData })
    RQ->>API: mutationFn(params)
    Note over API: (futuro) interceptor agrega<br/>Authorization: Bearer JWT
    API->>CORS: PUT /api/projects/:pid/tasks/:tid  { name, description }
    CORS->>R: origen permitido
    Note over R: (futuro) authenticate → req.user
    R->>MW: body() + handleInputErrors, router.param
    MW-->>API: 400 / 404 { errors } o { error } si algo falla
    MW->>C: req.project y req.task listos
    C->>DB: req.task.save()
    DB-->>C: documento actualizado
    C-->>API: 200 { message, task }
    API->>API: updateTaskResponseSchema.safeParse(data)
    API-->>RQ: { message, task }  (o throw Error(msg))
    RQ->>RQ: onSuccess → invalidateQueries(['project', pid]) y (['task', tid])
    RQ->>API: vuelve a pedir getProjectById / getTaskById
    RQ-->>UI: datos nuevos → TaskList se redibuja · toast.success(message) · modal se cierra
```

**En una línea:**
`Vista → React Query → función de API (axios) → CORS → Router → Validación → Middleware → Controlador → Modelo → MongoDB → JSON → Zod → caché de React Query → Vista`
