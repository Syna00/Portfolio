import Link from "next/link";
export default function NotFound() {
  return <section><h1>Page not found</h1><p>It works on my machine, though. <Link href="/">Go back home</Link>.</p></section>;
}
