---
id: backups-recuperacion
title: Backups y Recuperación ante Desastres (DRP)
sidebar_label: 10. Backups y DRP
description: Estrategia multicapa de respaldo, Point-in-Time Recovery, snapshots diarios, exportaciones SQL y matriz RPO/RTO.
---

# Backups y Recuperación ante Desastres (DRP)

La continuidad del negocio y la integridad de los datos de Bizner en producción se fundamentan en una **estrategia de tres capas de respaldo complementarias**, garantizando ventanas mínimas de pérdida de datos (RPO) y tiempos óptimos de recuperación (RTO).

---

## 1. Arquitectura de Respaldos

```mermaid
flowchart TD
    subgraph Fuentes["Bases de Datos de Producción"]
        SQL_Core["Cloud SQL Core\n(pe-makers150-pg-bizner-prd)"]
        SQL_Ped["Cloud SQL Pedidos HA\n(pe-makers150-pg-bizner-pedidos-prd)"]
    end

    subgraph Mecanismos["Mecanismos de Respaldo"]
        Snap_Diario["Snapshots Gestionados Diarios\n(05:00 / 06:00 UTC - Retención 7 días)"]
        PITR_WAL["Point-in-Time Recovery (PITR)\n(Logs WAL continuos en GCS)"]
        Export_Cron["Exportación Semanal SQL Admin API\n(Lunes 02:00 UTC - Archivos .sql.gz)"]
    end

    subgraph Destinos["Almacenamiento Seguro"]
        GCS_Bucket["Bucket GCS:\nmakers-db-backups-prd"]
        GCS_Archive["Bucket GCS:\npe-makers150-bizner-prd-sql-backups"]
    end

    SQL_Core --> Snap_Diario & Export_Cron
    SQL_Ped --> Snap_Diario & PITR_WAL & Export_Cron

    Export_Cron --> GCS_Bucket
    PITR_WAL --> GCS_Bucket
    GCS_Bucket -.-> GCS_Archive
```

---

## 2. Los Tres Mecanismos de Protección

### 1. Point-in-Time Recovery (PITR)
* **Aplica a:** `pe-makers150-pg-bizner-pedidos-prd` (Instancia de Pedidos).
* **Cómo funciona:** Los registros de transacciones Write-Ahead Logging (WAL) de PostgreSQL se transmiten continuamente a Cloud Storage.
* **Capacidad:** Permite clonar o restaurar la base de datos al estado exacto de **cualquier segundo de los últimos 7 días**, ideal para corregir errores lógicos de aplicación o eliminaciones accidentales.

### 2. Snapshots Automáticos Gestionados por Cloud SQL
* **Aplica a:** Ambas instancias (`pg-bizner-prd` y `pg-bizner-pedidos-prd`).
* **Horario de Ejecución:**
  * Pedidos: Diario a las `05:00 UTC` (Medianoche PE).
  * Core / Facturación: Diario a las `06:00 UTC` (01:00 AM PE).
* **Retención:** 7 copias diarias continuas.
* **Propósito:** Restauraciones rápidas in-place en caso de corrupción completa de la instancia.

### 3. Exportaciones Lógicas Semanales a Cloud Storage
* **Aplica a:** Ambas instancias de base de datos.
* **Horario:** Lunes a las `02:00 UTC` mediante llamadas automáticas a la Cloud SQL Admin API.
* **Destino:** Bucket `makers-db-backups-prd` y repositorio histórico `pe-makers150-bizner-prd-sql-backups`.
* **Formato:** Archivos `.sql.gz` comprimidos y cifrados con llaves gestionadas por Google.
* **Propósito:** Resguardo de largo plazo, portabilidad y auditorías externas.

---

## 3. Matriz de Objetivos de Recuperación (RPO y RTO)

| Nivel de Protección | Mecanismo | RPO (Pérdida Máxima de Datos) | RTO (Tiempo Estimado de Recuperación) | Escenario de Aplicación |
| :--- | :--- | :--- | :--- | :--- |
| **Transaccional (Pedidos)** | **Point-in-Time Recovery (PITR)** | **&lt; 1 minuto** (Continuo) | 15 - 30 minutos | Error en script de migración, corrupción de registros, bug de software. |
| **Diario (Ambas Instancias)** | **Cloud SQL Managed Snapshots** | **&lt; 24 horas** (Diario) | 10 - 20 minutos | Falla física en zona, corrupción de disco subyacente. |
| **Histórico / Dumps** | **SQL Dumps en Cloud Storage** | **7 días** (Semanal) | 30 - 60 minutos | Reconstrucción en otro proyecto o proveedor, auditoría tributaria. |

:::important Procedimiento de Restauración
Toda restauración desde Snapshot o PITR debe ejecutarse preferentemente hacia una **nueva instancia temporal** de Cloud SQL para validar la integridad de las tablas antes de conmutar el tráfico productivo.
:::
