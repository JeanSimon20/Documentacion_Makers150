---
id: informacion-general
title: Información General del Proyecto
sidebar_label: 1. Información General
description: Ficha técnica maestra, identificadores de proyecto, regiones y APIs habilitadas en GCP PRD.
---

# Información General del Proyecto

Esta sección consolida la ficha técnica maestra del proyecto de producción de **Bizner** en Google Cloud Platform (GCP). Todos los parámetros han sido verificados y contrastados contra la consola oficial y las APIs de infraestructura.

---

## 1. Ficha Técnica Maestra

| Parámetro | Valor Verificado en GCP | Explicación / Alcance | Estado |
| :--- | :--- | :--- | :--- |
| **Project ID** | `pe-makers150-prd-bizner-gcp` | Identificador único e inmutable del proyecto en Google Cloud. | <span className="badge-verified">VERIFICADO</span> |
| **Project Name** | `pe-makers150-bizner-gcp-prd` | Nombre descriptivo del entorno productivo. | <span className="badge-verified">VERIFICADO</span> |
| **Project Number** | `483597276141` | Identificador numérico interno utilizado en políticas IAM y SA. | <span className="badge-verified">VERIFICADO</span> |
| **Organización Padre** | ID `301182531400` | Vinculado a la organización raíz corporativa de Makers150. | <span className="badge-verified">VERIFICADO</span> |
| **Fecha de Creación** | `04 de enero de 2025` (`03:16:05 UTC`) | Inicio formal del aprovisionamiento en la nube. | <span className="badge-verified">VERIFICADO</span> |
| **Región Primaria** | `us-east1` (South Carolina) | Aloja Cloud Run, Cloud SQL, VMs y Buckets principales. | <span className="badge-verified">VERIFICADO</span> |
| **Región Secundaria** | `us-central1` (Iowa) | Cloud Functions específicas de envío de correo electrónico. | <span className="badge-verified">VERIFICADO</span> |
| **Ámbito Global** | `global` | Cloud DNS, Cloud CDN y reglas perimetrales del balanceador. | <span className="badge-verified">VERIFICADO</span> |
| **Shared VPC Host** | `pe-makers150-networking-host` | Proyecto host corporativo para conectividad privada compartida. | <span className="badge-verified">VERIFICADO</span> |
| **Etiquetas (Labels)**| `firebase: enabled`<br/>`firebase-core: disabled` | Configuración habilitada para soporte de Firebase / Firestore. | <span className="badge-verified">VERIFICADO</span> |

:::info Contexto de Negocio
**Bizner** opera como un ecosistema SaaS empresarial multi-tenant que atiende a miles de comercios, ferreterías y distribuidores en Perú, requiriendo alta disponibilidad, latencias mínimas y estricto cumplimiento tributario ante SUNAT.
:::

---

## 2. APIs y Servicios Principales Habilitados en GCP

El proyecto cuenta con las siguientes APIs centrales de Google Cloud Platform activas y en uso continuo:

* **`run.googleapis.com` (Cloud Run Admin API):** Orquestación y escalado de los 43 microservicios serverless y Cloud Run Jobs.
* **`sqladmin.googleapis.com` (Cloud SQL Admin API):** Gestión, aprovisionamiento, backups y administración de instancias PostgreSQL 16.
* **`compute.googleapis.com` (Compute Engine & Networking API):** Control de subredes, reglas de firewall, proxy-only subnets y máquinas virtuales auxiliares.
* **`dns.googleapis.com` (Cloud DNS API):** Gestión de la zona DNS pública `bizner.ai` y enrutamiento hacia balanceadores.
* **`artifactregistry.googleapis.com` (Artifact Registry API):** Repositorios privados de imágenes Docker versionadas por tags de build.
* **`secretmanager.googleapis.com` (Secret Manager API):** Almacenamiento seguro y rotación de más de 45 secretos criptográficos y credenciales de BD.
* **`cloudscheduler.googleapis.com` (Cloud Scheduler API):** Disparador de 10 tareas cron automatizadas para procesos de facturación y mantenimiento.
* **`pubsub.googleapis.com` / `eventarc.googleapis.com` (Pub/Sub & Eventarc API):** Mensajería asíncrona y disparo de eventos de negocio.
* **`monitoring.googleapis.com` / `logging.googleapis.com` (Cloud Operations Suite):** Recolección centralizada de logs, métricas y ejecución del dashboard `BIZNER - GENERAL`.
* **`firestore.googleapis.com` (Cloud Firestore API):** Base de datos NoSQL para cola de correos y eventos reactivos (`bizner-mail-sender-prd`).
* **`cloudfunctions.googleapis.com` (Cloud Functions API):** Procesamiento de eventos en segundo plano para notificaciones por correo.

---

## 3. Modelo de Responsabilidad y Gobernanza

```text
Organización Corporativa (ID: 301182531400)
 └── Proyecto Host de Red: pe-makers150-networking-host (Shared VPC)
      └── Proyecto de Producción: pe-makers150-prd-bizner-gcp (Service Project)
           ├── Capa Edge: Cloud DNS + Global & Regional HTTPS Load Balancer
           ├── Capa Cómputo: Cloud Run (us-east1) + Cloud Functions (us-central1)
           ├── Capa Datos: Cloud SQL Core + Cloud SQL Pedidos HA (PostgreSQL 16)
           └── Capa Seguridad: Secret Manager + IAM Service Accounts
```

:::tip Recomendación de Acceso
Para interactuar con los recursos de este proyecto vía Google Cloud SDK CLI, asegúrate de fijar el proyecto activo en tu terminal:
```bash
gcloud config set project pe-makers150-prd-bizner-gcp
```
:::
