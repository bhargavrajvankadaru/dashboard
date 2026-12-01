import 'antd/dist/reset.css';
import { AntdRegistry } from '@ant-design/nextjs-registry';

export const metadata = {
  title: 'Services Dashboard',
  description: 'Explore service traffic, reliability, latency, and infrastructure costs.',
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body><AntdRegistry>{children}</AntdRegistry></body>
    </html>
  );
}
