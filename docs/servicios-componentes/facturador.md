---
id: facturador
title: Facturación Electrónica SUNAT
sidebar_label: Facturador Electrónico
description: Ficha técnica del microservicio de facturación electrónica y cumplimiento tributario con SUNAT.
---

# Módulo de Facturación Electrónica (`bizner-facturador-back-prd`)

El microservicio `bizner-facturador-back-prd` es el núcleo de procesamiento tributario de Bizner. Gestiona el ciclo de vida completo de comprobantes de pago electrónicos (facturas, boletas, notas de crédito y débito, guías de remisión) homologados ante la **SUNAT** (Superintendencia Nacional de Aduanas y de Administración Tributaria del Perú).

---

## 1. Ficha Técnica

* **Nombre del Servicio:** `bizner-facturador-back-prd`
* **Tipo de Cómputo:** Google Cloud Run (Serverless Container)
* **Plataforma / Runtime:** Node.js (REST HTTP API)
* **Región:** `us-east1`
* **Dimensionamiento:** 1.0 vCPU / 2048 MB RAM
* **Escalamiento:** Mínimo 0 instancias, escalado automático por concurrencia
* **Revisión Productiva Activa:** `bizner-facturador-back-prd-00057-csb`

---

## 2. Flujo Operativo y Ciclo de Vida

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Frontend / ERP Cliente
    participant LB as Regional Load Balancer
    participant Facturador as bizner-facturador-back-prd
    participant GCS as Bucket GCS Private
    participant SQL as Cloud SQL Core (db_bizner_biller)
    participant SUNAT as SUNAT Web Services

    Cliente->>LB: POST /api/v1/invoices (Comprobante)
    LB->>Facturador: Reenvío a NEG bizner-facturador-api
    Facturador->>Facturador: Validación fiscal e IGV (UBL 2.1)
    Facturador->>Facturador: Firma digital con Certificado (.pfx / .pem)
    Facturador->>GCS: Guarda XML firmado y PDF generado
    Facturador->>SUNAT: Envío síncrono/asíncrono SOAP
    SUNAT-->>Facturador: Constancia de Recepción (CDR)
    Facturador->>SQL: Actualiza estado en db_bizner_biller_prd
    Facturador-->>Cliente: Respuesta con estado de aceptación y CDR
```

---

## 3. Configuración de Infraestructura y Conectividad

### Conexión a Base de Datos
* Conexión segura mediante Unix Socket local administrado:  
  `/cloudsql/pe-makers150-prd-bizner-gcp:us-east1:pe-makers150-pg-bizner-prd`
* Base de datos objetivo: `db_bizner_biller_prd`
* Usuario de aplicación: `appadm_user_bizner_prd`

### Conectividad de Red
* **Entrada (Ingress):** Tráfico externo filtrado a través del Regional HTTPS Load Balancer (`34.23.203.92`) mediante Serverless Network Endpoint Group (NEG) `bizner-facturador-api`.
* **Salida (Egress):** Direct VPC Egress hacia la red `default` (rango `10.142.0.0/20`), garantizando acceso directo a la Shared VPC corporativa sin gateways intermedios.

---

## 4. Gobernanza de Secretos (Secret Manager)

El microservicio consume las siguientes claves criptográficas y credenciales inyectadas dinámicamente:

| Variable de Entorno | Secreto en Secret Manager | Propósito |
| :--- | :--- | :--- |
| `APP_KEY` | `FACTURADOR_APP_KEY` | Llave simétrica de cifrado de tokens de sesión interna. |
| `CPSAA_USER` | `FACTURADOR_INTEGRACION_CPSAA_USER` | Usuario de autenticación API CPSAA (DNI / RUC). |
| `CPSAA_PASSWORD` | `FACTURADOR_INTEGRACION_CPSAA_PASSWORD` | Contraseña API CPSAA. |
| `PG_PASSWORD` | `BIZNER_PG_PASSWORD` | Credencial de autenticación contra Cloud SQL Core. |

:::warning Cumplimiento de Seguridad
Ningún certificado digital o secreto de conexión reside en el código fuente. La identidad de ejecución `483597276141-compute@developer.gserviceaccount.com` dispone del rol `roles/secretmanager.secretAccessor` para lectura en memoria al momento del arranque.
:::
