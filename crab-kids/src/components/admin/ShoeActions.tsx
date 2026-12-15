"use client";

import { deleteShoe, toggleShoeActive } from "@/app/admin/shoes/actions";

export function ShoeActions({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={`/admin/shoes/${id}`}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        Edit
      </a>
      <form action={toggleShoeActive}>
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          {isActive ? "Hide" : "Show"}
        </button>
      </form>
      <form
        action={deleteShoe}
        onSubmit={(event) => {
          if (!window.confirm("Delete this shoe and all of its sizes?")) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          className="rounded-md border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          Delete
        </button>
      </form>
    </div>
  );
}
