import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="theme-color" content="#eaeae6" />
      </Head>
      <body className="bg-[#eaeae6] text-[#111110] antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
