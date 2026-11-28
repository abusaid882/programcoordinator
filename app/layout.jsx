import "./globals.css";
import { Providers } from "../components/Providers";
import Shell from "../components/Shell";
export const metadata = { title: "MIMOS Academy | Programme Control", description: "Programme Control & Monitoring System" };
export default function RootLayout({ children }) {
  return <html lang="en"><body><Providers><Shell>{children}</Shell></Providers></body></html>;
}
