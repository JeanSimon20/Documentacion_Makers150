---
id: microservicios-pedidos
title: Microservicios de Pedidos
sidebar_label: Microservicios de Pedidos
description: Los 11 microservicios especializados que forman la plataforma de compras de Bizner Pedidos.
---

# Microservicios de Pedidos

El marketplace de **Bizner Pedidos** está compuesto por **11 microservicios especializados**, cada uno responsable de un área de negocio. Todos se comunican entre sí usando gRPC (un protocolo binario ultrarrápido) y cada uno tiene su propia base de datos aislada.

---

## 1. Vista General

```mermaid
flowchart LR
    subgraph OrderCore["🎯 Orquestador"]
        Order["order-prd"]
    end

    subgraph Satellites["🛰️ Microservicios Especializados"]
        Auth["🔑 Autenticación"]
        Prod["📦 Productos"]
        Cart["🛒 Carritos"]
        Cust["👤 Clientes"]
        Store["🏪 Sucursales"]
        Zone["📍 Zonas"]
        Company["🏢 Empresas"]
        Mkt["🎯 Marketing"]
        Data["📋 Datos Maestros"]
        Notif["🔔 Notificaciones"]
        User["👥 Usuarios"]
    end

    Order <-->|gRPC| Auth
    Order <-->|gRPC| Prod
    Order <-->|gRPC| Cart
    Order <-->|gRPC| Cust
    Order <-->|gRPC| Store
    Order <-->|gRPC| Zone
    Order <-->|gRPC| Company
    Order <-->|gRPC| Mkt
    Order <-->|gRPC| Data
    Order <-->|gRPC| Notif
    Order <-->|gRPC| User
```

---

## 2. Detalle de Cada Servicio

### 📦 Productos
**¿Qué hace?** Administra el catálogo de productos, SKU, listas de precios, stock por tienda y precios mayoristas.

- **Recursos:** REST (1 vCPU / 2 GB) + gRPC (2 vCPU / 4 GB) para consultas masivas
- **Base de datos:** `product`

---

### 🛒 Carritos
**¿Qué hace?** Persiste los carritos de compra de las ferreterías, guarda cotizaciones y calcula montos temporales.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `cart`

---

### 👤 Clientes
**¿Qué hace?** Directorio de ferreterías clientes, líneas de crédito otorgadas por distribuidor, RUC y direcciones fiscales.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `customer`

---

### 🔑 Autenticación
**¿Qué hace?** Genera y valida tokens JWT, controla sesiones móviles y gestiona permisos.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `auth`

---

### 🏪 Sucursales
**¿Qué hace?** Configura tiendas físicas, bodegas de despacho, horarios de atención y stock por ubicación.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `store`

---

### 📍 Zonas de Reparto
**¿Qué hace?** Define las zonas geográficas de cobertura con polígonos GeoJSON y calcula costos de flete.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `zone` + Bucket CDN para mapas

---

### 🏢 Empresas
**¿Qué hace?** Gestión de distribuidoras, marcas mayoristas, pasarelas de pago y políticas comerciales.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `company`

---

### 🎯 Marketing
**¿Qué hace?** Motor de promociones, reglas de descuento por volumen, banners publicitarios y cupones.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `marketing`

---

### 📋 Datos Maestros
**¿Qué hace?** Tablas comunes: departamentos, provincias, distritos, tipos de documentos, monedas e impuestos.

- **Recursos:** 2 vCPU / 4 GB
- **Base de datos:** `common`

---

### 🔔 Notificaciones
**¿Qué hace?** Envía alertas push a las apps móviles a través de Firebase Cloud Messaging (FCM).

- **Recursos:** 1 vCPU / 512 MB
- **Base de datos:** `notification`

---

### 👥 Usuarios
**¿Qué hace?** Gestiona perfiles de usuario, roles de operador, permisos granulares y auditoría de accesos.

- **Recursos:** 1 vCPU / 2 GB
- **Base de datos:** `user`
