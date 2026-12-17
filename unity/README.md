# App Quest 3 (Unity)

Solo se versionan `Assets/`, `Packages/` y `ProjectSettings/ProjectVersion.txt`. Al abrir el
proyecto por primera vez, Unity genera el resto de `ProjectSettings/` y `Library/`.

## Requisitos
- Unity 6 LTS (6000.0.x) con **Android Build Support** (OpenJDK, SDK, NDK).
- Meta Quest 3 / 3S en modo desarrollador + Meta Quest Link o cable USB-C.

## Primera configuracion
1. Abrir `unity/` en Unity Hub. Si pide actualizar la version de `com.meta.xr.sdk.all`, aceptar
   la ultima estable desde Package Manager (la del manifest es un punto de partida).
2. `Meta > Tools > Project Setup Tool` -> aplicar todas las correcciones (plataforma Android,
   OpenXR, Meta Quest feature group).
3. Habilitar en OVRManager: **Passthrough**, **Hand Tracking**, **Scene Support**.
4. Crear escena `Training` con: `OVRCameraRig` (building block "Camera Rig"), building blocks
   "Passthrough", "Hand Tracking", "MR Utility Kit" y un GameObject con `TrainingSession` + `ApiClient`.
5. Crear prefabs de EPP con `PpeItem` + `Grabbable` + `HandGrabInteractable`, y zonas
   `BodySlotZone` como hijos de `CenterEyeAnchor` (cabeza/ojos/oidos) y del torso.

## Scripts
| Carpeta | Contenido |
|---------|-----------|
| `Core/` | `TrainingSession` (estado y eventos), `ScenarioDefinition`, `ScenarioLoader` |
| `Ppe/` | M1 colocacion de EPP: `PpeItem`, `BodySlotZone`, `PpeDonningModule`, `PpeFeedback` |
| `Hazards/` | M2 deteccion de riesgos: `HazardSpot`, `HazardHuntModule`, `TableSurfaceFinder` (MRUK) |
| `Net/` | `ApiClient` con cola offline e idempotencia |

Las APIs de MR Utility Kit cambian entre versiones del SDK; si algo no compila, revisar
`TableSurfaceFinder` y `HazardHuntModule` contra la documentacion de la version instalada.
