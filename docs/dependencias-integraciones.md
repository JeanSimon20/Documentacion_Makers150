---
id: dependencias-integraciones
title: Dependencias e Integraciones Externas
sidebar_label: 12. Dependencias e Integraciones
description: Catálogo de sistemas externos integrados con Bizner PRD y puntos que requieren validación de equipos externos.
---

# Dependencias e Integraciones Externas

El ecosistema de producción de Bizner interactúa con múltiples plataformas externas indispensables para la emisión tributaria, consultas de identidad, despacho de correos, analítica y monitoreo.

---

## 1. Matriz de Integraciones de Producción

| Sistema / Proveedor | Protocolo / Vía | Tipo de Tráfico | Criticidad | Justificación Operativa |
| :--- | :--- | :--- | :--- | :--- |
| **SUNAT Web Services** | SOAP / REST HTTPS | Saliente (Egress) | <span className="badge-critical">CRÍTICO</span> | Validación, timbrado y autorización oficial de comprobantes electrónicos (facturas, boletas, notas de crédito). |
| **API CPSAA** (`integracion.cpsaa.com.pe`) | REST HTTPS | Saliente (Egress) | <span className="badge-high">ALTO</span> | Consultas en tiempo real de identidad DNI (RENIEC) y RUC (SUNAT) para registro ágil de clientes y proveedores. |
| **Google reCAPTCHA Enterprise** | REST HTTPS | Saliente (Egress) | <span className="badge-high">ALTO</span> | Detección y mitigación de tráfico automatizado o bots en compras masivas en Bizner Pedidos. |
| **SendGrid / SMTP Gateway** | REST HTTPS / SMTP | Saliente (Egress) | <span className="badge-high">MEDIO</span> | Envío de correos transaccionales (confirmación de órdenes, adjuntos de facturación, restablecimiento de contraseñas). |
| **Datadog SaaS** | Agente DBM (TCP 443) | Saliente (Egress) | <span className="badge-high">MEDIO</span> | Monitoreo APM y análisis profundo de rendimiento de consultas SQL en `pe-makers150-pg-bizner-prd` y `pe-makers150-pg-bizner-pedidos-prd`. |
| **PowerBI** | TCP 5432 / 5433 | Entrante (Ingress) | <span className="badge-tag">BAJO</span> | Extracción de datos para tableros de inteligencia de negocio a través de la máquina virtual `vm-cloudsql-proxy-pbi`. |
| **Azure DevOps** | API GCP (IAM / HTTPS) | Entrante (Ingress) | <span className="badge-high">MEDIO</span> | Ejecución de pipelines automáticos de compilación, construcción de imágenes Docker y despliegue en Cloud Run. |

---

## 2. Puntos que Requieren Validación Externa

La siguiente lista documenta los componentes de la arquitectura que **no pueden comprobarse directamente mediante consultas de CLI dentro de este proyecto** y que deben ser validados con los equipos correspondientes:

:::warning Puntos de Validación Pendiente con Otros Equipos
1. **Ubicación y Proveedor del Servidor Redis (`PEDIDOS_REDIS_HOST`):**
   * *Detalle:* Las variables de microservicios hacen referencia a Redis para caché y sesiones, pero no existe una instancia de Google Memorystore en este proyecto. Se debe confirmar si reside en la Shared VPC o con un proveedor externo (Redis Cloud).
2. **Definición de Pipelines YAML en Azure DevOps:**
   * *Detalle:* Confirmar con el equipo de DevOps los pasos exactos de compilación, linters, tests y aprobaciones manuales en los archivos `azure-pipelines.yml`.
3. **Plataforma del Frontend Principal (`bizner.ai` y `pedidos.bizner.ai`):**
   * *Detalle:* Los registros DNS A apuntan a la IP `35.211.193.10`. Se debe confirmar si corresponde a Firebase Hosting, Cloudflare o un proxy perimetral externo.
4. **Métricas y Dashboards en Datadog SaaS:**
   * *Detalle:* Solicitar acceso a la plataforma web de Datadog para documentar los monitores de base de datos configurados por el agente `datadog-dbm`.
5. **Configuración de Red en el Host Project (`pe-makers150-networking-host`):**
   * *Detalle:* Validar con el equipo de redes corporativo los rangos de subredes, reglas de Cloud NAT y tablas de ruteo de la Shared VPC `pe-makers150-vpc-network-host`.
:::
