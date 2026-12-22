import Link from "next/link";
import { T } from "@/components/t";
import type { Book } from "@/lib/content";
import { bookColor } from "@/lib/site";
import featured from "@/data/featured-books.json";

/** "Play Bigger: How Pirates…" -> "Play Bigger" */
export function shortTitle(title: string): string {
  return title.split(/\s*[:(]\s*/)[0].trim();
}

export function BookCover({ book, className = "h-24 w-16" }: { book: Book; className?: string }) {
  return (
    <span aria-hidden="true" className={`block shrink-0 overflow-hidden rounded ${className}`} style={{ background: bookColor(book.title) }}>
      {book.cover && <img src={book.cover} alt="" loading="lazy" className="h-full w-full object-cover" />}
    </span>
  );
}

/** Essay page tile: the book the essay comes from, linking to it on /reading. */
export function BookSourceTile({ book, className = "" }: { book: Book; className?: string }) {
  return (
    <Link href={featured.includes(book.title) ? "/reading#behind-the-essays" : "/reading#shelf"} className={`tile ${className}`} style={{ justifyContent: "flex-start" }}>
      <span className="label">
        <T en="Source" pt="Fonte" />
      </span>
      <span className="flex items-center gap-4">
        <BookCover book={book} />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="title title--sm">{shortTitle(book.title)}</span>
          {book.author && <span className="muted small">{book.author}</span>}
          {book.rating > 0 && (
            <span className="small" aria-label={`${book.rating} stars`}>
              {"★".repeat(book.rating)}
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}
