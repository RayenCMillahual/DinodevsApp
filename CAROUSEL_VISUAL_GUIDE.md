# 🎠 Guía Visual del Carrusel de Dinosaurios

## Vista General - Desktop

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DinosDevs - Información                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  BIENVENIDOS AL MUNDO DE LOS DINOSAURIOS                                    │
│  [Descripción y imagen de introducción]                                     │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  LÍNEA DEL TIEMPO                                                           │
│  • TRIÁSICO    • JURÁSICO    • CRETÁCICO    • EXTINCIÓN                     │
└─────────────────────────────────────────────────────────────────────────────┘

[Información Aleatoria de Dinosaurios]

┌─────────────────────────────────────────────────────────────────────────────┐
│                  CONOCE A LOS GIGANTES DEL PASADO                           │
│                                                                              │
│              ╔════════════════════════════════════════════╗                  │
│              ║        [⏸️]  (botón autoplay)              ║                  │
│              ║  ❮  [  TRICERATOPS - Ficha Completa  ]  ❯║                  │
│              ║  ┌────────────────────────────────────┐  ║                  │
│              ║  │   🦖 TRICERATOPS 🦖                 │  ║                  │
│              ║  │                                    │  ║                  │
│              ║  │   Era: Cretácico                   │  ║                  │
│              ║  │   Tamaño: 9 metros                 │  ║                  │
│              ║  │   [Imagen hermosa del dinosaurio]  │  ║                  │
│              ║  │                                    │  ║                  │
│              ║  └────────────────────────────────────┘  ║                  │
│              │                                              │                 │
│              │        • • • • ● • • • • •                  │  ← Indicadores  │
│              │            ↑                                │                 │
│              │      Punto actual (brilla)                 │                 │
│              ╚════════════════════════════════════════════╝                  │
│              ↑                                          ↑                     │
│              Botones de navegación                  Glasmorphism blur       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Interactividad - Desktop

### Caso 1: Autoplay Activo (por defecto)

```
Tiempo: 0s        Las fotos avanzan cada 4 segundos
├─ 0s  → Triceratops
├─ 4s  → Tiranosaurio Rex
├─ 8s  → Estegosaurio
├─ 12s → Velocirraptor
└─ 16s → Braquiosaurio [Vuelve al inicio]
```

Visual en el botón:
```
[⏸️]  ← Icono de PAUSA (muestra que está reproduciendo)
```

### Caso 2: Pasar Ratón

```
Usuario: Pasa ratón SOBRE el carrusel
         ↓
Sistema: Pausa automáticamente
         ↓
Visual:  El carrusel DEJA DE MOVERSE

Usuario: Quita el ratón
         ↓
Sistema: Continúa automáticamente desde donde estaba
         ↓
Visual:  El carrusel SIGUE MOVIÉNDOSE
```

### Caso 3: Click en Botón Autoplay

```
Click en [⏸️]:
└─ Pausa el carrusel
   El botón cambia a [▶️]
   Pasan 4 segundos... nada cambia (está pausado)

Click en [▶️]:
└─ Reanuda el carrusel
   El botón cambia a [⏸️]
   Continúa desde donde estaba
```

### Caso 4: Click en Indicadores

```
Carrusel está en: Dinosaurio #3 (Estegosaurio)

Usuario: Click en punto #7
         ↓
Sistema: Salta instantáneamente a dinosaurio #7
         Reinicia autoplay (4 segundos para el siguiente)

Visual cambio:
├─ Punto #3 pierde brillo
├─ Punto #7 se ilumina con animación PULSE
└─ Dinosaurio #7 aparece en el centro (con blur animation)
```

### Caso 5: Click en Flechas

```
Estado: Viendo dinosaurio #5

Click en flecha DERECHA (❯):
├─ Avanza a dinosaurio #6
├─ Transición suave (600ms)
└─ Reinicia autoplay

Click en flecha IZQUIERDA (❮):
├─ Retrocede a dinosaurio #4
├─ Transición suave (600ms)
└─ Reinicia autoplay
```

---

## Animaciones Detalladas

### 1. Transición de Slides

