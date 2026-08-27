---
id: networking
title: Networking e Infraestructura de Red
sidebar_label: 7. Networking
description: Topología de red, Shared VPC, Direct VPC Egress, Load Balancers y políticas de firewall.
---

# Networking e Infraestructura de Red

La arquitectura de red de Bizner en GCP combina la conectividad privada de **Shared VPC** con la capacidad de salida directa de contenedores (**Direct VPC Egress**) y balanceo de carga perimetral gestionado.

---

## 1. Diagrama de Flujo de Red

```mermaid
flowchart TD
    subgraph Internet["Internet Pública"]
        User["Usuarios Web / Móviles"]
        PBI["PowerBI Service"]
    end

    subgraph Perimetro["Perímetro de Red GCP"]
        DNS["Cloud DNS: bizner.ai"]
        CDN_LB["Global HTTPS LB (136.68.127.76) - Cloud CDN"]
        Reg_LB["Regional HTTPS LB (34.23.203.92) - us-east1"]
    end

    subgraph VPC_Local["VPC Network: default (us-east1)"]
        Proxy_Subnet["Proxy Subnet: subred-lb-bizner-prd\n(10.0.0.0/24 - REGIONAL_MANAGED_PROXY)"]
        Compute_Subnet["Compute Subnet: default\n(10.142.0.0/20)"]
        VM_PBI["VM: vm-cloudsql-proxy-pbi (10.142.0.66)\nIP Pública: 34.24.154.251 (Puertos 5432/5433)"]
        VM_DD["VM: datadog-dbm (10.142.0.80)"]
        Direct_Egress["Direct VPC Egress IPs (10.142.15.x)"]
    end

    subgraph CloudRun_Layer["Cloud Run (Serverless)"]
        CR_Services["43 Servicios Cloud Run\n(Frontends, Core APIs, Pedidos gRPC Mesh)"]
    end

    subgraph Shared_VPC["Shared VPC Host: pe-makers150-networking-host"]
        SQL_Core[("Cloud SQL Core\n(PostgreSQL 16)")]
        SQL_Pedidos[("Cloud SQL Pedidos HA\n(PostgreSQL 16)")]
    end

    User --> DNS
    DNS --> CDN_LB & Reg_LB
    Reg_LB --> Proxy_Subnet --> CR_Services
    CR_Services --> Direct_Egress --> Compute_Subnet
    CR_Services -->|Unix Socket / Túnel IAM| SQL_Core & SQL_Pedidos
    PBI -->|FW: allow-pbi-to-cloudsql-proxy| VM_PBI --> SQL_Core & SQL_Pedidos
    VM_DD --> SQL_Core & SQL_Pedidos
```

---

## 2. Componentes de Red Detallados

### 1. Google Cloud DNS (`bizner-prd-zone`)
Zona DNS pública autoritativa para el dominio `bizner.ai`:
* `facturador.bizner.ai` → `34.23.203.92` (Regional Load Balancer)
* `cuaderno.bizner.ai` → `34.23.203.92` (Regional Load Balancer)
* `micuenta.bizner.ai` → `34.23.203.92` (Regional Load Balancer)
* `distribuidores.bizner.ai` → `34.23.203.92` (Regional Load Balancer)
* `cdn.bizner.ai` → `136.68.127.76` (Global Load Balancer con Cloud CDN)

### 2. Balanceadores de Carga HTTPS
* **Regional HTTPS Load Balancer (`34.23.203.92` en `us-east1`):**
  * Certificado TLS gestionado por Google: `bizner-cert`.
  * Ruteo basado en Serverless Network Endpoint Groups (NEGs) apuntando a los contenedores Cloud Run.
* **Global HTTPS Load Balancer (`136.68.127.76`):**
  * Backend Bucket conectado a `bizner-cdn-geojson-backend-prd`.
  * Aceleración y caché distribuida de polígonos GeoJSON de zonificación mediante Cloud CDN.

### 3. Subred Proxy-Only (`subred-lb-bizner-prd`)
* **Rango CIDR:** `10.0.0.0/24` en `us-east1`.
* **Propósito:** Requerida por la arquitectura de Google Cloud para los balanceadores Envoy regionales administrados (`REGIONAL_MANAGED_PROXY`), encargada de inyectar el tráfico hacia los Serverless NEGs.

### 4. Direct VPC Egress de Cloud Run
* Los microservicios Cloud Run no utilizan Serverless VPC Access Connectors basados en VMs intermedias (arquitectura antigua).
* Utilizan **Direct VPC Egress**, asignando dinámicamente direcciones IP del rango `10.142.15.x` directamente a los contenedores, logrando **menor latencia, mayor rendimiento de red y menor costo**.

### 5. Shared VPC (`pe-makers150-vpc-network-host`)
* El proyecto `pe-makers150-prd-bizner-gcp` opera como un **Service Project** conectado a la red central del proyecto host `pe-makers150-networking-host`.
* Esto permite que las instancias de Cloud SQL y servicios internos se comuniquen mediante direcciones IP RFC 1918 privadas sin exponerse a internet.

---

## 3. Reglas de Firewall Clave

| Regla de Firewall | Dirección | Rango de Origen | Protocolo / Puerto | Destino | Propósito |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `allow-pbi-to-cloudsql-proxy` | Ingress | IPs de PowerBI Service | TCP `5432`, `5433` | VM `vm-cloudsql-proxy-pbi` | Túnel analítico seguro hacia Cloud SQL. |
| `dd-fw-rule` | Ingress | IPs corporativas Makers150 | TCP `22` (SSH) | VM `datadog-dbm` | Administración segura de la VM del agente Datadog. |
| `allow-proxy-to-backends` | Ingress | `10.0.0.0/24` | TCP Any | Cloud Run Serverless NEGs | Paso de tráfico del Regional Load Balancer a contenedores. |
