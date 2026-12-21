import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Loading } from "@/components/ui";
import { BOOKS, getBook } from "@/data/books";
import BookReader from "./BookReader";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ id: b.id }));
}

export default function Page({ params }: PageProps<"/books/[id]">) {
  return <Suspense fallback={<Loading />}>{params.then(({ id }) => <Content id={id} />)}</Suspense>;
}

function Content({ id }: { id: string }) {
  if (!getBook(id)) notFound();
  return <BookReader id={id} />;
}
