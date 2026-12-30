import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { TransitionProvider } from '../components/TransitionProvider';
import { Navbar } from '../components/Navbar';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <TransitionProvider>
      <Navbar />
      <Component {...pageProps} />
    </TransitionProvider>
  );
}
