import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './index.module.css';

function HomepageHeader() {
  return (
    <header className={clsx('hero', styles.heroBanner)}>
      <div className="container">
        <div className={styles.heroEyebrow}>
          ☁️ Documentación Técnica Oficial — Producción (PRD)
        </div>

        <h1 className={styles.heroTitle}>
          Bizner en Google Cloud Platform
        </h1>

        <p className={styles.heroSubtitle}>
          Guía completa de arquitectura, infraestructura serverless, bases de datos, 
          seguridad y operaciones del ecosistema de producción 
          <strong> pe-makers150-prd-bizner-gcp</strong>.
        </p>

        <div className={styles.badgeContainer}>
          <span className={styles.metaBadge}>
            🟢 <strong>PRD</strong>&nbsp;Producción
          </span>
          <span className={styles.metaBadge}>
            📍 <code>us-east1</code>
          </span>
          <span className={styles.metaBadge}>
            🐘 PostgreSQL 16
          </span>
          <span className={styles.metaBadge}>
            ✅ Datos 100% Verificados
          </span>
        </div>

        <div className={styles.buttons}>
          <Link
            className="button button--primary button--lg"
            to="/docs/informacion-general">
            Explorar Documentación
          </Link>
          <Link
            className="button button--secondary button--lg"
            to="/docs/arquitectura">
            Ver Arquitectura
          </Link>
        </div>
      </div>
    </header>
  );
}

function StatsBar() {
  const stats = [
    { value: '43', label: 'Servicios Cloud Run' },
    { value: '2', label: 'Instancias Cloud SQL' },
    { value: '14', label: 'Bases de Datos' },
    { value: '45+', label: 'Secretos Cifrados' },
    { value: '45+', label: 'Alertas Activas' },
    { value: '<1m', label: 'RPO con PITR' },
  ];

  return (
    <section className={styles.statsSection}>
      <div className="container">
        <div className={styles.statsGrid}>
          {stats.map((stat, idx) => (
            <div key={idx} className={styles.statItem}>
              <div className={styles.statValue}>{stat.value}</div>
              <div className={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PillarsSection() {
  const pillars = [
    {
      number: '01',
      title: '¿Qué es Bizner?',
      text: 'Bizner es un ecosistema SaaS empresarial con dos pilares: Bizner Core para facturación electrónica certificada ante SUNAT (Perú) y gestión de clientes; y Bizner Pedidos, un marketplace B2B/B2C para abastecimiento de ferreterías y distribuidores.',
    },
    {
      number: '02',
      title: '¿Qué es el proyecto GCP?',
      text: 'El proyecto pe-makers150-prd-bizner-gcp es el entorno productivo en Google Cloud. Implementa una arquitectura 100% serverless en Cloud Run, bases de datos PostgreSQL 16 con réplica HA y aislamiento dentro de una Shared VPC corporativa.',
    },
    {
      number: '03',
      title: '¿Qué contiene este portal?',
      text: 'La referencia técnica verificada: inventario de 43 microservicios, topología de bases de datos con PITR, gestión de 45+ secretos, networking, pipeline CI/CD Blue/Green, más de 45 alertas escalonadas y la estrategia de recuperación ante desastres.',
    },
    {
      number: '04',
      title: '¿Cómo navegar?',
      text: 'Usa la barra lateral izquierda para seguir el flujo ordenado del 1 al 14, explora los diagramas Mermaid interactivos en cada sección, o salta directamente a los módulos que necesites desde la sección de accesos rápidos debajo.',
    },
  ];

  return (
    <section className={styles.pillarSection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Orientación del Portal</h2>
          <p className={styles.sectionSubtitle}>
            Comprende el ecosistema Bizner en Google Cloud antes de sumergirte en los detalles técnicos
          </p>
        </div>
        <div className={styles.cardsGrid}>
          {pillars.map((p, idx) => (
            <div key={idx} className={styles.pillarCard}>
              <div className={styles.cardNumber}>{p.number}</div>
              <h3 className={styles.cardTitle}>{p.title}</h3>
              <p className={styles.cardText}>{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function QuickLinksSection() {
  const modules = [
    { icon: '📋', title: 'Información General', desc: 'Project ID, organización, regiones y APIs habilitadas en GCP.', to: '/docs/informacion-general' },
    { icon: '🏗️', title: 'Arquitectura Global', desc: 'Diagrama de 6 capas y flujo de extremo a extremo.', to: '/docs/arquitectura' },
    { icon: '📦', title: 'Inventario de Recursos', desc: 'Cloud Run, Cloud SQL, VMs, Storage y Registries.', to: '/docs/inventario-recursos' },
    { icon: '🧾', title: 'Facturador Electrónico', desc: 'SUNAT, firma UBL 2.1, CDRs y flujo de comprobantes.', to: '/docs/servicios-componentes/facturador' },
    { icon: '🛒', title: 'Orquestador de Pedidos', desc: 'Marketplace B2B/B2C con malla gRPC de 11 servicios.', to: '/docs/servicios-componentes/pedidos-orquestador' },
    { icon: '⚙️', title: 'Automatización (n8n)', desc: 'Motor de flujos, Cloud Run Jobs y Cloud Functions.', to: '/docs/servicios-componentes/n8n-automatizacion' },
    { icon: '🗄️', title: 'Bases de Datos', desc: 'PostgreSQL 16, Regional HA, PITR y 14 DBs segregadas.', to: '/docs/bases-de-datos' },
    { icon: '🔐', title: 'Seguridad e IAM', desc: 'Service Accounts, menor privilegio y 45+ secretos.', to: '/docs/seguridad-iam' },
    { icon: '🌐', title: 'Networking', desc: 'Cloud DNS, Load Balancers, Shared VPC y firewall.', to: '/docs/networking' },
    { icon: '🚀', title: 'CI/CD y Despliegues', desc: 'Azure DevOps, Artifact Registry y Blue/Green.', to: '/docs/cicd-despliegues' },
    { icon: '📊', title: 'Observabilidad', desc: 'Dashboard BIZNER, 45+ alertas y canales Slack.', to: '/docs/observabilidad' },
    { icon: '💾', title: 'Backups y DRP', desc: 'Matriz RPO/RTO, snapshots y dumps en Cloud Storage.', to: '/docs/backups-recuperacion' },
  ];

  return (
    <section className={styles.navModulesSection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Acceso Rápido a Secciones</h2>
          <p className={styles.sectionSubtitle}>
            Navega directamente a cualquier área de la documentación técnica
          </p>
        </div>
        <div className={styles.moduleGrid}>
          {modules.map((mod, idx) => (
            <Link key={idx} to={mod.to} className={styles.moduleItem}>
              <div className={styles.moduleIcon}>{mod.icon}</div>
              <div className={styles.moduleContent}>
                <div className={styles.moduleTitle}>{mod.title}</div>
                <p className={styles.moduleDesc}>{mod.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { siteConfig } = useDocusaurusContext();

  return (
    <Layout
      title={`${siteConfig.title} | Documentación Técnica Oficial`}
      description="Portal de Documentación Técnica de Producción para Bizner en Google Cloud Platform">
      <HomepageHeader />
      <main>
        <StatsBar />
        <PillarsSection />
        <QuickLinksSection />
      </main>
    </Layout>
  );
}
