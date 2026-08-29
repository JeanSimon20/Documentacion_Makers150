---
id: inventario-recursos
title: Inventario de Recursos
sidebar_label: 3. Inventario de Recursos
description: Lista completa de todos los servicios, bases de datos, máquinas virtuales y almacenamiento en Google Cloud.
---

# Inventario de Recursos

Aquí está el catálogo completo de todo lo que corre en el proyecto de producción de Bizner en Google Cloud.

---

## 1. Servicios en la Nube (Cloud Run)

Bizner tiene **43 servicios Cloud Run** y **1 Job** en la región `us-east1`. Están organizados por categoría:

### 🖥️ Aplicaciones Web (Frontends)

| Servicio | Descripción | Dominio |
| :--- | :--- | :--- |
| `bizner-facturador-front-prd` | Portal web del Facturador | `facturador.bizner.ai` |
| `bizner-cuaderno-front-prd` | Libreta de Clientes | `cuaderno.bizner.ai` |
| `bizner-integrador-front-prd` | Portal Mi Cuenta | `micuenta.bizner.ai` |
| `bizner-pedidos-ferreteria-front-prd` | Tienda de pedidos para ferreterías | — |
| `bizner-pedidos-admin-prd` | Panel administrativo de distribuidores | — |

### ⚙️ APIs Principales (Backend Core)

| Servicio | Recursos | Descripción |
| :--- | :--- | :--- |
| `bizner-facturador-back-prd` | 1 vCPU / 2 GB | Facturación electrónica y conexión con SUNAT |
| `bizner-cuaderno-back-prd` | 1 vCPU / 1 GB | Gestión comercial y libreta de clientes |
| `bizner-integrador-back-prd` | 1 vCPU / 1 GB | Mi Cuenta y consultas DNI/RUC |
| `bizner-admin-back-prd` | 1 vCPU / 1 GB | Administración de empresas y suscripciones |
| `bizner-sockets-back-prd` | 1 vCPU / 512 MB | Notificaciones en tiempo real (WebSocket) |

### 🛒 Microservicios de Pedidos (gRPC Mesh)

Estos servicios se comunican entre sí usando el protocolo binario gRPC para respuestas ultrarrápidas:

| Servicio | Recursos | Función |
| :--- | :--- | :--- |
| `order-prd` | **2 vCPU / 8 GB** | **Orquestador central** de compras y pedidos |
| `product-prd` | 1-2 vCPU / 2-4 GB | Catálogo de productos, precios y stock |
| `cart-prd` | 1 vCPU / 2 GB | Carritos de compra |
| `customer-prd` | 1 vCPU / 2 GB | Registro y datos fiscales de clientes |
| `auth-prd` | 1 vCPU / 2 GB | Autenticación y tokens JWT |
| `company-prd` | 1 vCPU / 2 GB | Gestión de empresas distribuidoras |
| `store-prd` | 1 vCPU / 2 GB | Sucursales, almacenes y tiendas |
| `zone-prd` | 1 vCPU / 2 GB | Zonas de reparto y cálculo de fletes |
| `notification-prd` | 1 vCPU / 512 MB | Alertas push móviles |
| `marketing-prd` | 1 vCPU / 2 GB | Cupones, campañas y banners |
| `common-data-prd` | 2 vCPU / 4 GB | Datos maestros (departamentos, monedas, etc.) |
| `user-prd` | 1 vCPU / 2 GB | Perfiles de usuario y permisos |

:::note ¿Por qué el orquestador tiene 8 GB de RAM?
El servicio `order-prd` necesita la mayor asignación de recursos porque coordina simultáneamente llamadas a todos los demás microservicios durante cada compra y maneja picos transaccionales altos.
:::

### 🤖 Automatización y Procesos

| Servicio | Tipo | Recursos | Función |
| :--- | :--- | :--- | :--- |
| `n8n-bizner` | Cloud Run | 1 vCPU / 1 GB | Motor de automatización de flujos |
| `bizner-padron-ruc-prd` | Cloud Run Job | 2 vCPU / 8 GB | Sincronización masiva de RUCs de SUNAT |
| `ext-firestore-send-email` | Cloud Function | 0.17 vCPU / 256 MB | Envío automático de correos (us-central1) |

---

## 2. Bases de Datos (Cloud SQL)

| Instancia | Motor | Recursos | Disco | Alta Disponibilidad | Backups |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pe-makers150-pg-bizner-prd` | PostgreSQL 16 | 4 vCPU / 16 GB | 120 GB SSD | Zonal | Diarios 06:00 UTC |
| `pe-makers150-pg-bizner-pedidos-prd` | PostgreSQL 16 | 4 vCPU / 16 GB | 90 GB SSD | **Regional HA** ✅ | Diarios 05:00 UTC + **PITR** |

---

## 3. Máquinas Virtuales

| VM | Tipo | Función |
| :--- | :--- | :--- |
| `datadog-dbm` | `e2-medium` (2 vCPU / 4 GB) | Monitoreo de rendimiento de bases de datos con Datadog |
| `vm-cloudsql-proxy-pbi` | `e2-micro` (2 vCPU / 1 GB) | Túnel seguro para conexiones de PowerBI a las bases de datos |
| `workstations-...` | `e2-standard-4` (4 vCPU / 16 GB) | Entorno de desarrollo remoto |

---

## 4. Almacenamiento (Cloud Storage)

| Bucket | Acceso | ¿Qué guarda? |
| :--- | :--- | :--- |
| `bizner-bucket-private-prd` | 🔒 Privado | XMLs firmados, PDFs de facturas y reportes |
| `bizner-bucket-public-prd` | 🌐 Público | Imágenes de productos, logos y assets web |
| `bizner-cdn-geojson-backend-prd` | 🌐 CDN | Mapas de zonificación y polígonos GeoJSON |
| `makers-db-backups-prd` | 🔒 Privado | Respaldos semanales de bases de datos |
| `pe-makers150-bizner-prd-sql-backups` | 🔒 Privado | Archivo histórico de respaldos |
| `bizner-users-personal-data-backup` | 🔒 Privado | Respaldo de datos personales (cumplimiento normativo) |

---

## 5. Repositorios de Imágenes (Artifact Registry)

| Repositorio | ¿Qué contiene? |
| :--- | :--- |
| `bizner-docker-registry-prd` | Imágenes Docker de los microservicios productivos (tags `:88XX`) |
| `n8n-remote` | Cache local de la imagen oficial de n8n |
| `gcf-artifacts` | Imágenes auto-generadas para Cloud Functions |
