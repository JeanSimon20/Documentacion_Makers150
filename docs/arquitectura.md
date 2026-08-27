---
id: arquitectura
title: Arquitectura Global de Bizner en GCP
sidebar_label: 2. Arquitectura Global
description: Arquitectura de alto nivel, capas de infraestructura y diagrama lógico de extremo a extremo.
---

# Arquitectura Global de Bizner en GCP

Esta sección expone la arquitectura técnica completa del ecosistema **Bizner** en Google Cloud Platform (PRD).

---

## 1. Explicación Sencilla de la Arquitectura

La infraestructura de Bizner fue diseñada bajo los pilares de **escalabilidad elástica, alta disponibilidad, seguridad por capas y costo operativo óptimo en reposo**:

* **Aislamiento perimetral:** Los clientes web y aplicaciones móviles nunca interactúan de manera directa con los servidores de aplicación o bases de datos. Todo el tráfico externo atraviesa balanceadores HTTPS de Google con certificados SSL gestionados y enrutamiento inteligente por DNS.
* **Cómputo Serverless en Contenedores (Cloud Run):** Toda la lógica de negocio (facturación electrónica, catálogo, carritos, autenticación, sucursales) se ejecuta en contenedores empaquetados en Cloud Run. Cuando la demanda aumenta, Cloud Run escala horizontalmente en milisegundos; cuando el tráfico disminuye, escala a cero o a una réplica mínima reservada.
* **Malla de Comunicación gRPC de Alta Velocidad:** Para el procesamiento de compras en Bizner Pedidos, los microservicios se comunican entre sí utilizando el protocolo binario **gRPC sobre HTTP/2** a través del puerto interno `5000`, eliminando el overhead de serialización JSON y garantizando respuestas sub-10ms.
* **Persistencia Robusta y Aislada (PostgreSQL 16):** La información financiera y de pedidos se resguarda en instancias gestionadas de Google Cloud SQL ubicadas en subredes privadas dentro de una Shared VPC corporativa, con replicación regional, failover automático y copias de seguridad continuas (PITR).

---

## 2. Diagrama Lógico de la Arquitectura

```mermaid
flowchart TB
    subgraph Layer_Users["1. Clientes y Canales de Acceso"]
        Web_User["Navegador Web / Clientes"]
        Mobile_App["App Móvil Android / iOS"]
        Admin_User["Operadores y Administradores"]
    end

    subgraph Layer_Edge["2. Capa Perimetral y DNS (Google Cloud)"]
        DNS["Google Cloud DNS\n(bizner.ai)"]
        LB_CDN["Global HTTPS Load Balancer\n(136.68.127.76) - Cloud CDN"]
        LB_Regional["Regional HTTPS Load Balancer\n(34.23.203.92) - us-east1\nCert: bizner-cert"]
    end

    subgraph Layer_Compute["3. Capa de Cómputo Serverless (Cloud Run - us-east1)"]
        subgraph Frontends["Frontend Single Page Applications"]
            FE_Cuaderno["bizner-cuaderno-front-prd"]
            FE_Facturador["bizner-facturador-front-prd"]
            FE_Integrador["bizner-integrador-front-prd"]
            FE_Pedidos["bizner-pedidos-ferreteria-front-prd"]
        end

        subgraph Core_APIs["Core Microservices (REST HTTP & Sockets)"]
            BE_Facturador["bizner-facturador-back-prd"]
            BE_Cuaderno["bizner-cuaderno-back-prd"]
            BE_Admin["bizner-admin-back-prd"]
            BE_Integrador["bizner-integrador-back-prd"]
            BE_Sockets["bizner-sockets-back-prd (WebSockets)"]
        end

        subgraph Pedidos_Mesh["Pedidos Microservices Mesh (gRPC Inter-service :5000)"]
            MS_Order["bizner-pedidos-njs-back-order-prd\n(8 GB RAM - minScale 1)"]
            MS_Product["bizner-pedidos-njs-back-product-prd (+grpc)"]
            MS_Cart["bizner-pedidos-njs-back-cart-prd (+grpc)"]
            MS_Customer["bizner-pedidos-njs-back-customer-prd (+grpc)"]
            MS_Auth["bizner-pedidos-njs-back-auth-prd (+grpc)"]
            MS_Other_MS["Otros 7 Microservicios gRPC\n(Zone, Store, Company, Mkt, etc.)"]
        end

        subgraph Automation_Compute["Automatización & Procesos Batch"]
            N8N["n8n-bizner (Workflow Engine)"]
            Job_RUC["Cloud Run Job: bizner-padron-ruc-prd"]
            CF_Email["Cloud Function: ext-firestore-send-email"]
        end
    end

    subgraph Layer_Data["4. Capa de Persistencia y Almacenamiento (us-east1)"]
        subgraph CloudSQL_Instances["Google Cloud SQL (PostgreSQL 16)"]
            SQL_Core[("pe-makers150-pg-bizner-prd\n(Tier: 4 vCPU, 16GB RAM - Zonal)\nDBs: db_bizner_biller, admin, book")]
            SQL_Pedidos[("pe-makers150-pg-bizner-pedidos-prd\n(Tier: 4 vCPU, 16GB RAM - Regional HA)\n14 DBs: order, product, cart, auth, n8n...")]
        end

        subgraph GCS_Buckets["Cloud Storage (GCS)"]
            GCS_Private[("bizner-bucket-private-prd\n(XMLs, PDFs, Facturas SUNAT)")]
            GCS_Public[("bizner-bucket-public-prd\n(Assets e Imágenes)")]
            GCS_CDN[("bizner-cdn-geojson-backend-prd\n(Polígonos GeoJSON)")]
            GCS_Backups[("makers-db-backups-prd\n(Respaldos Dumps SQL)")]
        end

        subgraph NoSQL_DB["NoSQL / Mensajería"]
            Firestore[("Cloud Firestore:\nbizner-mail-sender-prd")]
        end
    end

    subgraph Layer_Security_SRE["5. Seguridad, Gestión y Observabilidad"]
        SecretMgr["Secret Manager\n(45+ Secretos Cifrados)"]
        Scheduler["Cloud Scheduler\n(10 Tareas Cron de Negocio)"]
        VM_PBI["VM: vm-cloudsql-proxy-pbi\n(Túnel Cloud SQL para PowerBI)"]
        VM_DD["VM: datadog-dbm\n(Agente Datadog DBM)"]
        Monitoring["Cloud Monitoring\n(Dashboard BIZNER - GENERAL / 45+ Alertas)"]
    end

    subgraph Layer_External["6. Integraciones Externas"]
        SUNAT["SUNAT (Facturación Electrónica)"]
        CPSAA["CPSAA API (Consulta DNI/RUC)"]
        SendGrid["SendGrid (Envío Emails)"]
        PowerBI_Service["PowerBI Desktop / Service"]
        Datadog_SaaS["Datadog SaaS Platform"]
        Slack_Channels["Slack: #alertas-devops / #developers"]
    end

    %% Relaciones de Flujo
    Web_User & Mobile_App & Admin_User --> DNS
    DNS --> LB_CDN & LB_Regional
    LB_CDN --> GCS_CDN
    LB_Regional --> Frontends

    Frontends --> Core_APIs & MS_Order

    Core_APIs --> SQL_Core
    BE_Facturador --> GCS_Private & SUNAT
    BE_Integrador --> CPSAA
    BE_Admin --> SendGrid

    MS_Order <-->|gRPC :5000 Mesh| MS_Product & MS_Cart & MS_Customer & MS_Auth & MS_Other_MS
    MS_Order --> SQL_Pedidos
    MS_Other_MS --> SQL_Pedidos
    MS_Other_MS --> Firestore --> CF_Email --> SendGrid

    N8N --> SQL_Pedidos
    Job_RUC --> SQL_Core

    Scheduler --> BE_Facturador & BE_Integrador & BE_Admin & Job_RUC & SQL_Core

    PowerBI_Service --> VM_PBI --> SQL_Core & SQL_Pedidos
    VM_DD --> SQL_Core & SQL_Pedidos --> Datadog_SaaS

    Core_APIs -.-> SecretMgr
    Pedidos_Mesh -.-> SecretMgr

    Monitoring --> Slack_Channels
```

