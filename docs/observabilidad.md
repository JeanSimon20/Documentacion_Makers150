---
id: observabilidad
title: Observabilidad, Monitoreo y Alertamiento
sidebar_label: 9. Observabilidad
description: Tableros de control en Cloud Monitoring, políticas de alerta escalonadas y canales de notificación en Slack y Email.
---

# Observabilidad, Monitoreo y Alertamiento

La observabilidad del ecosistema Bizner se sustenta en la suite **Google Cloud Operations (Cloud Monitoring & Cloud Logging)** complementada con métricas profundas de base de datos a través de **Datadog DBM**.

---

## 1. Dashboard General de Operaciones

* **Nombre del Tablero:** `BIZNER - GENERAL`
* **Dashboard ID:** `043bd476-4a2f-448b-b957-a3b213131207`
* **Objetivo:** Proporcionar visibilidad en tiempo real del estado de salud de toda la infraestructura crítica de producción para los equipos de SRE y DevOps.

### Métricas Principales Monitoreadas
1. **Rendimiento de Cómputo Cloud Run:** Conteo de instancias activas por servicio, latencia de respuesta percentil 95 (P95) y volumen de solicitudes en ventanas móviles de 3 horas.
2. **Salud de Bases de Datos Cloud SQL:** Estado binario (Up/Down) de las instancias `pe-makers150-pg-bizner-prd` y `pe-makers150-pg-bizner-pedidos-prd`.
3. **Saturación de Disco:** Porcentaje de utilización de disco SSD con alertas visuales (Amarillo en 75%, Rojo en 85%).
4. **Consumo de CPU y Memoria RAM:** Gráficas de utilización en percentil 95 para prevenir saturación por queries lentas.
5. **Transacciones por Segundo (TPS):** Cálculo en tiempo real de transacciones concurrentes en PostgreSQL mediante la métrica PromQL:
   ```text
   rate(cloudsql_googleapis_com:database_postgresql_transaction_count[1m])
   ```

---

## 2. Malla de Alertas Activas (Cloud Monitoring)

El proyecto cuenta con **más de 45 políticas de alerta escalonadas** configuradas para mitigar incidentes de forma proactiva:

```mermaid
flowchart TD
    subgraph MetricSources["Fuentes de Métricas"]
        SQL["Google Cloud SQL (Core & Pedidos)"]
        CR["Google Cloud Run (43 Servicios)"]
    end

    subgraph Policies["Políticas de Alerta Escalonadas"]
        P_CPU["CPU al 70%, 80%, 90% y 100%"]
        P_MEM["Memoria RAM al 70% y 85%"]
        P_CONN["Conexiones PostgreSQL (100+, 150+, 200+, 250+)"]
        P_LAT["Latencia Facturación > 4000ms"]
        P_WS["Concurrencia WebSockets > 600 / > 999"]
        P_SCALE["Escalamiento Máximo (2.5, 3.5, 4.5 inst)"]
    end

    subgraph Channels["Canales de Notificación"]
        Slack1["Slack: #alertas-devops (Makers150)"]
        Slack2["Slack: #developers (Gestiona APP)"]
        Emails["Correos de Guardia DevSecOps"]
    end

    SQL --> P_CPU & P_MEM & P_CONN
    CR --> P_CPU & P_MEM & P_LAT & P_WS & P_SCALE

    P_CPU & P_MEM & P_CONN & P_LAT & P_WS & P_SCALE --> Channels
```

### Detalle de Umbrales de Alerta

| Componente | Métrica Monitoreada | Umbrales Escalonados | Nivel de Severidad |
| :--- | :--- | :--- | :--- |
| **Cloud SQL** | Utilización de CPU | `70%` (Warning), `80%` (High), `90%` (Critical), `100%` (Emergency) | Escalonado |
| **Cloud SQL** | Utilización de Memoria RAM | `70%` (Warning), `85%` (Critical) | Alto / Crítico |
| **Cloud SQL** | Conexiones PostgreSQL activas | `100+`, `150+`, `200+`, `250+` conexiones simultáneas | Alto / Crítico |
| **Cloud Run** | Latencia de Facturación | `> 4000 ms` de tiempo de respuesta | Crítico |
| **Cloud Run** | Sockets Concurrencia | `> 600 req` y `> 999 req` concurrentes en WebSocket | Alto |
| **Cloud Run** | Escalamiento de Instancias | `2.5`, `3.5` y `4.5` instancias promedio sostenidas | Informativo / Alto |

---

## 3. Canales de Notificación Verificados

Cuando se activa una condición de alerta, las notificaciones se envían inmediatamente a los siguientes canales:

* **Canales de Slack:**
  * `#alertas-devops` (Equipo de Infraestructura y SRE de Makers150)
  * `#developers` (Equipo de Desarrollo de Gestiona APP)
* **Listas de Notificación por Correo Electrónico:**
  * `devsecops@makers150.com`
  * `tl.bizner.ext@makers150.com`
  * `anthony.luyo.ext@makers150.com`
  * `diego.chavez@makers150.com`
