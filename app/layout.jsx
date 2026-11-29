import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader";
import "@fontsource/press-start-2p/latin-400.css";
import "./style.css";
export const metadata = {
  title: "Paperbound · Moonveil Academy",
  description:
    "Explore an enchanted academy and restore a lost research manuscript in a classic pixel RPG.",
  icons: { icon: "/academy/apprentice-front.png" },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
