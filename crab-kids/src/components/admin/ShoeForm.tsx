"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  saveShoe,
  type ShoeFormState,
  type ShoeFormValues,
} from "@/app/admin/shoes/actions";

export function ShoeForm({ initial }: { initial: ShoeFormValues }) {
  const [values, setValues] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [state, action] = useActionState<ShoeFormState, FormData>(
    saveShoe,
    { values: initial, errors: {} },
  );

  const errors = state.errors;

  function update<K extends keyof ShoeFormValues>(key: K, value: ShoeFormValues[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  function addSize() {
    setValues((previous) => ({
      ...previous,
      sizes: [...previous.sizes, { size: 28, inStock: true }],
    }));
  }

  async function uploadPhotos(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setUploadError("");

    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.set("file", file);
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const result = (await response.json()) as { url?: string; error?: string };
        if (!response.ok || !result.url) {
          throw new Error(result.error ?? "Image upload failed.");
        }
        uploaded.push(result.url);
      }
      setValues((previous) => ({
        ...previous,
        images: [...previous.images, ...uploaded],
      }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function moveImage(index: number, offset: -1 | 1) {
    setValues((previous) => {
      const nextIndex = index + offset;
      if (nextIndex < 0 || nextIndex >= previous.images.length) return previous;
      const images = [...previous.images];
      [images[index], images[nextIndex]] = [images[nextIndex], images[index]];
      return { ...previous, images };
    });
  }

  function removeImage(index: number) {
    setValues((previous) => ({
      ...previous,
      images: previous.images.filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  return (
    <form action={action} className="space-y-6">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input type="hidden" name="images" value={JSON.stringify(values.images)} />
      <input type="hidden" name="sizes" value={JSON.stringify(values.sizes)} />
      <input type="hidden" name="isActive" value={values.isActive ? "true" : "false"} />

      {state.generalError ? (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.generalError}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" error={errors.name}>
          <input
            name="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            className="form-input"
            required
          />
        </Field>
        <Field label="Price (KES)" error={errors.price}>
          <input
            name="price"
            type="number"
            min="1"
            step="1"
            value={values.price}
            onChange={(event) => update("price", event.target.value)}
            className="form-input"
            required
          />
        </Field>
        <Field label="Gender" error={errors.gender}>
          <select
            name="gender"
            value={values.gender}
            onChange={(event) => update("gender", event.target.value as "BOYS" | "GIRLS")}
            className="form-input"
          >
            <option value="BOYS">BOYS</option>
            <option value="GIRLS">GIRLS</option>
          </select>
        </Field>
        <Field label="Fastening" error={errors.fastening}>
          <select
            name="fastening"
            value={values.fastening}
            onChange={(event) =>
              update("fastening", event.target.value as "VELCRO" | "LACE" | "BUCKLE")
            }
            className="form-input"
          >
            <option value="VELCRO">VELCRO</option>
            <option value="LACE">LACE</option>
            <option value="BUCKLE">BUCKLE</option>
          </select>
        </Field>
        <Field label="Color" error={errors.color}>
          <input
            name="color"
            value={values.color}
            onChange={(event) => update("color", event.target.value)}
            className="form-input"
            required
          />
        </Field>
        <Field label="Material" error={errors.material}>
          <input
            name="material"
            value={values.material}
            onChange={(event) => update("material", event.target.value)}
            className="form-input"
          />
        </Field>
      </div>

      <Field label="Description" error={errors.description}>
        <textarea
          name="description"
          rows={4}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          className="form-input"
        />
      </Field>

      <label className="flex items-center gap-3 text-sm font-medium text-gray-800">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(event) => update("isActive", event.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-blue-700 focus:ring-blue-600"
        />
        Active
      </label>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-gray-900">Photos</legend>
        <label className="block">
          <span className="block text-sm text-gray-700">
            JPEG, PNG, or WebP, up to 5 MB each
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            onChange={(event) => void uploadPhotos(event.target.files)}
            className="mt-2 block w-full text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:font-medium file:text-gray-800 hover:file:bg-gray-200"
          />
        </label>
        {uploading ? <p className="text-sm text-gray-600">Uploading photos...</p> : null}
        {uploadError ? <p role="alert" className="text-sm text-red-700">{uploadError}</p> : null}
        {errors.images ? <p className="text-sm text-red-700">{errors.images}</p> : null}

        {values.images.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {values.images.map((url, index) => (
              <div key={`${url}-${index}`} className="rounded-md border border-gray-200 p-2">
                <Image
                  src={url}
                  alt={index === 0 ? "Main shoe photo" : `Shoe photo ${index + 1}`}
                  width={640}
                  height={400}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="h-40 w-full rounded object-cover"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {index === 0 ? (
                    <span className="rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
                      Main image
                    </span>
                  ) : null}
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                    className="rounded-md border border-gray-300 px-2 py-1 text-sm text-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Move left
                  </button>
                  <button
                    type="button"
                    disabled={index === values.images.length - 1}
                    onClick={() => moveImage(index, 1)}
                    className="rounded-md border border-gray-300 px-2 py-1 text-sm text-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Move right
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="rounded-md border border-red-300 px-2 py-1 text-sm text-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-600">No photos added.</p>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-gray-900">EU sizes</legend>
        {errors.sizes ? <p className="text-sm text-red-700">{errors.sizes}</p> : null}
        {values.sizes.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <label className="sr-only" htmlFor={`size-${index}`}>EU size</label>
            <input
              id={`size-${index}`}
              type="number"
              min="10"
              max="60"
              value={item.size}
              onChange={(event) => {
                const size = Number(event.target.value);
                setValues((previous) => ({
                  ...previous,
                  sizes: previous.sizes.map((row, rowIndex) =>
                    rowIndex === index ? { ...row, size } : row,
                  ),
                }));
              }}
              className="form-input max-w-28"
            />
            <label className="flex items-center gap-2 text-sm text-gray-800">
              <input
                type="checkbox"
                checked={item.inStock}
                onChange={(event) => {
                  const inStock = event.target.checked;
                  setValues((previous) => ({
                    ...previous,
                    sizes: previous.sizes.map((row, rowIndex) =>
                      rowIndex === index ? { ...row, inStock } : row,
                    ),
                  }));
                }}
                className="h-4 w-4 rounded border-gray-300 text-blue-700 focus:ring-blue-600"
              />
              In stock
            </label>
            <button
              type="button"
              onClick={() =>
                setValues((previous) => ({
                  ...previous,
                  sizes: previous.sizes.filter((_, rowIndex) => rowIndex !== index),
                }))
              }
              className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-700 hover:bg-red-50"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addSize}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          Add size
        </button>
      </fieldset>

      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Save shoe
        </button>
        <Link
          href="/admin/shoes"
          className="rounded-md border border-gray-300 px-4 py-2 font-medium text-gray-800 hover:bg-gray-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-800">{label}</label>
      <div className="mt-1">{children}</div>
      {error ? <p className="mt-1 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
