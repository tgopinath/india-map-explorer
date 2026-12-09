// Re-mounts on every navigation, so each page gets a short rise-in (styles: .page-enter in globals.css).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
