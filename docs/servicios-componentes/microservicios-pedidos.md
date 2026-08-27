---
id: microservicios-pedidos
title: Malla de Microservicios de Pedidos
sidebar_label: Microservicios de Pedidos
description: Detalle de los microservicios satélite que componen la plataforma Bizner Pedidos en Cloud Run.
---

# Malla de Microservicios de Pedidos

El marketplace **Bizner Pedidos** opera bajo un patrón de **arquitectura orientada a microservicios desacoplados**, donde cada dominio de negocio posee su propio contenedor en Cloud Run, su propia base de datos segregada dentro de Cloud SQL Pedidos y dos interfaces de comunicación: **REST HTTP** (para frontend/externos) y **gRPC** (para comunicación interna inter-servicio en el puerto `5000`).

---

## 1. Catálogo de Microservicios Satélite

```mermaid
flowchart LR
    subgraph OrderCore["Orquestador Central"]
        Order["bizner-pedidos-back-order-prd"]
    end

    subgraph Satellites["Microservicios Satélite (Cloud Run gRPC :5000)"]
        Auth["auth-prd\n(JWT & Permisos)"]
        Prod["product-prd\n(Catálogo & Stock)"]
        Cart["cart-prd\n(Carritos Activos)"]
        Cust["customer-prd\n(Clientes & Crédito)"]
        Store["store-prd\n(Almacenes & Sucursales)"]
        Zone["zone-prd\n(Zonas & Polígonos)"]
        Company["company-prd\n(Multi-Tenant Distribuidores)"]
        Mkt["marketing-prd\n(Cupones & Campañas)"]
        Data["common-data-prd\n(Maestros & Ubigeos)"]
        Notif["notification-prd\n(Push & Alertas)"]
        User["user-prd\n(Usuarios & Accesos)"]
    end

    Order <-->|gRPC :5000| Auth
    Order <-->|gRPC :5000| Prod
    Order <-->|gRPC :5000| Cart
    Order <-->|gRPC :5000| Cust
    Order <-->|gRPC :5000| Store
    Order <-->|gRPC :5000| Zone
    Order <-->|gRPC :5000| Company
    Order <-->|gRPC :5000| Mkt
    Order <-->|gRPC :5000| Data
    Order <-->|gRPC :5000| Notif
    Order <-->|gRPC :5000| User
```

---

## 2. Detalle de Fichas de Dominio

### 1. `bizner-pedidos-njs-back-product-prd` (+grpc)
* **Dominio:** Catálogo de productos, SKU, listas de precios, listas mayoristas, stock por tienda.
* **Capacidad:** Interfaz REST (1 vCPU, 2 GB) + Interfaz gRPC (2 vCPU, 4 GB) para consultas de alto volumen en catálogos extensos.
* **Base de Datos:** Base de datos `product` en Cloud SQL Pedidos.

### 2. `bizner-pedidos-njs-back-cart-prd` (+grpc)
* **Dominio:** Persistencia de carritos de compra de ferreterías, cotizaciones guardadas y cálculo temporal de montos.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `cart` en Cloud SQL Pedidos.

### 3. `bizner-pedidos-njs-back-customer-prd` (+grpc)
* **Dominio:** Directorio de clientes ferreteros, líneas de crédito otorgadas por distribuidor, RUC y direcciones fiscales.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `customer` en Cloud SQL Pedidos.

### 4. `bizner-pedidos-njs-back-auth-prd` (+grpc)
* **Dominio:** Autenticación centralizada, generación y validación de tokens JWT, control de sesiones móviles.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `auth` en Cloud SQL Pedidos.

### 5. `bizner-pedidos-njs-back-store-prd` (+grpc)
* **Dominio:** Configuración de tiendas físicas, bodegas de despacho, horarios de atención y stock localizado.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `store` en Cloud SQL Pedidos.

### 6. `bizner-pedidos-njs-back-zone-prd` (+grpc)
* **Dominio:** Delimitación de zonas geográficas de cobertura, polígonos GeoJSON de entrega y costos de flete logístico.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `zone` en Cloud SQL Pedidos + Bucket CDN `bizner-cdn-geojson-backend-prd`.

### 7. `bizner-pedidos-njs-back-company-prd` (+grpc)
* **Dominio:** Gestión de empresas distribuidoras, marcas mayoristas, configuración de pasarelas de pago y políticas comerciales.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `company` en Cloud SQL Pedidos.

### 8. `bizner-pedidos-njs-back-marketing-prd` (+grpc)
* **Dominio:** Motor de promociones, reglas de descuento por volumen, banners publicitarios y cupones.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `marketing` en Cloud SQL Pedidos.

### 9. `bizner-pedidos-njs-back-common-data-prd` (+grpc)
* **Dominio:** Tablas maestras (departamentos, provincias, distritos, tipos de documentos, monedas, impuestos).
* **Capacidad:** 2 vCPU, 4096 MB RAM.
* **Base de Datos:** Base de datos `common` en Cloud SQL Pedidos.

### 10. `bizner-pedidos-njs-back-notification` (+grpc)
* **Dominio:** Enrutamiento de notificaciones móviles push, integración con Firebase Cloud Messaging (FCM) y alertas SMS.
* **Capacidad:** 1 vCPU, 512 MB RAM.
* **Base de Datos:** Base de datos `notification` en Cloud SQL Pedidos.

### 11. `bizner-pedidos-njs-back-user-prd` (+grpc)
* **Dominio:** Gestión de perfiles de usuario, roles de operador, permisos granulares y auditoría de accesos.
* **Capacidad:** 1 vCPU, 2048 MB RAM.
* **Base de Datos:** Base de datos `user` en Cloud SQL Pedidos.
