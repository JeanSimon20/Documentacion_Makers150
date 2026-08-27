---
id: inventario-recursos
title: Inventario Consolidado de Recursos
sidebar_label: 3. Inventario de Recursos
description: Catálogo exhaustivo de cómputo Cloud Run, Cloud SQL, VMs Compute Engine, Cloud Storage y Artifact Registry.
---

# Inventario Consolidado de Recursos

Esta sección detalla la totalidad de los componentes de infraestructura desplegados en el proyecto `pe-makers150-prd-bizner-gcp`, categorizados por tipo de servicio cloud.

---

## 1. Cómputo Serverless (Google Cloud Run)

Se verificaron **43 servicios Cloud Run** y **1 Cloud Run Job** en la región `us-east1` (excepto la extensión de procesamiento de correos en `us-central1`):

| Nombre del Servicio | Región | CPU / RAM | Min / Max Inst. | Ingress / Conectividad | Propósito Operativo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `bizner-facturador-back-prd` | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Backend de Facturación Electrónica y conexión SUNAT. |
| `bizner-facturador-front-prd` | `us-east1` | 2 vCPU / 512 MB | 0 / Auto | All / NEG Load Balancer | Frontend Web Facturador (`facturador.bizner.ai`). |
| `bizner-cuaderno-back-prd` | `us-east1` | 1 vCPU / 1024 MB | 0 / Auto | All / Direct VPC | Backend de Gestión Comercial y Libreta de Clientes. |
| `bizner-cuaderno-front-prd` | `us-east1` | 2 vCPU / 512 MB | 0 / Auto | All / NEG Load Balancer | Frontend Web Cuaderno (`cuaderno.bizner.ai`). |
| `bizner-integrador-back-prd` | `us-east1` | 1 vCPU / 1024 MB | 0 / Auto | All / Direct VPC | Backend de Mi Cuenta y Consultas DNI/RUC. |
| `bizner-integrador-front-prd` | `us-east1` | 1 vCPU / 512 MB | 0 / Auto | All / NEG Load Balancer | Frontend Web Mi Cuenta (`micuenta.bizner.ai`). |
| `bizner-admin-back-prd` | `us-east1` | 1 vCPU / 1024 MB | 0 / Auto | All / Direct VPC | Backend de Administración de Tenants y Suscripciones. |
| `bizner-sockets-back-prd` | `us-east1` | 1 vCPU / 512 MB | 0 / Auto | All / NEG Load Balancer | Servidor WebSocket para notificaciones en vivo. |
| `bizner-pedidos-njs-back-order-prd` | `us-east1` | **2 vCPU / 8192 MB** | **1 / 8** | All / Direct VPC | Orquestador principal de Compras y Pedidos B2B/B2C. |
| `bizner-pedidos-njs-back-order-prd-grpc` | `us-east1` | 1 vCPU / 1024 MB | 0 / Auto | All / Puerto 5000 | Interfaz gRPC del servicio de Pedidos. |
| `bizner-pedidos-njs-back-product-prd` | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Backend REST de Catálogo de Productos y Precios. |
| `bizner-pedidos-njs-back-product-prd-grpc` | `us-east1` | 2 vCPU / 4096 MB | 0 / Auto | All / Puerto 5000 | Interfaz gRPC para consultas masivas de stock. |
| `bizner-pedidos-njs-back-cart-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Gestión y persistencia de Carritos de Compra. |
| `bizner-pedidos-njs-back-customer-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Registro y datos fiscales de clientes y ferreterías. |
| `bizner-pedidos-njs-back-auth-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Emisión y validación de tokens JWT de Pedidos. |
| `bizner-pedidos-njs-back-company-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Gestión multi-empresa y distribuidores. |
| `bizner-pedidos-njs-back-store-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Sucursales, almacenes y tiendas físicas. |
| `bizner-pedidos-njs-back-zone-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Zonificación geográfica y polígonos de reparto. |
| `bizner-pedidos-njs-back-notification` (+grpc) | `us-east1` | 1 vCPU / 512 MB | 0 / Auto | All / Direct VPC | Despacho de notificaciones y alertas push. |
| `bizner-pedidos-njs-back-marketing-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Campañas, cupones y banners comerciales. |
| `bizner-pedidos-njs-back-common-data-prd` (+grpc) | `us-east1` | 2 vCPU / 4096 MB | 0 / Auto | All / Direct VPC | Parámetros maestros y tablas comunes. |
| `bizner-pedidos-njs-back-user-prd` (+grpc) | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Direct VPC | Usuarios finales, perfiles y permisos de compra. |
| `bizner-pedidos-ferreteria-front-prd` | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Web | Frontend SPA de pedidos para ferreterías. |
| `bizner-pedidos-admin-prd` | `us-east1` | 1 vCPU / 2048 MB | 0 / Auto | All / Web | Frontend administrativo de distribuidores. |
| `n8n-bizner` | `us-east1` | 1 vCPU / 1024 MB | 0 / 1 | All / CPU Always-On | Motor de automatización y flujos de integración. |
| `bizner-padron-ruc-prd` (Job) | `us-east1` | **2 vCPU / 8192 MB** | Batch (1 Run) | Direct VPC | Job periódico de sincronización de RUCs de SUNAT. |
| `ext-firestore-send-email-processqueue` | `us-central1` | 0.17 vCPU / 256 MB | 0 / Auto | Eventarc Trigger | Cloud Function Gen 2 para despacho de emails. |

:::note Resumen de Dimensionamiento
El orquestador de compras `bizner-pedidos-njs-back-order-prd` y el Job masivo `bizner-padron-ruc-prd` cuentan con la mayor asignación de recursos (**8 GB RAM / 2 vCPU**) para soportar picos transaccionales y cargas de datos batch pesadas sin degradación.
:::

---

## 2. Bases de Datos Relacionales (Google Cloud SQL)

| Instancia Cloud SQL | Motor / Versión | Región / Zona | Tier (CPU/RAM) | Disco | Alta Disponibilidad | Backups / PITR |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`pe-makers150-pg-bizner-prd`** | PostgreSQL 16 | `us-east1` (`us-east1-d`) | `db-custom-4-16384` (4 vCPU, 16 GB) | 120 GB SSD | **Zonal** (Sin failover automático) | 7 snapshots diarios (06:00 UTC) / PITR: No |
| **`pe-makers150-pg-bizner-pedidos-prd`** | PostgreSQL 16 | `us-east1` (`us-east1-d`) | `db-custom-4-16384` (4 vCPU, 16 GB) | 90 GB SSD | **Regional HA** (Con failover automático) | 7 snapshots diarios (05:00 UTC) / **PITR: Sí** |

---

## 3. Máquinas Virtuales (Compute Engine)

| Instancia VM | Zona | Tipo de Máquina | IP Privada | IP Pública | Función en el Ecosistema |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`datadog-dbm`** | `us-east1-c` | `e2-medium` (2 vCPU, 4 GB) | `10.142.0.80` | `34.138.134.109` | Host del agente Datadog Database Monitoring para telemetría de Cloud SQL. |
| **`vm-cloudsql-proxy-pbi`** | `us-east1-d` | `e2-micro` (2 vCPU, 1 GB) | `10.142.0.66` | `34.24.154.251` | Servidor Cloud SQL Auth Proxy para conexiones de PowerBI. |
| **`workstations-...`** | `us-east1-c` | `e2-standard-4` (4 vCPU, 16 GB) | `10.142.0.39` | `34.75.24.197` | Entorno de desarrollo remoto gestionado (Cloud Workstations). |

---

## 4. Almacenamiento de Objetos (Cloud Storage)

| Bucket | Ubicación | Tipo de Acceso | Finalidad Principal |
| :--- | :--- | :--- | :--- |
| **`bizner-bucket-private-prd`** | `us-east1` | Privado (IAM) | Almacenamiento seguro de XMLs firmados, PDFs de comprobantes de pago y reportes. |
| **`bizner-bucket-public-prd`** | `us-east1` | Público | Imágenes de productos de catálogo, logotipos y assets web públicos. |
| **`bizner-cdn-geojson-backend-prd`** | `Global` | Backend Bucket | Mapas de zonificación y polígonos GeoJSON cacheados por Cloud CDN. |
| **`makers-db-backups-prd`** | `us-east1` | Privado (IAM) | Destino de exportaciones semanales programadas de Cloud SQL (`.sql.gz`). |
| **`pe-makers150-bizner-prd-sql-backups`** | `us-east1` | Privado (IAM) | Archivo histórico de respaldos y dumps de bases de datos. |
| **`bizner-users-personal-data-backup`** | `us-east1` | Privado (IAM) | Respaldo específico para cumplimiento de protección de datos personales. |
| **`pe-makers150-prd-bizner-gcp.firebasestorage.app`** | `us-east1` | Integrado Firebase | Storage SDK para aplicaciones móviles y archivos adjuntos. |

---

## 5. Repositorios de Contenedores (Artifact Registry)

| Repositorio | Formato | Región | Descripción |
| :--- | :--- | :--- | :--- |
| **`bizner-docker-registry-prd`** | Docker | `us-east1` | Registro principal de imágenes de microservicios productivos con tags incrementales `:88XX`. |
| **`n8n-remote`** | Docker | `us-east1` | Repositorio proxy/cache local para la imagen oficial de `n8n`. |
| **`gcf-artifacts`** | Docker | `us-east1` / `us-central1` | Repositorio gestionado automático de imágenes para Cloud Functions. |
