# Simulador de selección de rodamientos

Módulo web didáctico para mantenimiento industrial. Permite variar cargas radiales y axiales, su dirección, la velocidad, la vida requerida, el diámetro del eje, la desalineación y las condiciones de servicio.

## Uso

Abra `index.html` en un navegador moderno. El simulador no necesita instalación, servidor ni conexión a internet.

## Publicación en GitHub Pages

1. Cree un repositorio y cargue `index.html`, `styles.css`, `app.js` y este archivo.
2. En GitHub, abra **Settings → Pages**.
3. Seleccione **Deploy from a branch**, rama **main** y carpeta **/(root)**.
4. Guarde y espere a que GitHub muestre el enlace público.

## Alcance técnico

El módulo realiza una preselección por familia y calcula:

- fuerza resultante: `F = √(Fr² + Fa²)`;
- carga dinámica equivalente con factor de servicio didáctico: `P = Ks·(X·Fr + Y·Fa)`;
- vida nominal básica: `L10 = (C/P)^p`;
- capacidad dinámica requerida para una vida en horas;
- carga estática equivalente y capacidad estática requerida.

Los factores `X`, `Y`, `e`, `X0`, `Y0` y `Ks` usados son simplificaciones educativas. Una selección real debe verificarse con los datos específicos del rodamiento y las condiciones completas de montaje, lubricación, contaminación, temperatura, velocidad y ajuste.
