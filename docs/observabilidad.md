---
id: observabilidad
title: Monitoreo y Alertas
sidebar_label: 9. Observabilidad
description: Cómo se vigila la salud de la plataforma, qué métricas se monitorean y a quién se notifica cuando algo falla.
---

# Monitoreo y Alertas

Bizner tiene un sistema de vigilancia que monitorea constantemente la salud de todos los servicios y bases de datos. Si algo se sale de lo normal, envía alertas automáticas al equipo.

---

## 1. Dashboard Principal

El tablero **"BIZNER - GENERAL"** muestra en tiempo real:

- ⚡ **Rendimiento de servicios** — Cuántas instancias están activas, tiempo de respuesta y volumen de peticiones
- 💚 **Estado de bases de datos** — Si están funcionando o caídas
- 💽 **Uso de disco** — Porcentaje ocupado (alerta en 75% y 85%)
- 🧠 **CPU y Memoria** — Utilización para detectar cuellos de botella
- 📈 **Transacciones por segundo** — Cuántas operaciones están procesando las bases de datos

---

## 2. Sistema de Alertas

El proyecto tiene **más de 45 alertas configuradas** que se activan automáticamente cuando algo supera los umbrales normales:

```mermaid
flowchart TD
    subgraph MetricSources["📊 Fuentes"]
        SQL["Bases de Datos"]
        CR["43 Servicios Cloud Run"]
    end

    subgraph Policies["⚠️ Alertas"]
        P_CPU["CPU alta"]
        P_MEM["Memoria alta"]
        P_CONN["Muchas conexiones"]
        P_LAT["Latencia elevada"]
        P_WS["WebSockets saturados"]
        P_SCALE["Escalamiento inusual"]
    end

    subgraph Channels["📢 Notificación"]
        Slack1["Slack: #alertas-devops"]
        Slack2["Slack: #developers"]
        Emails["Correos de guardia"]
    end

    SQL --> P_CPU & P_MEM & P_CONN
    CR --> P_CPU & P_MEM & P_LAT & P_WS & P_SCALE

    P_CPU & P_MEM & P_CONN & P_LAT & P_WS & P_SCALE --> Channels
```

### Umbrales configurados

| ¿Qué se vigila? | Niveles de alerta | Severidad |
| :--- | :--- | :--- |
| **CPU de bases de datos** | 70% → 80% → 90% → 100% | Escalonada |
| **Memoria de bases de datos** | 70% → 85% | Alta / Crítica |
| **Conexiones simultáneas** | 100 → 150 → 200 → 250 | Alta / Crítica |
| **Latencia del Facturador** | Más de 4 segundos | Crítica |
| **WebSockets concurrentes** | Más de 600 / Más de 999 | Alta |
| **Instancias activas** | 2.5 → 3.5 → 4.5 promedio sostenido | Informativa / Alta |

---

## 3. ¿A Quién se Notifica?

Cuando una alerta se activa, se avisa inmediatamente por:

- 💬 **Slack** — Canales `#alertas-devops` (Infraestructura) y `#developers` (Desarrollo)
- 📧 **Correo** — Equipo DevSecOps y líderes técnicos de guardia
