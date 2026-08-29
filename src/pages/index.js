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
          ☁️ Documentación Oficial — Entorno de Producción
        </div>

        <h1 className={styles.heroTitle}>
          Bizner en Google Cloud
        </h1>

        <p className={styles.heroSubtitle}>
          Todo lo que necesitas saber sobre la arquitectura, los servicios 
          y las operaciones del ecosistema Bizner en la nube.
        </p>

        <div className={styles.badgeContainer}>
          <span className={styles.metaBadge}>
            🟢 Producción
          </span>
          <span className={styles.metaBadge}>
            📍 Región US East
          </span>
          <span className={styles.metaBadge}>
            🐘 PostgreSQL 16
          </span>
          <span className={styles.metaBadge}>
            ✅ Verificado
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
    { value: '43', label: 'Servicios en la Nube' },
    { value: '2', label: 'Bases de Datos' },
    { value: '14', label: 'Esquemas Separados' },
    { value: '45+', label: 'Secretos Protegidos' },
    { value: '45+', label: 'Alertas Configuradas' },
    { value: '<1m', label: 'Recuperación Mínima' },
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
      text: 'Un ecosistema de software en la nube con dos pilares: facturación electrónica certificada ante SUNAT y un marketplace de pedidos para ferreterías y distribuidores en Perú.',
    },
    {
      number: '02',
      title: '¿Dónde vive?',
      text: 'Todo corre en Google Cloud Platform. Los servicios se escalan solos según la demanda, las bases de datos tienen respaldo automático y la red está protegida por capas de seguridad.',
    },
    {
      number: '03',
      title: '¿Qué encuentro aquí?',
      text: 'La guía completa: cómo está armada la arquitectura, qué servicios existen, cómo se protegen los datos, cómo se despliega nuevo código y cómo se monitorea todo.',
    },
    {
      number: '04',
      title: '¿Cómo navego?',
      text: 'Usa el menú lateral para ir en orden del 1 al 14, o salta directo a lo que necesites desde los accesos rápidos de abajo. Cada sección tiene diagramas visuales para facilitar la comprensión.',
    },
  ];

  return (
    <section className={styles.pillarSection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Antes de Empezar</h2>
          <p className={styles.sectionSubtitle}>
            Entiende el contexto general antes de sumergirte en cada sección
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
    { icon: '📋', title: 'Información General', desc: 'Datos del proyecto, regiones y servicios habilitados.', to: '/docs/informacion-general' },
    { icon: '🏗️', title: 'Arquitectura', desc: 'Cómo están conectados todos los componentes.', to: '/docs/arquitectura' },
    { icon: '📦', title: 'Inventario', desc: 'Lista completa de servidores, bases de datos y almacenamiento.', to: '/docs/inventario-recursos' },
    { icon: '🧾', title: 'Facturación Electrónica', desc: 'Cómo funciona la emisión de comprobantes ante SUNAT.', to: '/docs/servicios-componentes/facturador' },
    { icon: '🛒', title: 'Pedidos', desc: 'El sistema de compras para ferreterías y distribuidores.', to: '/docs/servicios-componentes/pedidos-orquestador' },
    { icon: '⚙️', title: 'Automatización', desc: 'Flujos automáticos, tareas programadas y envío de correos.', to: '/docs/servicios-componentes/n8n-automatizacion' },
    { icon: '🗄️', title: 'Bases de Datos', desc: 'PostgreSQL 16 con alta disponibilidad y backups continuos.', to: '/docs/bases-de-datos' },
    { icon: '🔐', title: 'Seguridad', desc: 'Quién tiene acceso a qué y cómo se protegen las credenciales.', to: '/docs/seguridad-iam' },
    { icon: '🌐', title: 'Red', desc: 'Dominios, balanceadores de carga y firewall.', to: '/docs/networking' },
    { icon: '🚀', title: 'Despliegues', desc: 'Cómo se actualiza el código en producción sin interrupciones.', to: '/docs/cicd-despliegues' },
    { icon: '📊', title: 'Monitoreo', desc: 'Dashboards, alertas y canales de notificación.', to: '/docs/observabilidad' },
    { icon: '💾', title: 'Backups', desc: 'Estrategia de respaldos y plan de recuperación ante desastres.', to: '/docs/backups-recuperacion' },
  ];

  return (
    <section className={styles.navModulesSection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Acceso Rápido</h2>
          <p className={styles.sectionSubtitle}>
            Salta directamente a la sección que necesites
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
      title={`${siteConfig.title} | Documentación Oficial`}
      description="Documentación de producción del ecosistema Bizner en Google Cloud Platform">
      <HomepageHeader />
      <main>
        <StatsBar />
        <PillarsSection />
        <QuickLinksSection />
      </main>
    </Layout>
  );
}