```
Momento de cambio:
─────────────────

ANTES:
┌──────────────────────────────┐
│  [Dinosaurio A - CENTRADO]   │  ← Scale 1.1, blur 0
│                              │
│  • • ● • •                   │  ← Punto activo brillante
└──────────────────────────────┘

TRANSICIÓN (0.6s):
La vista se desliza a la izquierda mientras:
- Dinosaurio A se hace pequeño (0.8x) y borroso
- Dinosaurio B se acerca
- El punto B se ilumina con pulse

DESPUÉS:
┌──────────────────────────────┐
│  [Dinosaurio B - CENTRADO]   │  ← Scale 1.1, blur 0
│                              │
│  • ● • • •                   │  ← Nuevo punto activo
└──────────────────────────────┘

CSS Usado:
.carousel-track {
  transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
  ↑
  Cubic-bezier con "overshoot" = efecto de rebote suave
}
```

### 2. Animación del Punto Activo (Pulse)

```
Cuando se activa un punto:

ESTADO 0:      ESTADO 1:      ESTADO 2:      ESTADO 3:
(escala 0.8)   (escala 1.2)   (escala 1)

    •              ●              ●              ●
   pequeño    MÁS GRANDE      normal         stable
                  (pulsea)
```

Duración: 500ms en bucle suave

### 3. Hover en Botones

```
ESTADO NORMAL:
┌─────┐
│  ❯  │  ← Verde semitransparente
└─────┘

MOUSEOVER (0.3s):
┌═════┐
│ ❯ ✨│  ← Verde más opaco + glow
└═════┘
   ↑
   Box-shadow: 0 0 20px rgba(74, 222, 128, 0.4)
   Transform: scale(1.1)

MOUSEOUT (0.3s):
Vuelve al estado normal
```

### 4. Blur Effect

```
Dinosaurio no activo:
┌──────────────┐
│ 🦖 BORROSO 🦖│ ← filter: blur(8px)
│ escala 0.8   │ ← transform: scale(0.8)
│ opacidad 0.4 │ ← opacity: 0.4
└──────────────┘

Dinosaurio activo:
┌──────────────┐
│  🦖 NÍTIDO 🦖│ ← filter: blur(0)
│ escala 1.1   │ ← transform: scale(1.1)
│ opacidad 1.0 │ ← opacity: 1.0
└──────────────┘
```

---

## Vista Responsive - Mobile

### Teléfono Pequeño (< 480px)

```
┌──────────────────┐
│  CONOCE GIGANTES │
│   DEL PASADO     │
├──────────────────┤
│     [⏸️]          │  ← Botón pequeño (35x35px)
│                  │
│  ❮  [DINO]  ❯    │  ← Botones más cercanos (40x40px)
│  ┌────────────┐  │
│  │  🦖 DINO   │  │
│  │ [Imagen]   │  │
│  └────────────┘  │
│                  │
│   • • • • •      │  ← Dots más pequeños (8x8px)
└──────────────────┘
```

### Tablet (480px - 768px)

```
┌────────────────────────────────┐
│      CONOCE LOS GIGANTES       │
├────────────────────────────────┤
│       [⏸️]                       │  ← Botón 40x40px
│                                │
│  ❮  [DINOSAURIO TABLET]  ❯     │
│  ┌──────────────────────────┐  │
│  │     🦖 ESTEGOSAURIO 🦖    │  │
│  │      [Imagen Grande]     │  │
│  └──────────────────────────┘  │
│                                │
│    • • • • • • • • •           │  ← Dots 10x10px
└────────────────────────────────┘
```

---

## Estados del Sistema

### Estado 1: Autoplay Activo (Inicial)

```
Propiedades:
- isAutoplayEnabled = true
- autoplayInterval = cada 4000ms
- isHovering = false

Visual:
├─ Botón: [⏸️]
├─ Carrusel: moviéndose
└─ Mensaje: (implícito) "Deja que avance"
```

### Estado 2: Autoplay Pausado (Manual)

```
Propiedades:
- isAutoplayEnabled = false
- autoplayInterval = null
- isHovering = false

Visual:
├─ Botón: [▶️]
├─ Carrusel: detenido
└─ Mensaje: (implícito) "Click para reanudar"
```

### Estado 3: Autoplay Pausado (Hover)

```
Propiedades:
- isAutoplayEnabled = true (aún)
- autoplayInterval = null (pausado)
- isHovering = true

Visual:
├─ Botón: [⏸️] (parece activo pero no está)
├─ Carrusel: detenido (por el hover)
└─ Comportamiento: Quitar ratón reanuda
```

---

## Flujo de Eventos

### Evento: Click en Punto

