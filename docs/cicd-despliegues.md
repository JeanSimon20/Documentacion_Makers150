---
id: cicd-despliegues
title: CI/CD, Automatización y Despliegues
sidebar_label: 8. CI/CD y Despliegues
description: Pipeline de entrega continua con Azure DevOps, Artifact Registry y despliegues Blue/Green atómicos en Cloud Run.
---

# CI/CD, Automatización y Despliegues

La entrega y actualización de software en Bizner sigue un proceso de **Integración y Despliegue Continuo (CI/CD)** automatizado a través de Azure DevOps Pipelines y Google Cloud Run.

---

## 1. Diagrama de Secuencia del Pipeline de Despliegue

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Desarrollador
    participant AzPipe as Azure DevOps Pipeline
    participant AR as Artifact Registry (us-east1)
    participant CR as Google Cloud Run (us-east1)
    participant SecMgr as Secret Manager

    Dev->>AzPipe: Git Push a branch productiva
    Note over AzPipe: Compila código, ejecuta tests y genera imagen Docker
    AzPipe->>AR: Docker Push con SA: link-bizner-azdeploy-prd
    Note over AR: Almacena imagen con tag incremental (:88XX) y Digest SHA-256
    AzPipe->>CR: gcloud run deploy --image=[Image@SHA]
    Note over CR: Crea Nueva Revisión (ej. ...-00057-csb)<br/>Inyecta secretos desde Secret Manager
    CR->>CR: Startup Probes & Healthcheck
    CR->>CR: Conmuta 100% del Tráfico a la nueva revisión
    Note over Dev,CR: Despliegue completado con CERO tiempo de inactividad
```

---

## 2. Características del Modelo de Despliegue

### 1. Inmutabilidad de Artefactos
* Toda imagen construida se etiqueta en **Artifact Registry** (`bizner-docker-registry-prd`) con un tag incremental (ej. `:8842`) y queda fijada por su hash criptográfico inmutable `SHA-256`.
* Cloud Run despliega apuntando a dicho hash exacto, impidiendo discrepancias entre el entorno compilado y el ejecutado.

### 2. Despliegue Blue/Green Atómico (Zero-Downtime)
* Cloud Run aprovisiona los nuevos contenedores en paralelo a la revisión existente.
* Los contenedores nuevos ejecutan las pruebas de inicio (*startup probes*) y establecen la conexión con Cloud SQL y Secret Manager.
* Una vez que la nueva revisión responde satisfactoriamente al health check HTTP, Google Cloud conmuta de forma atómica el 100% del tráfico hacia ella, apagando ordenadamente los contenedores viejos.

### 3. Identidad de Despliegue con Mínimo Privilegio
* El pipeline se autentica mediante la Service Account `link-bizner-azdeploy-prd@pe-makers150-prd-bizner-gcp.iam.gserviceaccount.com`.
* Esta identidad **no tiene acceso a datos de producción ni permisos de lectura en Secret Manager**, garantizando que un compromiso en la plataforma de CI/CD no comprometa la información de los clientes.

---

## 3. Estrategia de Rollback Inmediato

En caso de detectarse anomalías o degradación en producción inmediatamente posterior a un despliegue, el tráfico puede ser retornado a la revisión estable previa en **menos de 5 segundos**, sin necesidad de reconstruir imágenes:

```bash
# Ejemplo: Rollback inmediato del servicio Facturador a la revisión anterior
gcloud run services update-traffic bizner-facturador-back-prd \
  --to-revisions=bizner-facturador-back-prd-00056-zx8=100 \
  --region=us-east1
```

:::tip Verificación de Revisiones
Para listar el historial de revisiones y los porcentajes actuales de tráfico de cualquier servicio:
```bash
gcloud run revisions list --service=<NOMBRE_SERVICIO> --region=us-east1
```
:::
