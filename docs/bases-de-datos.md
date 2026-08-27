---
id: bases-de-datos
title: Bases de Datos (Cloud SQL PostgreSQL 16)
sidebar_label: 5. Bases de Datos
description: Topología, segregación de esquemas, alta disponibilidad regional, Point-in-Time Recovery y usuarios de aplicación.
---

# Bases de Datos (Google Cloud SQL)

El proyecto `pe-makers150-prd-bizner-gcp` basa su persistencia relacional en dos instancias gestionadas de **Google Cloud SQL ejecutando PostgreSQL 16**, diseñadas para separar estrictamente la carga transaccional tributaria de la operativa del marketplace.

---

## 1. Topología y Arquitectura de Datos

```mermaid
classDiagram
    class CloudSQL_Core {
        +Instancia: pe-makers150-pg-bizner-prd
        +Motor: PostgreSQL 16
        +Capacidad: 4 vCPU / 16 GB RAM
        +Almacenamiento: 120 GB SSD
        +Topología: ZONAL (us-east1-d)
        +Red Privada: Shared VPC pe-makers150-vpc-network-host
        +IP Publica: 34.138.119.78 (Whitelist)
        +Backups: Diarios 06:00 UTC (7 copias)
        +Bases de Datos: db_bizner_biller_prd, db_bizner_admin_prd, db_bizner_book_prd
    }

    class CloudSQL_Pedidos {
        +Instancia: pe-makers150-pg-bizner-pedidos-prd
        +Motor: PostgreSQL 16
        +Capacidad: 4 vCPU / 16 GB RAM
        +Almacenamiento: 90 GB SSD
        +Topología: REGIONAL_HA (us-east1)
        +Failover: Automatico multi-zona
        +PITR: HABILITADO (Logs WAL continuos)
        +Backups: Diarios 05:00 UTC (7 copias)
        +Bases de Datos: 14 DBs (auth, cart, order, product, customer, store, zone, company, marketing, notification, user, n8n)
    }
```

---

## 2. Detalle de Instancias de Producción

### Instancia 1: `pe-makers150-pg-bizner-prd` (Core SaaS & Facturación)

* **Motor y Versión:** PostgreSQL 16
* **Ubicación:** `us-east1` (Zona primaria: `us-east1-d`)
* **Tier de Hardware:** `db-custom-4-16384` (4 vCPUs dedicadas, 16 GB RAM)
* **Disco:** 120 GB SSD con auto-redimensionamiento habilitado
* **Tipo de Despliegue:** **Zonal**
* **IP Privada (VPC):** Conectada mediante Private Service Access a la Shared VPC `pe-makers150-vpc-network-host`
* **IP Pública:** `34.138.119.78` (Protegida por lista blanca de IPs autorizadas)
* **Bases de Datos Alojadas:**
  * `db_bizner_biller_prd`: Emisión, validación y CDRs de facturación electrónica.
  * `db_bizner_admin_prd`: Gestión de tenants, empresas y planes de suscripción.
  * `db_bizner_book_prd`: Libreta comercial de cuentas por cobrar (*Cuaderno*).
  * `db_bizner_biller_demo_prd` / `db_bizner_book_demo_prd`: Entornos de prueba aislados.
* **Usuarios de Base de Datos:**
  * `appadm_user_bizner_prd`: Usuario principal de lectura/escritura de los microservicios Core.
  * `datadog`: Usuario de monitoreo de métricas DBM y vistas de performance.
  * `ro_vouchers_ctrl_bizner`: Usuario de solo lectura para auditoría tributaria.
  * `user-datalake-mfab-prd`: Extracción de datos hacia el lago analítico.
  * `catalog_updater`: Actualizador batch de tablas maestras.

---

### Instancia 2: `pe-makers150-pg-bizner-pedidos-prd` (Marketplace Pedidos)

* **Motor y Versión:** PostgreSQL 16
* **Ubicación:** `us-east1` (Multi-zona regional)
* **Tier de Hardware:** `db-custom-4-16384` (4 vCPUs dedicadas, 16 GB RAM)
* **Disco:** 90 GB SSD con auto-redimensionamiento
* **Alta Disponibilidad:** **REGIONAL HA (High Availability)**. Si la zona primaria experimenta una caída, Cloud SQL efectúa una conmutación por error (*failover*) automática e instantánea hacia la réplica en standby en una zona secundaria sin intervención manual ni pérdida de datos.
* **Point-in-Time Recovery (PITR):** **HABILITADO**. Almacena el flujo continuo de registros de transacciones (Write-Ahead Logs - WAL), permitiendo restaurar la base de datos a cualquier segundo exacto dentro de los últimos 7 días.
* **Bases de Datos Segregadas (14 DBs):**
  * `order`: Órdenes de compra y detalle transaccional.
  * `product`: Catálogo, SKU, inventario y listas de precios.
  * `cart`: Carritos de compra temporales y persistentes.
  * `customer`: Registro de clientes y líneas de crédito comerciales.
  * `auth`: Credenciales, roles y tokens.
  * `store`: Almacenes, sucursales y bodegas físicas.
  * `zone`: Polígonos de zonificación y fletes.
  * `company`: Empresas distribuidoras y marcas.
  * `marketing`: Cupones, campañas y banners.
  * `notification`: Bitácora de alertas y eventos push.
  * `user`: Cuentas de usuario final y operadores.
  * `common`: Datos maestros comunes.
  * `n8n`: Tablas internas del motor de automatización.
  * `postgres`: Base de datos de mantenimiento del sistema.
* **Usuarios de Base de Datos:**
  * `admin_bizner_pedidos` / `appadm_user_bizner_pedidos_prd`: Acceso operativo de microservicios.
  * `n8n_user`: Acceso exclusivo para el motor de flujos n8n.
  * `usr-pbi-biznerpedidos-prd`: Lectura analítica para tableros en PowerBI.
  * `usr-lake-mfab-biznerpedidos-prd`: Ingesta ETL hacia el Datalake corporativo.
  * `digou`: Usuario de integración externa.

---

## 3. Resumen Comparativo de Resiliencia

| Característica | Instancia Core (`pg-bizner-prd`) | Instancia Pedidos (`pg-bizner-pedidos-prd`) |
| :--- | :--- | :--- |
| **Topología** | Zonal (`us-east1-d`) | **Regional HA (Multi-zona)** |
| **Failover Automático** | No (Requiere restauración o recreación) | **Sí (Transparente en segundos)** |
| **Point-in-Time Recovery** | No | **Sí (Resolución al segundo)** |
| **Snapshots Diarios** | 06:00 UTC (7 días de retención) | 05:00 UTC (7 días de retención) |
| **Exportación Semanal** | Lunes 02:00 UTC a Cloud Storage | Lunes 02:00 UTC a Cloud Storage |
| **Protección contra Pérdida**| Snapshot más reciente (RPO < 24h) | **Logs WAL continuos (RPO < 1m)** |