---

## 3. Descripción de las 6 Capas de la Solución

### 1. Capa de Clientes y Canales de Acceso
Canales omnicanal que consumen los servicios de Bizner:
* **Aplicaciones Web SPA:** Facturador Web, Libreta de Clientes (*Cuaderno*), Portal de Mi Cuenta y Panel de Distribuidores.
* **Aplicaciones Móviles:** Aplicación de compras para dueños de ferreterías y comercios minoristas.
* **Operadores Internos:** Personal administrativo y de soporte con acceso restringido.

### 2. Capa Perimetral y DNS
* **Google Cloud DNS:** Administra la zona autoritativa `bizner.ai`.
* **Regional HTTPS Load Balancer (`34.23.203.92`):** Distribuye el tráfico web y API hacia Serverless NEGs en `us-east1` con certificados TLS gestionados.
* **Global HTTPS Load Balancer (`136.68.127.76`) con Cloud CDN:** Cachea estáticos pesados como polígonos GeoJSON de cobertura geográfica.

### 3. Capa de Cómputo Serverless
* **Frontends SPA:** Desplegados en Cloud Run con balanceo por Serverless NEGs.
* **Core APIs (REST HTTP):** Facturador, Cuaderno, Admin, Integrador y WebSockets en tiempo real.
* **Malla de Pedidos (gRPC Mesh):** 12 microservicios interconectados mediante llamadas binarias gRPC en el puerto `5000`.
* **Automatización y Batch:** Motor de flujos `n8n`, Cloud Run Jobs para sincronización masiva de RUCs de SUNAT y Cloud Functions Gen 2 para emails asíncronos.

### 4. Capa de Persistencia y Almacenamiento
* **Cloud SQL Core (`pe-makers150-pg-bizner-prd`):** PostgreSQL 16 (4 vCPU, 16 GB RAM) para facturación y suscripciones.
* **Cloud SQL Pedidos (`pe-makers150-pg-bizner-pedidos-prd`):** PostgreSQL 16 (4 vCPU, 16 GB RAM) con **Alta Disponibilidad Regional (HA)** y PITR activo.
* **Cloud Storage (GCS):** Buckets privados para XMLs/PDFs tributarios y backups, buckets públicos para catálogo y GeoJSON con CDN.
* **Cloud Firestore:** Almacén NoSQL para colas reactivas de envío de correos.

### 5. Capa de Seguridad, Operaciones y SRE
* **Secret Manager:** Más de 45 secretos inyectados dinámicamente en tiempo de ejecución.
* **Cloud Scheduler:** Orquestación cron de procesos de negocio.
* **VMs Dedicadas:** Host de monitoreo Datadog DBM y túnel proxy seguro para reportes en PowerBI.
* **Cloud Operations Suite:** Dashboard centralizado `BIZNER - GENERAL` y 45+ políticas de alerta escalonadas.

### 6. Capa de Integraciones Externas
Conexión con entidades tributarias (**SUNAT**), validación de identidad (**CPSAA / RENIEC**), pasarelas de correo (**SendGrid**), herramientas analíticas (**PowerBI**), observabilidad (**Datadog SaaS**) y canales de notificación (**Slack**).
