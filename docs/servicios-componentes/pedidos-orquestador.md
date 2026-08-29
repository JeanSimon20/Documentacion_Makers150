---
id: pedidos-orquestador
title: Orquestador de Pedidos
sidebar_label: Orquestador de Pedidos
description: El servicio central que coordina todas las compras en el marketplace de Bizner Pedidos.
---

# Orquestador de Pedidos

El **Orquestador** es el servicio central del marketplace de Bizner Pedidos. Cuando alguien hace una compra, este servicio se encarga de coordinar todo: validar la identidad, verificar stock, revisar crédito, registrar la orden y enviar la confirmación.

---

## 1. Datos del Servicio

| Dato | Valor |
| :--- | :--- |
| **Nombre** | `bizner-pedidos-njs-back-order-prd` |
| **Tipo** | Cloud Run (contenedor serverless) |
| **Lenguaje** | Node.js (REST + gRPC) |
| **Región** | `us-east1` |
| **Recursos** | **2 vCPU / 8 GB RAM** (el más potente de la plataforma) |
| **Instancias** | Mínimo 1 siempre activa, máximo 8 |
| **Seguridad** | reCAPTCHA Enterprise contra bots |

:::note ¿Por qué siempre hay 1 instancia activa?
Para eliminar el "cold start" — que la primera petición no tenga que esperar a que se levante un contenedor desde cero.
:::

---

## 2. Flujo de una Compra

```mermaid
sequenceDiagram
    autonumber
    actor Comprador as Ferretero (App/Web)
    participant Order as Orquestador
    participant Auth as Autenticación
    participant Prod as Productos
    participant Cust as Clientes
    participant DB as Base de Datos
    participant FS as Cola de Correos

    Comprador->>Order: Solicita checkout
    Order->>Auth: ¿Token válido?
    Auth-->>Order: Sí, usuario verificado
    
    par Validación en paralelo
        Order->>Prod: ¿Hay stock suficiente?
        Prod-->>Order: Stock reservado ✅
        Order->>Cust: ¿Tiene crédito aprobado?
        Cust-->>Order: Crédito OK ✅
    end

    Order->>DB: Registra la orden
    Order->>FS: Encola correo de confirmación
    Note over FS: Se dispara el envío automático
    Order-->>Comprador: Pedido confirmado 🎉
```

---

## 3. Servicios con los que se Comunica

El orquestador consulta en tiempo real a **11 microservicios** usando gRPC:

| Servicio | ¿Qué consulta? |
| :--- | :--- |
| 🔑 **Autenticación** | Verifica identidad y permisos del usuario |
| 📦 **Productos** | Precios, stock y unidades de embalaje |
| 🛒 **Carritos** | Persiste y limpia carritos activos |
| 👤 **Clientes** | Datos fiscales, RUC y líneas de crédito |
| 🏪 **Sucursales** | Tienda despachadora y tiempos de entrega |
| 📍 **Zonas** | Polígonos de reparto y cálculo de fletes |
| 🏢 **Empresas** | Datos de la empresa distribuidora |
| 🎯 **Marketing** | Cupones y promociones activas |
| 📋 **Datos maestros** | Monedas, ubigeos y parámetros |
| 🔔 **Notificaciones** | Alertas push móviles |
| 👥 **Usuarios** | Auditoría de operadores |

---

## 4. Almacenamiento

- **Base de datos:** `order` en la instancia de Cloud SQL Pedidos (Alta Disponibilidad)
- **Caché:** Redis para acelerar consultas frecuentes y manejar concurrencia
- **Cola de correos:** Firestore para desacoplar el envío de emails transaccionales
