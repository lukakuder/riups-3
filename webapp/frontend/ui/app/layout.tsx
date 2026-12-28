import type { Metadata } from 'next';
import '@meridiani/components/style.css';
import './globals.css';
import { gameText } from './gameText';
import {ThemeProvider} from "next-themes";

export const metadata: Metadata = {
  title: gameText.metadata.title,
  description: gameText.metadata.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
