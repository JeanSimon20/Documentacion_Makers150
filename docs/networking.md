---
id: networking
title: Red e Infraestructura de Conectividad
sidebar_label: 7. Networking
description: Cómo fluye el tráfico desde los usuarios hasta los servicios y bases de datos, incluyendo DNS, balanceadores y firewall.
---

# Red e Infraestructura de Conectividad

Esta sección explica cómo se conecta todo: desde que un usuario abre la app hasta que la petición llega al servicio correcto y a la base de datos.

---

## 1. Flujo del Tráfico

```mermaid
flowchart TD
    subgraph Internet["🌐 Internet"]
        User["Usuarios Web / Móviles"]
        PBI["PowerBI"]
    end

    subgraph Perimetro["🛡️ Perímetro de Red"]
        DNS["Cloud DNS: bizner.ai"]
        CDN_LB["Balanceador Global + CDN"]
        Reg_LB["Balanceador Regional\nus-east1"]
    end

    subgraph VPC_Local["🔒 Red Privada"]
        Proxy_Subnet["Subred del Balanceador\n(10.0.0.0/24)"]
        VM_PBI["VM Proxy PowerBI\n(puertos 5432/5433)"]
        VM_DD["VM Datadog"]
        Direct_Egress["Salida directa de contenedores\n(10.142.15.x)"]
    end

    subgraph CloudRun_Layer["☁️ Cloud Run"]
        CR_Services["43 Servicios"]
    end

    subgraph Shared_VPC["🏢 Red Corporativa"]
        SQL_Core[("Cloud SQL Core")]
        SQL_Pedidos[("Cloud SQL Pedidos")]
    end

    User --> DNS
    DNS --> CDN_LB & Reg_LB
    Reg_LB --> Proxy_Subnet --> CR_Services
    CR_Services --> Direct_Egress
    CR_Services -->|Conexión privada| SQL_Core & SQL_Pedidos
    PBI -->|Firewall: allow-pbi| VM_PBI --> SQL_Core & SQL_Pedidos
    VM_DD --> SQL_Core & SQL_Pedidos
```

---

## 2. Componentes Principales

### 🌐 DNS (`bizner.ai`)

El dominio `bizner.ai` apunta a los balanceadores de carga:

| Subdominio | IP | Destino |
| :--- | :--- | :--- |
| `facturador.bizner.ai` | `34.23.203.92` | Balanceador Regional |
| `cuaderno.bizner.ai` | `34.23.203.92` | Balanceador Regional |
| `micuenta.bizner.ai` | `34.23.203.92` | Balanceador Regional |
| `distribuidores.bizner.ai` | `34.23.203.92` | Balanceador Regional |
| `cdn.bizner.ai` | `136.68.127.76` | Balanceador Global + CDN |

### ⚖️ Balanceadores de Carga

- **Regional** (`34.23.203.92`) — Recibe todo el tráfico web y API. Usa certificado SSL de Google (`bizner-cert`) y enruta a los contenedores Cloud Run.

- **Global** (`136.68.127.76`) — Cachea y distribuye archivos estáticos pesados (polígonos GeoJSON) a través de Cloud CDN.

### 🔌 Conexión de Cloud Run a la Red

Los microservicios usan **Direct VPC Egress**, una tecnología moderna que les permite comunicarse con la red privada directamente (sin máquinas intermedias), logrando menor latencia y menor costo.

### 🏢 Red Corporativa (Shared VPC)

El proyecto de Bizner es un *Service Project* conectado a la red central de `pe-makers150-networking-host`. Esto permite que las bases de datos se comuniquen por IPs privadas sin exponerse a internet.

---

## 3. Reglas de Firewall

| Regla | ¿Qué permite? | Origen → Destino |
| :--- | :--- | :--- |
| `allow-pbi-to-cloudsql-proxy` | Conexión de PowerBI a las bases de datos | IPs de PowerBI → VM Proxy (puertos 5432, 5433) |
| `dd-fw-rule` | Administración de la VM de Datadog | IPs corporativas → VM Datadog (SSH puerto 22) |
| `allow-proxy-to-backends` | Tráfico del balanceador a los contenedores | Subred 10.0.0.0/24 → Cloud Run |
