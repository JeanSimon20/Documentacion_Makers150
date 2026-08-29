---
id: seguridad-iam
title: Seguridad y Gestión de Accesos
sidebar_label: 6. Seguridad e IAM
description: Quién tiene acceso a qué, cómo se protegen las credenciales y cómo se inyectan los secretos en los servicios.
---

# Seguridad y Gestión de Accesos

La seguridad de Bizner se basa en dos reglas fundamentales:

- 🔒 **Mínimo privilegio** — Cada servicio solo tiene acceso a lo que estrictamente necesita
- 🚫 **Cero secretos en código** — Ninguna contraseña o llave está en el código fuente ni en las imágenes Docker

---

## 1. Identidades de Servicio (Service Accounts)

Cada componente tiene su propia "identidad digital" con permisos específicos:

| Identidad | ¿Qué hace? | Permisos |
| :--- | :--- | :--- |
| 🚀 **Pipeline CI/CD** | Compila, sube imágenes y despliega en Cloud Run | Administrar Artifact Registry y Cloud Run. **No tiene acceso a datos ni secretos** |
| ⚙️ **Runtime (Contenedores)** | Identidad de los microservicios cuando se ejecutan | Leer secretos de Secret Manager y conectarse a Cloud SQL |
| 🔌 **Proxy PowerBI** | Identidad de la VM que conecta PowerBI con las bases de datos | Solo conectarse a Cloud SQL |
| 📊 **Datadog** | Agente de monitoreo de bases de datos | Solo lectura de métricas, logs y estado de Cloud SQL |
| 💾 **Backups** | Cuentas especializadas para respaldos | Administrar Cloud SQL y escribir en Cloud Storage |
| 🤖 **n8n + IA** | Motor de automatización con acceso a modelos de IA | Invocar endpoints de Vertex AI |

---

## 2. Gestión de Secretos (Secret Manager)

Bizner administra **más de 45 secretos cifrados** en Google Secret Manager, organizados en 4 categorías:

```mermaid
flowchart TB
    SM["🔐 Secret Manager"]
    
    subgraph Cat1["🗄️ Credenciales de Bases de Datos"]
        C1["Usuarios, contraseñas, hosts\ny nombres de bases de datos"]
    end

    subgraph Cat2["🔑 Llaves de Cifrado"]
        C2["Llaves de sesión de cada módulo\n(Facturador, Admin, Cuaderno, etc.)"]
    end

    subgraph Cat3["🔗 Integraciones Externas"]
        C3["API Keys de SendGrid, CPSAA,\nGoogle Maps, etc."]
    end

    subgraph Cat4["🔥 Firebase y Google"]
        C4["Credenciales de Firebase,\nllaves de servicio de Google"]
    end

    SM --> Cat1 & Cat2 & Cat3 & Cat4
```

### ¿Cómo llegan los secretos a los servicios?

Los microservicios **nunca leen archivos de configuración con contraseñas**. En su lugar, Cloud Run inyecta los secretos como variables de entorno al momento de arrancar:

```yaml
# Ejemplo: así se declara la inyección en Cloud Run
env:
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef:
        name: BIZNER_PG_PASSWORD
        version: latest
  - name: APP_KEY
    valueFrom:
      secretKeyRef:
        name: FACTURADOR_APP_KEY
        version: latest
```

:::important Reglas de seguridad
1. **Ninguna credencial** se incluye en los repositorios de código ni en las imágenes Docker
2. Al rotar un secreto en Secret Manager, basta con hacer un nuevo despliegue para que los servicios lo tomen automáticamente
:::
