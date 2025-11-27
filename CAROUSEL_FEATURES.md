# 🎠 Galería de Dinosaurios - Carrusel Automático 2025

## ✨ Nuevas Características

### 🚀 Autoplay Inteligente
El carrusel avanza automáticamente cada **4 segundos** sin necesidad de que el usuario haga nada.

```javascript
autoplaySpeed = 4000  // 4 segundos entre cada diapositiva
```

### ⏸️ Pausa Inteligente
- **Al pasar el ratón**: El carrusel se pausa automáticamente
- **Al quitar el ratón**: El carrusel continúa automáticamente
- **Sin efecto abrupto**: El usuario siente control total

```javascript
handleMouseEnter() {
  isHovering.value = true
  stopAutoplay()  // Pausa
}

handleMouseLeave() {
  isHovering.value = false
  startAutoplay()  // Continúa
}
```

### ⏯️ Botón de Control Manual
Botón de **play/pausa** en la esquina superior derecha del carrusel:
- 🎵 Icono de **pausa** cuando autoplay está activo
- ▶️ Icono de **play** cuando autoplay está pausado
- Click para toggle (cambiar estado)

```html
<button
  class="autoplay-toggle"
  @click="toggleAutoplay"
  :title="isAutoplayEnabled ? 'Pausar autoplay' : 'Reanudar autoplay'"
>
  <i :class="isAutoplayEnabled ? 'fas fa-pause' : 'fas fa-play'"></i>
</button>
```

### 🔘 Indicadores de Progreso (Dots)
- **Un punto por cada dinosaurio**
- **Punto activo brilla** (verde con glow)
- **Click en cualquier punto** salta directamente a ese dinosaurio
- **Animación pulse** cuando se activa
- **Reinicia autoplay** después de hacer click

```html
<div class="carousel-indicators">
  <button
    v-for="(dino, index) in dinosaurios"
    class="indicator-dot"
    :class="{ active: index === currentIndex }"
    @click="goToSlide(index)"
  ></button>
</div>
```

### 🎯 Navegación Clásica
- **Botones ← →** a los lados del carrusel
- **Siempre visibles** para navegación rápida
- **Estilos modernos** con glasmorphism
- **Hover effects** mejorados

### 🎨 Estilos Modernos 2025

#### Colores
```css
/* Botones de navegación */
background: rgba(74, 222, 128, 0.3)  /* Verde semitransparente */
border: 2px solid rgba(74, 222, 128, 0.5)

/* Al pasar ratón */
background: rgba(74, 222, 128, 0.5)  /* Más opaco */
box-shadow: 0 0 20px rgba(74, 222, 128, 0.4)  /* Glow efecto */

/* Botón de autoplay */
background: rgba(251, 191, 36, 0.3)  /* Amarillo dorado */
border: 2px solid rgba(251, 191, 36, 0.5)
```

#### Efectos
- **Glassmorphism**: `backdrop-filter: blur(10px)`
- **Transiciones suaves**: `0.3s ease`
- **Glow shadow**: `box-shadow: 0 0 20px rgba(...)`
- **Scale on hover**: `transform: scale(1.1)`
- **Animations**: `slideEnter`, `dotPulse`

### 📱 Responsive Design

#### Desktop (> 768px)
```
┌─────────────────────────────────────────────┐
│              [⏸️]                            │  ← Botón autoplay
│  ❮  [  Dinosaurio Actual  ]  ❯              │
│                                             │
│        • • • • • • • • • •                   │  ← Indicadores
└─────────────────────────────────────────────┘
```

#### Tablet (480px - 768px)
```
┌──────────────────────────────┐
│    [⏸️]                        │
│ ❮ [Dinosaurio] ❯              │
│    • • • • • •                │
└──────────────────────────────┘
```

#### Mobile (< 480px)
```
┌────────────────┐
│ [⏸️]            │
│❮[Dino]❯        │
│ • • • •        │
└────────────────┘
```

### ⚡ Rendimiento

#### Optimizaciones
- **No re-renders innecesarios**: Usa `ref` de Vue 3
- **Limpieza de recursos**: `onUnmounted` detiene el interval
- **Transiciones GPU**: `transform` en lugar de `left`/`top`
- **Debouncing**: Pausa inteligente al hover

#### Timings
```javascript
Transición de slides: 600ms cubic-bezier(0.34, 1.56, 0.64, 1)
Escala de elementos: 400ms ease
Autoplay interval: 4000ms (configurable)
Hover pausa: Instantáneo
Glow animation: 0.3s ease
```

---

## 🎮 Cómo Usar

### Navegación Manual
1. **Botones flechas**: Click en ← o → para cambiar dinosaurio
2. **Indicadores dots**: Click en cualquier punto para saltar
3. **Autoplay**: El carrusel avanza solo cada 4 segundos

### Control de Autoplay
- **Pausar**: Click en botón ⏸️ arriba derecha
- **Reanudar**: Click en botón ▶️ arriba derecha
- **Automático**: Pausa al pasar ratón, continúa al quitar

