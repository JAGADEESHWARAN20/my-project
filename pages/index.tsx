import Head from 'next/head';
import Portfolio from './homepage';

export default function Home() {
  return (
    <>
      <Head>
        <title>Jagadeeshwaran — Full-Stack Engineer &amp; UI Designer</title>
        <meta
          name="description"
          content="Architectural portfolio of Jagadeeshwaran — Full-Stack Engineer at Rewindrite Electric Private Limited and creator of Methodized Flux."
        />
        <meta
          property="og:title"
          content="Jagadeeshwaran — Full-Stack Engineer & UI Designer"
        />
        <meta
          property="og:description"
          content="Interactive coordinate-mapped portfolio, project case studies, Methodized Flux system, and career trajectory."
        />
      </Head>
      <Portfolio />
    </>
  );
}
