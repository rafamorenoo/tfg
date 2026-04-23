# Plan de Sostenibilidad del CPD — SkillSwap

## 1. Análisis del impacto ambiental

SkillSwap utiliza una arquitectura basada en contenedores Docker sobre GitHub Codespaces,
lo que reduce significativamente el consumo energético respecto a servidores físicos dedicados.
Al utilizar infraestructura cloud compartida, se aprovecha la eficiencia energética de los
centros de datos de Microsoft Azure, que operan con energías renovables.

## 2. Medidas de eficiencia energética

- **Contenedores Docker**: arranque y parada bajo demanda, sin consumo en reposo.
- **Base de datos PostgreSQL**: configuración con pool de conexiones HikariCP limitado,
  evitando conexiones innecesarias.
- **Frontend estático**: build de producción con Vite optimiza el tamaño de los assets,
  reduciendo el ancho de banda y el tiempo de carga.
- **GitHub Actions CI/CD**: ejecución solo en push a main, evitando builds innecesarios.

## 3. Alternativas sostenibles evaluadas

| Alternativa | Impacto | Decisión |
|-------------|---------|----------|
| Servidor físico propio | Alto consumo 24/7 | Descartado |
| VPS en la nube | Consumo moderado | Alternativa viable |
| GitHub Codespaces (elegido) | Bajo consumo, renovables | Seleccionado |
| Serverless (AWS Lambda) | Muy bajo consumo | Futura mejora |

## 4. Virtualización y reutilización

El uso de Docker permite reutilizar la misma imagen en cualquier entorno sin reinstalación,
reduciendo el desperdicio de recursos. Las imágenes base utilizadas (postgres:16, JRE 21)
son imágenes oficiales optimizadas.

## 5. Justificación de la selección

GitHub Codespaces elimina la necesidad de hardware físico para el desarrollo, funciona
sobre infraestructura de Microsoft Azure que utiliza 100% energía renovable desde 2025,
y permite hibernar el entorno automáticamente tras períodos de inactividad.
