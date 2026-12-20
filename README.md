# ¡Mi Primera Guitarra! 🎸

Sitio web para que niños de 5 a 12 años aprendan guitarra jugando. Acompaña al manual impreso **"¡Mi Primera Guitarra!"**.

**Sitio:** https://yakilophe.github.io/mi-primera-guitarra/

- 30 lecciones cortas en 3 niveles (Principiante, Intermedio, Avanzado)
- 29 acordes con diagramas que suenan, 6 círculos con reproductor y círculo de quintas
- 10 rasgueos con flechas que se iluminan al sonar (de la marcha al reggae), con cuenta de entrada, metrónomo, cambio de acordes y un reto de oído
- 8 escalas en el mástil con tablatura
- 6 juegos, afinador (de oído y con micrófono), metrónomo y reto del minuto
- Mis logros: niveles, insignias, retos del manual y calendario de práctica
- Página para papás: tamaños de guitarra, reglas de oro, privacidad
- Conoce a la desarrolladora: quién hizo el sitio y por qué

## Hecho por

**Yakelin Herrada**: estudiante de Ingeniería en Computación en la UAA y de Ingeniería en Ciberseguridad en la UVEG, y pasante en Tecnolochicas. Le encantan la música y la educación con tecnología.

Redes: [Instagram @yaki.zip](https://www.instagram.com/yaki.zip/) · [TikTok @yaki.zip](https://www.tiktok.com/@yaki.zip)

Para cambiar estos datos en el sitio, edita el bloque `dev` al final de `js/content.js`.

## Funciona en

Android, iPhone, iPad, Mac y Windows (Chrome, Safari, Edge y Firefox). Se adapta a celular, tablet y computadora, y se puede **agregar a la pantalla de inicio** como app (PWA). Después de la primera visita funciona **sin conexión**.

## Sonido

Todo el sonido se genera en el navegador con **Web Audio API** (algoritmo Karplus-Strong de cuerda pulsada). **No hay archivos de audio que descargar.**

En iPhone/iPad el sonido se activa con el primer toque en la pantalla. Si no se oye nada, revisa el volumen del dispositivo.

## Privacidad (sitio para niños)

Sin anuncios, sin registro, sin correos y sin chat. Los únicos enlaces externos (las redes sociales de la desarrolladora) están en la página para papás y solo aparecen después de una pregunta para adultos, porque Instagram y TikTok son para mayores de 13 años. El progreso se guarda solo en el dispositivo (`localStorage`). El micrófono se usa solo si un adulto activa el afinador, y no se graba nada.

La desarrolladora aparece como caricatura, nunca con fotos reales.

Las tipografías (Chewy y Nunito, licencia libre OFL) se cargan de Google Fonts y quedan guardadas para el modo sin conexión.

## Estructura

```
index.html              Página única (navegación con #/ruta)
css/styles.css          Estilos (contornos "dibujados a mano" con filtro SVG)
css/fonts.css           Tipografías
js/data.js              Acordes, círculos, escalas, historia
js/content.js           Lecciones, retos, rasgueos, textos del manual y datos de la desarrolladora
js/art.js               Dibujos SVG: personajes, mascota, caricatura de la desarrolladora, diagramas, mástil
js/audio.js             Sintetizador de guitarra
js/app.js               Pantallas, juegos, afinador, metrónomo, logros
sw.js                   Modo sin conexión
manifest.webmanifest    Datos para instalar como app
icons/                  Íconos de la app
```

No necesita instalar nada ni compilar: son archivos estáticos.

## Probar en tu computadora

```powershell
python -m http.server 8765
```

Luego abre http://localhost:8765

## Publicado en GitHub Pages

El sitio se publica desde la rama `main` (carpeta raíz) de este repositorio:

**https://yakilophe.github.io/mi-primera-guitarra/**

Esa es la URL que va en el código QR del manual. Cada `git push` a `main` actualiza el sitio en 1–2 minutos.

## Código QR

Ya está listo en la carpeta `qr/` y lleva a **https://yakilophe.github.io/mi-primera-guitarra/**:

- `qr/qr-mi-primera-guitarra.png`: 1080 × 1080 px a 600 ppp (mide unos 4.6 cm al insertarlo en Word).
- `qr/qr-mi-primera-guitarra.svg`: vectorial, se ve nítido a cualquier tamaño.

Tiene corrección de errores nivel Q, así que se puede leer aunque el papel se manche un poco. Al imprimirlo, déjalo de al menos 2.5 cm por lado y conserva el margen blanco alrededor.

En Word: clic derecho sobre el recuadro del QR → **Cambiar imagen** → elige el PNG.

Para volver a generarlo:

```powershell
pip install qrcode[pil]
python -c "import qrcode; q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q, box_size=24, border=4); q.add_data('https://yakilophe.github.io/mi-primera-guitarra/'); q.make_image().save('qr-mi-primera-guitarra.png')"
```

## Actualizar el sitio

Después de cambiar archivos, sube el número de `VERSION` en `sw.js` (por ejemplo de `mpg-v3` a `mpg-v4`) para que los dispositivos descarguen la versión nueva. Luego `git commit` y `git push`.

Para agregar o cambiar un rasgueo, edita la lista `strums` en `js/content.js`: cada paso es una corchea (1 y 2 y 3 y 4 y) y se escribe `d` abajo, `u` arriba, `b` bajo, `x` chasquido o `''` aire.
