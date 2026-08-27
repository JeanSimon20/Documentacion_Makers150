---
id: seguridad-iam
title: Seguridad, IAM y Gestión de Secretos
sidebar_label: 6. Seguridad e IAM
description: Cuentas de servicio, matriz de roles de menor privilegio y gobernanza de secretos en Google Secret Manager.
---

# Seguridad, IAM y Gestión de Secretos

El proyecto `pe-makers150-prd-bizner-gcp` implementa un modelo de seguridad basado en el **Principio de Menor Privilegio (Least Privilege)** y **Cero Secretos en Código**.

---

## 1. Cuentas de Servicio (Service Accounts) Principales

Cada componente de la arquitectura posee una identidad de servicio dedicada con los roles estrictamente necesarios para su operación:

| Service Account | Roles IAM Asignados | Función y Justificación de Seguridad |
| :--- | :--- | :--- |
| **`link-bizner-azdeploy-prd@...`** | • `roles/artifactregistry.admin`<br/>• `roles/run.admin`<br/>• `roles/iam.serviceAccountUser`<br/>• `roles/cloudfunctions.admin` | **Identidad del Pipeline CI/CD:** Empleada por Azure DevOps para compilar, subir imágenes a Artifact Registry y desplegar revisiones en Cloud Run. **No posee acceso a bases de datos ni lectura de secretos de negocio.** |
| **`483597276141-compute@developer...`** | • `roles/secretmanager.secretAccessor`<br/>• `roles/cloudsql.client`<br/>• `roles/storage.objectViewer` | **Runtime Identity:** Identidad asignada a los contenedores de Cloud Run para establecer el túnel seguro hacia Cloud SQL y extraer secretos en memoria durante el bootstrap. |
| **`sa-cloudsql-proxy-bizner@...`** | • `roles/cloudsql.client` | Identidad exclusiva de la máquina virtual `vm-cloudsql-proxy-pbi` para autenticar el túnel hacia Cloud SQL para conexiones analíticas. |
| **`datadog-integration-sa@...`** | • `roles/monitoring.viewer`<br/>• `roles/logging.viewer`<br/>• `roles/cloudsql.viewer` | Identidad de solo lectura empleada por el agente Datadog DBM para extraer métricas de rendimiento y logs de auditoría. |
| **`sa-backup-bizner@...`** / **`sa-db-backups-central@...`** | • `roles/cloudsql.admin`<br/>• `roles/storage.objectAdmin` | Cuentas de servicio especializadas para ejecutar exportaciones programadas de Cloud SQL y depositarlas en Cloud Storage. |
| **`n8n-vertexai@...`** | • `roles/aiplatform.user` | Identidad asignada a `n8n-bizner` para invocar endpoints de inferencia de modelos en Google Vertex AI. |

---

## 2. Gobernanza de Secretos (Google Secret Manager)

Se verificaron **más de 45 secretos gestionados y cifrados**, clasificados en 4 categorías operativas:

```mermaid
flowchart TB
    SM["Google Secret Manager (us-east1)"]
    
    subgraph Cat1["1. Credenciales de Bases de Datos"]
        C1["BIZNER_PG_USER / BIZNER_PG_PASSWORD\nBIZNER_PG_HOST / BIZNER_PG_PORT\nBIZNER_PG_DB_NAME_*\nPEDIDOS_POSTGRES_*\nn8n-db-password"]
    end

    subgraph Cat2["2. Llaves Criptográficas y Firma"]
        C2["ADMIN_APP_KEY / ADMIN_ENCRYPTION_KEY\nCUADERNO_APP_KEY / FACTURADOR_APP_KEY\nINTEGRADOR_APP_KEY\nn8n-encryption-key"]
    end

    subgraph Cat3["3. Integraciones Externas"]
        C3["ADMIN_SENDGRID_API_KEY\nFACTURADOR_INTEGRACION_CPSAA_USER\nFACTURADOR_INTEGRACION_CPSAA_PASSWORD\nGOOGLE_MAPS_API_KEY"]
    end

    subgraph Cat4["4. Llaves de Servicio & Firebase"]
        C4["BIZNER_GOOGLE_APPLICATION_CREDENTIALS\nPEDIDOS_FIREBASE_PRIVATE_KEY\nPEDIDOS_FIREBASE_CLIENT_EMAIL"]
    end

    SM --> Cat1 & Cat2 & Cat3 & Cat4
```

### Inyección Segura en Cloud Run
Todos los microservicios consumen los secretos mediante referencias declarativas de variables de entorno montadas directamente por el motor de Cloud Run:

```yaml
# Ejemplo de inyección declarativa en especificación de Cloud Run
env:
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef:
        name: BIZNER_PG_PASSWORD
        version: latest
  - name: APP_KEY
    valueFrom:
      secretKeyRef:
        name: FACTURADOR_APP_KEY
        version: latest
```

:::important Regla de Oro de Seguridad
1. **Ninguna credencial o llave privada** se incluye en repositorios de código fuente ni en las imágenes Docker de Artifact Registry.
2. La versión referenciada es `latest`, lo cual permite rotar secretos en Secret Manager y propagar el cambio mediante un despliegue de nueva revisión o reinicio de contenedor.
:::
