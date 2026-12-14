## elMatinal

Resumen diario de noticias publicado con GitHub Pages: Real Sporting de Gijón,
fútbol (Primera, Segunda, Champions y Copa del Rey), política española y
actualidad nacional.

Los resúmenes los elabora Lolo, mi asistente de IA, a partir de las
fuentes enlazadas en cada noticia.

## Estructura

- `index.html`, `styles.css`, `app.js` — la página del periódico.
- `data/ediciones.json` — índice de ediciones publicadas, de la más reciente a
  la más antigua.
- `data/AAAA-MM-DD.json` — una edición por día, con esta forma:

```json
{
  "fecha": "2026-12-15",
  "secciones": {
    "sporting": {
      "noticias": [
        {
          "titular": "Titular de la noticia",
          "resumen": "Resumen breve en dos o tres frases.",
          "fuente": "Nombre del medio",
          "enlace": "https://ejemplo.com/noticia",
          "imagen": "https://ejemplo.com/foto.jpg",
          "credito_imagen": "Autor o medio de la foto"
        }
      ],
      "clasificacion": []
    },
    "politica": { "noticias": [] },
    "primera": { "noticias": [], "clasificacion": [] },
    "segunda": { "noticias": [], "clasificacion": [] },
    "champions": { "noticias": [], "clasificacion": [] },
    "copa": { "noticias": [] },
    "espana": { "noticias": [] }
  }
}
```

La clasificación de cada sección de fútbol es una lista de filas con
`posicion`, `equipo`, `puntos`, `jugados`, `ganados`, `empatados` y
`perdidos`; añade `"destacado": true` a la fila del Sporting para resaltarla.

Incluye `imagen` (dirección de la foto) y `credito_imagen` siempre que se pueda;
si falta, se muestra una portadilla de color.

La primera noticia de cada sección se muestra destacada, así que pon delante la
más importante.

## Publicar una edición nueva

1. Crea `data/AAAA-MM-DD.json` con las noticias del día.
2. Añade la fecha al principio de la lista en `data/ediciones.json`.
3. Haz commit y push. GitHub Pages actualiza la web automáticamente.
