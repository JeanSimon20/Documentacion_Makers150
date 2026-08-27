---
id: procesos-operativos
title: Procesos Operativos y Mantenimiento
sidebar_label: 11. Procesos Operativos
description: Procedimientos operativos estándar, comandos gcloud para rollback y rotación segura de secretos.
---

# Procesos Operativos y Mantenimiento

Esta sección describe los **Procedimientos Operativos Estándar (SOP)** para tareas de mantenimiento, contingencia y administración de la infraestructura de producción en Google Cloud Platform.

---

## 1. Procedimiento de Rollback Inmediato en Cloud Run

En situaciones donde un nuevo despliegue en producción introduce errores de aplicación o fallas de conectividad, se debe ejecutar un rollback de tráfico hacia la última revisión funcional verificada.

### Paso 1: Listar las revisiones recientes del servicio
Identifica el identificador de la revisión anterior que operaba correctamente:

```bash
gcloud run revisions list \
  --service=bizner-facturador-back-prd \
  --region=us-east1 \
  --project=pe-makers150-prd-bizner-gcp
```

### Paso 2: Redirigir el 100% del tráfico a la revisión previa
Ejecuta la conmutación atómica de tráfico (toma menos de 5 segundos):

```bash
gcloud run services update-traffic bizner-facturador-back-prd \
  --to-revisions=bizner-facturador-back-prd-00056-zx8=100 \
  --region=us-east1 \
  --project=pe-makers150-prd-bizner-gcp
```

### Paso 3: Validar el estado del servicio
Verifica que la asignación de tráfico refleje el 100% en la revisión deseada:

```bash
gcloud run services describe bizner-facturador-back-prd \
  --region=us-east1 \
  --project=pe-makers150-prd-bizner-gcp \
  --format="value(status.traffic)"
```

---

## 2. Procedimiento de Rotación de Secretos en Secret Manager

Cuando una credencial de base de datos, certificado digital o API Key de integración externa debe ser renovada, se debe seguir este flujo sin modificar código ni reconstruir imágenes Docker:

### Paso 1: Añadir una nueva versión del secreto
Agrega el nuevo valor al secreto en Secret Manager:

```bash
echo -n "NUEVO_VALOR_DE_LA_CREDENCIAL" | gcloud secrets versions add NOMBRE_DEL_SECRETO \
  --data-file=- \
  --project=pe-makers150-prd-bizner-gcp
```

### Paso 2: Desplegar una nueva revisión o reiniciar instancias
Como los contenedores Cloud Run leen la etiqueta `latest` de Secret Manager al iniciar, crea una nueva revisión para que los nuevos contenedores carguen el valor actualizado en memoria:

```bash
gcloud run services update bizner-facturador-back-prd \
  --region=us-east1 \
  --project=pe-makers150-prd-bizner-gcp \
  --update-env-vars=LAST_ROTATION_DATE="2026-08-27"
```

### Paso 3: Destruir la versión anterior del secreto (Opcional)
Una vez confirmado que todos los servicios operan con la nueva versión:

```bash
gcloud secrets versions destroy 1 \
  --secret=NOMBRE_DEL_SECRETO \
  --project=pe-makers150-prd-bizner-gcp
```

---

## 3. Procedimiento de Verificación de Conectividad con Cloud SQL

Para diagnosticar la comunicación entre Cloud Run y las instancias de PostgreSQL:

```bash
# Verificar estado de la instancia Core
gcloud sql instances describe pe-makers150-pg-bizner-prd \
  --project=pe-makers150-prd-bizner-gcp \
  --format="value(state,ipAddresses)"

# Verificar estado de la instancia Pedidos HA
gcloud sql instances describe pe-makers150-pg-bizner-pedidos-prd \
  --project=pe-makers150-prd-bizner-gcp \
  --format="value(state,ipAddresses,failoverReplica.name)"
```
