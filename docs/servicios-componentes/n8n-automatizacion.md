---
id: n8n-automatizacion
title: Automatización, Jobs y Functions
sidebar_label: Automatización y Procesos Batch
description: Componentes de automatización de flujos con n8n, Cloud Run Jobs para sincronización tributaria y Cloud Functions.
---

# Automatización, Jobs y Procesos Batch

Esta sección documenta los componentes diseñados para la ejecución de flujos de integración asistida, sincronizaciones batch masivas y procesamiento reactivo de eventos.

---

## 1. Motor de Automatización: `n8n-bizner`

`n8n-bizner` es una instancia de orquestación de flujos (*Workflow Automation Engine*) desplegada sobre Cloud Run con configuración persistente.

* **Tipo de Cómputo:** Google Cloud Run con `cpu-throttling: false` (Always-On CPU) para garantizar la escucha ininterrumpida de webhooks entrantes.
* **Recursos:** 1.0 vCPU / 1024 MB RAM con `startup-cpu-boost: true`.
* **Persistencia:** Base de datos relacional `n8n` alojada en la instancia `pe-makers150-pg-bizner-pedidos-prd`, utilizando el usuario `n8n_user`.
* **Integración con Inteligencia Artificial:** Posee vinculada la Service Account `n8n-vertexai@pe-makers150-prd-bizner-gcp.iam.gserviceaccount.com` con el rol `roles/aiplatform.user`, permitiendo la ejecución directa de flujos potenciados con modelos de lenguaje fundacionales en **Vertex AI**.
* **Gestión de Secretos:** Claves criptográficas `n8n-encryption-key` y `n8n-db-password` inyectadas de forma segura desde Secret Manager.

```mermaid
flowchart LR
    Webhook["Webhooks / Integradores"] --> N8N["n8n-bizner (Cloud Run)"]
    Cron["Triggers Programados"] --> N8N
    N8N --> SQL[("Cloud SQL (BD: n8n)")]
    N8N --> VertexAI["Google Vertex AI\n(Modelos LLM)"]
    N8N --> ExtAPIs["APIs de Terceros / ERPs"]
```

---

## 2. Cloud Run Job: Sincronización Padrón RUC (`bizner-padron-ruc-prd`)

* **Tipo de Cómputo:** Cloud Run Job (Ejecución Batch no HTTP).
* **Capacidad Asignada:** **2.0 vCPU / 8192 MB (8 GB) RAM**.
* **Propósito:** Descarga, descomprime, procesa e indexa periódicamente el archivo masivo del padrón de contribuyentes activos y habidos publicado por la SUNAT (millones de registros tributarios).
* **Conectividad:** Direct VPC Egress hacia la red interna para volcar los registros procesados directamente en la base de datos `db_bizner_biller_prd` sin saturar la red pública.
* **Orquestación:** Disparado automáticamente según cronograma definido en Google Cloud Scheduler.

---

## 3. Cloud Function: Despacho Asíncrono de Correos (`ext-firestore-send-email`)

* **Servicio:** `ext-firestore-send-email-processqueue`
* **Tipo:** Google Cloud Functions Gen 2 (basada en Cloud Run).
* **Región:** `us-central1`.
* **Dimensionamiento:** 0.17 vCPU / 256 MB RAM.
* **Disparador (Trigger):** Eventarc listener vinculado a la colección `bizner-mail-sender-prd` en Cloud Firestore.
* **Flujo Operativo:**
  1. Un microservicio (ej. Facturador u Order) inserta un documento con la plantilla y destinatario del correo en Firestore.
  2. Cloud Firestore emite un evento de cambio vía Eventarc.
  3. La Cloud Function procesa la cola y efectúa el envío a través de la API transaccional de **SendGrid**.
  4. Actualiza el documento en Firestore con el `message_id` y timestamp de entrega.
