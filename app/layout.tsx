import 'antd/dist/reset.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AntdRegistry } from '@ant-design/nextjs-registry';

export const metadata: Metadata = {
  title: 'Services Dashboard',
  description: 'Explore service traffic, reliability, latency, and infrastructure costs.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body><AntdRegistry>{children}</AntdRegistry></body>
    </html>
  );
}
