import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './index.module.css';

function HomepageHeader() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <header className={clsx('hero', styles.heroBanner)}>
      <div className="container">
        <h1 className={styles.heroTitle}>{siteConfig.title}</h1>
        <p className={styles.heroSubtitle}>
          Portal oficial de arquitectura de software, infraestructura cloud serverless, 
          bases de datos y operaciones para el entorno de Producción en Google Cloud Platform.
        </p>

        <div className={styles.badgeContainer}>
          <span className={styles.metaBadge}>
            <strong>Proyecto:</strong> <code>pe-makers150-prd-bizner-gcp</code>
          </span>
          <span className={styles.metaBadge}>
            <strong>Ambiente:</strong> <span className="badge-prd">Producción (PRD)</span>
          </span>
          <span className={styles.metaBadge}>
            <strong>Región:</strong> <code>us-east1</code>
          </span>
          <span className={styles.metaBadge}>
            <strong>Cómputo:</strong> 43 Cloud Run + 1 Job
          </span>
          <span className={styles.metaBadge}>
            <strong>Datos:</strong> Cloud SQL PostgreSQL 16 HA
          </span>
          <span className={styles.metaBadge}>
            <span className="badge-verified">✓ 100% Datos Verificados</span>
          </span>
        </div>

        <div className={styles.buttons}>
          <Link
            className="button button--primary button--lg"
            to="/docs/informacion-general">
            Comenzar Exploración 🚀
          </Link>
          <Link
            className="button button--secondary button--lg"
            to="/docs/arquitectura">
            Ver Arquitectura Global 📐
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const { siteConfig } = useDocusaurusContext();

  const corePillars = [
    {
      icon: '🏢',
      title: '1. ¿Qué es Bizner?',
      description:
        'Bizner es un ecosistema SaaS empresarial compuesto por dos grandes soluciones: Bizner Core (emisión y validación de facturas electrónicas SUNAT, cobranzas y clientes) y Bizner Pedidos (marketplace B2B/B2C para abastecimiento y logística de ferreterías y distribuidores).',
    },
    {
      icon: '☁️',
      title: '2. ¿Qué representa el proyecto GCP?',
      description:
        'El proyecto pe-makers150-prd-bizner-gcp es el entorno productivo central en Google Cloud (us-east1). Implementa una arquitectura 100% serverless contenerizada en Cloud Run, bases de datos PostgreSQL 16 con réplicas HA y aislamiento en una Shared VPC corporativa.',
    },
    {
      icon: '📦',
      title: '3. ¿Qué contiene este portal?',
      description:
        'La referencia técnica completa: inventario detallado de 43 microservicios, topología de bases de datos con Point-in-Time Recovery (PITR), gestión de 45+ secretos, políticas de red y balanceo, pipeline CI/CD Blue/Green, 45+ alertas escalonadas y matriz DRP.',
    },
    {
      icon: '🧭',
      title: '4. ¿Cómo navegar por la documentación?',
      description:
        'Puedes seguir el flujo guiado desde la barra lateral izquierda ordenado del 1 al 14, explorar los módulos de servicios en profundidad, inspeccionar los diagramas Mermaid interactivos o saltar directamente a los procesos operativos con comandos gcloud.',
    },
  ];

  const quickLinks = [
    {
      title: 'Información General',
      desc: 'Project ID, Organization, regiones, APIs y parámetros clave.',
      to: '/docs/informacion-general',
    },
    {
      title: 'Arquitectura Global',
      desc: 'Flujo extremo a extremo y diagrama lógico de 6 capas.',
      to: '/docs/arquitectura',
    },
    {
      title: 'Inventario de Recursos',
      desc: 'Cómputo Cloud Run, Cloud SQL, VMs, Storage y Registries.',
      to: '/docs/inventario-recursos',
    },
    {
      title: 'Servicios & Microservicios',
      desc: 'Facturador SUNAT, Pedidos Order, gRPC mesh :5000 y n8n.',
      to: '/docs/servicios-componentes/facturador',
    },
    {
      title: 'Bases de Datos Cloud SQL',
      desc: 'PostgreSQL 16, 14 DBs segregadas, PITR y Regional HA.',
      to: '/docs/bases-de-datos',
    },
    {
      title: 'Seguridad, IAM & Secretos',
      desc: 'Service accounts, roles de menor privilegio y Secret Manager.',
      to: '/docs/seguridad-iam',
    },
    {
      title: 'Networking & Shared VPC',
      desc: 'Cloud DNS, Load Balancers, Proxy Subnet y Direct VPC Egress.',
      to: '/docs/networking',
    },
    {
      title: 'CI/CD & Despliegues',
      desc: 'Azure DevOps, Artifact Registry, Blue/Green y Rollback.',
      to: '/docs/cicd-despliegues',
    },
    {
      title: 'Observabilidad & Alertas',
      desc: 'Dashboard BIZNER - GENERAL, 45+ alertas y canales Slack.',
      to: '/docs/observabilidad',
    },
    {
      title: 'Backups & DRP',
      desc: 'Matriz RPO/RTO, snapshots diarios, WAL logs y Dumps en GCS.',
      to: '/docs/backups-recuperacion',
    },
    {
      title: 'Procesos Operativos',
      desc: 'Guías de ejecución para Rollback y rotación de secretos.',
      to: '/docs/procesos-operativos',
    },
    {
      title: 'Dependencias & Glosario',
      desc: 'Integraciones externas, validaciones y términos técnicos.',
      to: '/docs/dependencias-integraciones',
    },
  ];

  return (
    <Layout
      title={`${siteConfig.title} | Documentación Técnica Oficial`}
      description="Portal de Documentación Técnica de Producción para Bizner en Google Cloud Platform">
      <HomepageHeader />

      <main>
        {/* Core Pillars Section */}
        <section className={styles.pillarSection}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Guía de Orientación del Portal</h2>
              <p className={styles.sectionSubtitle}>
                Estructura conceptual y directrices para comprender el ecosistema tecnológico de Bizner en GCP
              </p>
            </div>

            <div className={styles.cardsGrid}>
              {corePillars.map((pillar, idx) => (
                <div key={idx} className={styles.pillarCard}>
                  <div className={styles.cardIcon}>{pillar.icon}</div>
                  <h3 className={styles.cardTitle}>{pillar.title}</h3>
                  <p className={styles.cardText}>{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Navigation Modules */}
        <section className={styles.navModulesSection}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Módulos y Secciones Técnicas</h2>
              <p className={styles.sectionSubtitle}>
                Acceso directo a las áreas de infraestructura, desarrollo y operaciones
              </p>
            </div>

            <div className={styles.moduleGrid}>
              {quickLinks.map((mod, idx) => (
                <Link key={idx} to={mod.to} className={styles.moduleItem}>
                  <div className={styles.moduleTitle}>{mod.title} →</div>
                  <p className={styles.moduleDesc}>{mod.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