```
goToSlide(3)
├─ currentIndex = 3
├─ stopAutoplay()          ← Para el interval actual
├─ startAutoplay()         ← Inicia nuevo interval
└─ Resultado: Salta al dinosaurio 3, reinicia contador

Timeline:
├─ t=0s   Usuario hace click
├─ t=0.1s Dinosaurio 3 aparece (transición 600ms)
├─ t=0.6s Transición termina
├─ t=4.0s Autoplay salta a dinosaurio 4
└─ t=8.0s Salta a dinosaurio 5...
```

### Evento: Hover Mouse

```
onMouseEnter()
├─ isHovering = true
├─ stopAutoplay()
└─ Resultado: Pausa instantáneamente

onMouseLeave()
├─ isHovering = false
├─ startAutoplay()
└─ Resultado: Reanuda desde donde estaba

Timeline:
├─ t=0s   Ratón entra: PAUSA
├─ t=1s   Usuario observa...
├─ t=2s   Ratón sale: CONTINÚA
├─ t=2.4s Quedan 1.6s para siguiente cambio
└─ t=4.0s Cambia al siguiente (de donde se pausó)
```

---

## Código JavaScript Clave

### Autoplay Loop

```javascript
const startAutoplay = () => {
  if (!isAutoplayEnabled.value) return  // Si está deshabilitado, no hacer nada

  autoplayInterval.value = setInterval(() => {
    if (!isHovering.value) {  // Si NO está haciendo hover
      nextSlide()              // Avanza al siguiente
    }
    // Si está haciendo hover, el interval sigue pero no hace nada
  }, autoplaySpeed.value)      // Cada 4000ms = 4 segundos
}
```

### Toggle de Autoplay

```javascript
const toggleAutoplay = () => {
  isAutoplayEnabled.value = !isAutoplayEnabled.value

  if (isAutoplayEnabled.value && !isHovering.value) {
    startAutoplay()  // Reanudar si estaba pausado
  } else {
    stopAutoplay()   // Pausar si estaba activo
  }
}
```

### Lifecycle Cleanup

```javascript
onMounted(() => {
  startAutoplay()    // Iniciar cuando el componente carga
})

onUnmounted(() => {
  stopAutoplay()     // Limpiar cuando el componente se descarga
})
```

---

## Comparativa: Antes vs Después

### ANTES (Sin Autoplay)

```
Usuario llega a galería:
├─ Ve 1 dinosaurio estático
├─ Debe hacer click para ver otro
├─ Experiencia: Pasiva (el usuario controla 100%)
└─ Riesgo: Usuario se aburre, no ve todos
```

### DESPUÉS (Con Autoplay Inteligente)

```
Usuario llega a galería:
├─ Ve dinosaurios cambiando automáticamente
├─ Puede pausar con hover o botón
├─ Puede hacer click en puntos para saltar
├─ Puede usar flechas para control fino
├─ Experiencia: Activa y controlada (usuario + sistema)
└─ Resultado: Usuario ve más contenido naturalmente
```

---

## Tips para el Usuario

### 💡 Para una experiencia optimalización

1. **Modo Automático**: Déjalo funcionar, cambia cada 4 segundos
2. **Modo Exploración**: Usa puntos para saltar a dinosaurios específicos
3. **Modo Observación**: Pausa con el ratón para leer en paz
4. **Modo Control**: Usa flechas para cambios lentos y deliberados

### ⚡ Atajos Rápidos

| Acción | Resultado |
|--------|-----------|
| Esperar 4s | Siguiente automáticamente |
| Pasar ratón | Pausa |
| Click punto | Salta a ese dinosaurio |
| Click flecha | Siguiente/anterior |
| Click botón | Toggle pausa/play |

---

## Rendimiento Visual

```
Framerate esperado: 60fps
Transiciones suave: No hay lag visible
Uso CPU: Mínimo (solo transform + opacity)
Uso GPU: Acelerado (GPU handles animations)
Tamaño JS: Solo logic, CSS hace la animación
Accesibilidad: Todos los botones etiquetados
```

---

## Conclusión Visual

El carrusel es:
- ✨ **Hermoso**: Estilos glasmorphism modernos
- 🚀 **Automático**: Se mueve sin intervención
- 👆 **Interactivo**: Control total del usuario
- 📱 **Responsive**: Perfecto en cualquier dispositivo
- ⚡ **Rápido**: Transiciones suaves y optimizadas

¡La galería de dinosaurios es ahora una experiencia completa! 🦖✨
