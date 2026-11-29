import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader";
import "@fontsource/press-start-2p/latin-400.css";
import "./style.css";
export const metadata = {
  title: "Paperbound — Research adventures",
  description:
    "Explore a research paper in five quests with guides, source passages and a field journal.",
  icons: { icon: "/art/rowan.png" },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
