---
id: pedidos-orquestador
title: Orquestador de Pedidos B2B/B2C
sidebar_label: Orquestador de Pedidos
description: Ficha técnica del microservicio orquestador central de compras y pedidos en Cloud Run.
---

# Módulo Orquestador de Pedidos (`bizner-pedidos-njs-back-order-prd`)

El microservicio `bizner-pedidos-njs-back-order-prd` es el orquestador principal del marketplace de Bizner Pedidos. Es responsable de procesar los flujos de compra, coordinar la validación distribuida con la malla de microservicios gRPC, registrar la transacción contable y disparar los eventos de notificación.

---

## 1. Ficha Técnica

* **Nombre del Servicio:** `bizner-pedidos-njs-back-order-prd`
* **Tipo de Cómputo:** Google Cloud Run (Serverless Container)
* **Plataforma / Runtime:** Node.js (REST HTTP API + gRPC Client)
* **Región:** `us-east1`
* **Dimensionamiento:** **2.0 vCPU / 8192 MB (8 GB) RAM**
* **Política de Instancias:** `minScale: 1` (instancia en caliente permanente para eliminar cold starts), `maxScale: 8`
* **Protección Perimetral:** Google reCAPTCHA Enterprise integrado contra ataques de bots en compras masivas
* **Revisión Productiva Activa:** `bizner-pedidos-njs-back-order-prd-00054-p98`

---

## 2. Flujo de Orquestación de una Compra

```mermaid
sequenceDiagram
    autonumber
    actor Comprador as Dueño Ferretería (App/Web)
    participant OrderMS as bizner-pedidos-back-order-prd
    participant AuthMS as Auth Service (gRPC :5000)
    participant ProdMS as Product Service (gRPC :5000)
    participant CustMS as Customer Service (gRPC :5000)
    participant DB as Cloud SQL Pedidos HA (order)
    participant FS as Cloud Firestore (Mail Queue)

    Comprador->>OrderMS: POST /api/v1/orders/checkout
    OrderMS->>AuthMS: Validar Token JWT (gRPC)
    AuthMS-->>OrderMS: Token Válido (Tenant & User ID)
    
    par Validación Paralela de Stock y Crédito
        OrderMS->>ProdMS: Verificar stock y reservar ítems (gRPC)
        ProdMS-->>OrderMS: Stock reservado con éxito
        OrderMS->>CustMS: Validar límites de crédito y estado fiscal (gRPC)
        CustMS-->>OrderMS: Crédito aprobado
    end

    OrderMS->>DB: Registrar orden y detalle en tabla `order` (PostgreSQL)
    OrderMS->>FS: Insertar documento en `bizner-mail-sender-prd`
    Note over FS: Dispara Cloud Function de notificación
    OrderMS-->>Comprador: 201 Created (Order ID confirmada)
```

---

## 3. Malla de Clientes gRPC Conectados

El servicio interactúa en tiempo real con 11 endpoints gRPC desplegados internamente en Cloud Run:

| Endpoint gRPC Interno | Puerto | Función Consultada |
| :--- | :--- | :--- |
| `bizner-pedidos-njs-back-auth-prd-grpc-...:5000` | `5000` | Verificación de claims y roles de usuario. |
| `bizner-pedidos-njs-back-product-prd-grpc-...:5000` | `5000` | Precios, unidades de embalaje y stock disponible. |
| `bizner-pedidos-njs-back-cart-prd-grpc-...:5000` | `5000` | Persistencia y limpieza de carritos activos. |
| `bizner-pedidos-njs-back-customer-prd-grpc-...:5000` | `5000` | Datos de cliente, líneas de crédito y RUC. |
| `bizner-pedidos-njs-back-store-prd-grpc-...:5000` | `5000` | Sucursal despachadora y tiempos de entrega. |
| `bizner-pedidos-njs-back-zone-prd-grpc-...:5000` | `5000` | Polígonos de reparto y cálculo de fletes. |
| `bizner-pedidos-njs-back-company-prd-grpc-...:5000` | `5000` | Datos de la empresa distribuidora. |
| `bizner-pedidos-njs-back-marketing-prd-grpc-...:5000` | `5000` | Cupones de descuento y promociones activas. |
| `bizner-pedidos-njs-back-common-data-prd-grpc-...:5000` | `5000` | Parámetros maestros de moneda y ubigeos. |
| `bizner-pedidos-njs-back-notification-grpc-...:5000` | `5000` | Emisión de alertas push móviles. |
| `bizner-pedidos-njs-back-user-prd-grpc-...:5000` | `5000` | Auditoría de usuarios operadores. |

---

## 4. Persistencia y Caché

* **Base de Datos Principal:** Instancia `pe-makers150-pg-bizner-pedidos-prd`, base de datos `order`.
* **Caché en Memoria:** Conexión a Redis (`PEDIDOS_REDIS_HOST:6379`) para aceleración de catálogos frecuentes y locks de concurrencia.
* **Cola NoSQL:** Escribe en `bizner-mail-sender-prd` en Cloud Firestore para desacoplar el envío de correos transaccionales.