### Interactividad
```
Acción                    Resultado
─────────────────────────────────────
Click flecha →            Siguiente dinosaurio
Click flecha ←            Dinosaurio anterior
Click en dot              Salta a ese dinosaurio
Pasar ratón               Pausa autoplay
Quitar ratón              Continúa autoplay
Click botón ⏸️            Toggle autoplay manual
```

---

## 🔧 Configuración

### Velocidad de Autoplay
Para cambiar la velocidad (en milisegundos):

```javascript
const autoplaySpeed = ref(4000)  // 4 segundos
// Cambiar a:
const autoplaySpeed = ref(3000)  // 3 segundos (más rápido)
const autoplaySpeed = ref(5000)  // 5 segundos (más lento)
```

### Deshabilitar Autoplay
```javascript
const isAutoplayEnabled = ref(true)  // true = habilitado
// Cambiar a:
const isAutoplayEnabled = ref(false)  // false = deshabilitado
```

### Estilo de los Indicadores
Editar en la sección `<style>`:

```css
.indicator-dot {
  width: 12px;        /* Tamaño del punto */
  height: 12px;
  border: 2px solid rgba(74, 222, 128, 0.5);  /* Color borde */
}

.indicator-dot.active {
  background: linear-gradient(135deg, #4ade80, #22c55e);  /* Color activo */
  box-shadow: 0 0 10px rgba(74, 222, 128, 0.6);  /* Glow */
}
```

---

## 📊 Estructura del Código

### Composición Vue 3 (script setup)

```javascript
// Estados
const currentIndex = ref(0)              // Índice actual
const autoplayInterval = ref(null)       // ID del interval
const isHovering = ref(false)            // Detecta hover
const isAutoplayEnabled = ref(true)      // Autoplay activo
const autoplaySpeed = ref(4000)          // Velocidad en ms

// Métodos
nextSlide()         // Siguiente diapositiva
prevSlide()         // Diapositiva anterior
goToSlide(index)    // Ir a índice específico
startAutoplay()     // Inicia autoplay
stopAutoplay()      // Para autoplay
toggleAutoplay()    // Toggle on/off
handleMouseEnter()  // Pausa al hover
handleMouseLeave()  // Continúa sin hover

// Lifecycle
onMounted()         // Inicia autoplay al cargar
onUnmounted()       // Limpia interval al descargar
```

### Template Importante

```vue
<!-- Container principal -->
<div class="carousel-container" @mouseenter @mouseleave>
  <!-- Carrusel -->
  <div class="carousel">
    <!-- Botones de navegación -->
    <button class="carousel-button prev">❮</button>

    <!-- Track de slides -->
    <div class="carousel-track-container">
      <div class="carousel-track" :style="{ transform }">
        <!-- Slides individuales -->
        <div v-for="dino" class="carousel-slide">
          <DinoCard :dino="dino" />
        </div>
      </div>
    </div>

    <button class="carousel-button next">❯</button>
  </div>

  <!-- Indicadores (dots) -->
  <div class="carousel-indicators">
    <button v-for="(dino, i)" @click="goToSlide(i)">
    </button>
  </div>

  <!-- Botón autoplay -->
  <button class="autoplay-toggle" @click="toggleAutoplay">
    <i :class="isAutoplayEnabled ? 'pause' : 'play'"></i>
  </button>
</div>
```

---

## 🎨 CSS Clave

### Animaciones

```css
/* Entrada suave de slides */
@keyframes slideEnter {
  from { opacity: 0.5; filter: blur(5px); }
  to { opacity: 1; filter: blur(0); }
}

/* Pulso de dot activo */
@keyframes dotPulse {
  0% { transform: scale(0.8); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

/* Transición de track */
.carousel-track {
  transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### Glassmorphism

```css
.carousel {
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.carousel-button:hover {
  box-shadow: 0 0 20px rgba(74, 222, 128, 0.4);
}
```

---

## 🐛 Troubleshooting

### El carrusel no se mueve automáticamente
**Solución**: Verifica que `isAutoplayEnabled` sea `true` y que no estés haciendo hover sobre el carrusel.

### Los indicadores no funcionan
**Solución**: Asegúrate de que la función `goToSlide(index)` esté correctamente vinculada con `@click`.

### Las transiciones son abruptas
**Solución**: Aumenta el valor de `autoplaySpeed` (ej: de 4000 a 5000).

### El carrusel está muy lento
**Solución**: Disminuye el valor de `autoplaySpeed` (ej: de 4000 a 3000).

---

## 📈 Mejoras Futuras

1. **Keyboard Navigation**: Flechas del teclado para navegar
2. **Touch Swipe**: Deslizar en móviles
3. **Autoplay por tiempo**: Pausa tras X segundos
4. **Custom animations**: Más estilos de transición
5. **Auto-height**: Ajusta altura según contenido
6. **Lazy loading**: Carga perezosa de imágenes

---

## 🎯 Resumen

✅ **Autoplay cada 4 segundos**
✅ **Pausa inteligente al hover**
✅ **Botón manual de control**
✅ **Indicadores clickeables**
✅ **Estilos modernos glasmorphism**
✅ **Animaciones suaves**
✅ **100% Responsive**
✅ **Optimizado para rendimiento**

¡Tu galería de dinosaurios ahora es moderna, interactiva y hermosa! 🦖✨
