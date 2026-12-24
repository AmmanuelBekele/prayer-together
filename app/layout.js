import "./globals.css";

export const metadata = {
  title: "Prayer Together — A Global Christian Prayer Community",
  description:
    "Share your burdens. Pray for others. Celebrate God's faithfulness. A global Christian prayer community.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
