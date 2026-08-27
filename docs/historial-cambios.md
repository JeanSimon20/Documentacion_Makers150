---
id: historial-cambios
title: Historial de Cambios y Aprovisionamiento
sidebar_label: 13. Historial de Cambios
description: Cronología de hitos de aprovisionamiento de infraestructura y despliegues en GCP PRD.
---

# Historial de Cambios y Aprovisionamiento

Esta sección documenta los principales hitos y cambios registrados en la infraestructura de producción del proyecto `pe-makers150-prd-bizner-gcp`.

---

## 1. Cronología de Hitos de Infraestructura

| Fecha / Hito | Componente / Servicio | Acción y Alcance Verificado |
| :--- | :--- | :--- |
| **04 de enero de 2025** | Proyecto GCP | Creación formal del proyecto `pe-makers150-prd-bizner-gcp` y vinculación a la organización raíz (ID: `301182531400`). |
| **10 de abril de 2025** | Secret Manager | Carga y parametrización inicial de credenciales de bases de datos e integraciones de Bizner Core. |
| **12 de mayo de 2025** | Google Cloud Load Balancing | Creación del Regional HTTPS Load Balancer (`34.23.203.92`), aprovisionamiento de Serverless NEGs y URL Map `lb-frontend-bizner-prd`. |
| **29 de septiembre de 2025**| Google Cloud SQL & Secret Manager | Despliegue de la instancia `pe-makers150-pg-bizner-pedidos-prd` en **Regional HA**, configuración de PITR y carga de secretos de Pedidos. |
| **01 de julio de 2026** | Google Cloud CDN | Despliegue del Global CDN Load Balancer (`136.68.127.76`) y configuración de URL Map `bizner-cdn-geojson-urlmap-prd` para aceleración de polígonos de reparto. |
| **27 de julio de 2026** | n8n & Vertex AI | Despliegue de `n8n-bizner` en Cloud Run con CPU Always-On, persistencia en Cloud SQL y asignación de Service Account para modelos de IA en Vertex AI. |
| **20 de agosto de 2026** | Google Cloud Run | Despliegue y validación de las revisiones productivas activas en Facturador (`00057-csb`) y Pedidos Order (`00054-p98`). |
| **27 de agosto de 2026** | Portal Docusaurus | Generación y publicación de la documentación técnica oficial estructurada del proyecto. |
