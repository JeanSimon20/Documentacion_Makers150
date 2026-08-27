---
id: glosario
title: Glosario de Términos Técnicos
sidebar_label: 14. Glosario
description: Definiciones claras de los conceptos cloud, arquitectónicos y operativos utilizados en la plataforma Bizner.
---

# Glosario de Términos Técnicos

Este glosario proporciona definiciones concisas para facilitar la comprensión de la arquitectura y la infraestructura de Bizner en Google Cloud Platform a perfiles técnicos y de negocio.

---

### Cloud Run
Servicio de cómputo serverless totalmente gestionado por Google Cloud que ejecuta contenedores HTTP/gRPC. Escala de 0 a N instancias automáticamente según la demanda y solo factura por los recursos consumidos durante el procesamiento de solicitudes.

### Cloud SQL
Servicio de bases de datos relacionales administrado por Google Cloud compatible con PostgreSQL, MySQL y SQL Server. Proporciona parches automáticos de seguridad, replicación, respaldos continuos y alta disponibilidad.

### Direct VPC Egress
Tecnología moderna de red de Cloud Run que permite a los contenedores enviar tráfico directamente a una red de nube privada virtual (VPC) utilizando IPs internas sin necesidad de aprovisionar ni pagar por máquinas virtuales intermedias (*Serverless VPC Access Connectors*).

### gRPC (Google Remote Procedure Call)
Protocolo de comunicación entre procesos y microservicios de alto rendimiento basado en HTTP/2 y serialización binaria con *Protocol Buffers*. En Bizner se utiliza en el puerto interno `5000` para comunicación ultrarrápida entre microservicios de pedidos.

### Point-in-Time Recovery (PITR)
Capacidad de recuperación ante desastres en bases de datos que utiliza registros continuos de transacciones (Write-Ahead Logs) para restaurar el estado exacto de los datos a cualquier segundo específico del pasado.

### Regional HA (High Availability)
Configuración de resiliencia en Cloud SQL donde una base de datos cuenta con una instancia primaria activa en una zona geográfica y una réplica en espera (*standby*) sincronizada en otra zona distinta dentro de la misma región. Si la zona primaria falla, se realiza una conmutación automática (*failover*) sin pérdida de transacciones.

### Secret Manager
Servicio centralizado y seguro de Google Cloud diseñado para almacenar, rotar, auditar y gestionar el acceso a contraseñas, tokens de API, certificados y llaves privadas mediante cifrado en reposo y en tránsito.

### Serverless NEG (Network Endpoint Group)
Objeto de configuración de red en Google Cloud que permite a un balanceador de carga HTTP(S) externo enrutar peticiones directamente a servicios serverless como Cloud Run o Cloud Functions.

### Shared VPC
Patrón arquitectónico corporativo de Google Cloud donde una organización centraliza la administración de redes en un proyecto "Host" y comparte subredes privadas con múltiples proyectos "Service" (como `pe-makers150-prd-bizner-gcp`), asegurando aislamiento y control perimetral.

### UBL 2.1 (Universal Business Language)
Estándar internacional en formato XML utilizado por la SUNAT en Perú para la estructuración electrónica de comprobantes de pago como facturas, boletas y notas de crédito.
