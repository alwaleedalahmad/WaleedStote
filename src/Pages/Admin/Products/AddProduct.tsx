import { useAddProductMutation } from "./productsSlice"
import React, { useState } from "react";

export default function AddProduct() {const [name, setName] = useState<string>("");
const [category, setCategory] = useState<string>("");
const [desc, setDesc] = useState<string>("");
const [quantity, setQuantity] = useState<string>("");
const [price, setPrice] = useState<string>("");

// Image states
const [imageFile, setImageFile] = useState<File | null>(
  null,
);
const [previewUrl, setPreviewUrl] = useState<string | null>(
  null,
);
const [successMsg, setSuccessMsg] =
  useState<boolean>(false);

const [addProduct, { isLoading, isError, error }] =
  useAddProductMutation();

// Handle image selection and preview
const handleImageChange = (
  e: React.ChangeEvent<HTMLInputElement>,
) => {
  const file = e.target.files?.[0];
  if (file) {
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }
};

const handleSubmit = async (
  e: React.FormEvent<HTMLFormElement>,
) => {
  e.preventDefault();
  setSuccessMsg(false);
  if (!name.trim()) return;

  try {
    await addProduct({
      name: name.trim(),
      category: category.trim() || null,
      desc: desc.trim() || null,
      quantity: quantity !== "" ? Number(quantity) : null,
      price: price !== "" ? Number(price) : null,
      imageFile,
    }).unwrap();

    // Reset form fields after success
    setName("");
    setCategory("");
    setDesc("");
    setQuantity("");
    setPrice("");
    setImageFile(null);
    setPreviewUrl(null);
    setSuccessMsg(true);
  } catch (err) {
    console.error("Failed to add product:", err);
  }
};

return (
  <div
    dir="ltr"
    className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
  >
    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
      {/* Header */}
      <div className="mb-6 border-b border-gray-100 pb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
          Add New Product
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Enter the product details and image to add it to
          the database
        </p>
      </div>

      {/* Status Alerts */}
      {successMsg && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm font-medium">
          Product and image added successfully!
        </div>
      )}

      {isError && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          Error adding product: {String(error)}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Image Upload with Preview */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Product Image
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Product preview"
                className="w-24 h-24 object-contain rounded-lg border border-gray-200 shadow-sm"
              />
            ) : (
              <div className="w-24 h-24 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-xs text-center p-2">
                No Image
              </div>
            )}

            <div className="flex-1 text-center sm:text-left">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
              />
              <p className="text-xs text-gray-400 mt-1.5">
                PNG, JPG, WEBP (Recommended under 2MB)
              </p>
            </div>
          </div>
        </div>

        {/* Name & Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Product Name{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              placeholder="e.g., Dell XPS Laptop"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Category
            </label>
            <input
              id="category"
              type="text"
              placeholder="e.g., Electronics"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>
        </div>

        {/* Price & Quantity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Price
            </label>
            <input
              id="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          <div>
            <label
              htmlFor="quantity"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Available Quantity
            </label>
            <input
              id="quantity"
              type="number"
              min="0"
              placeholder="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="desc"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Product Description
          </label>
          <textarea
            id="desc"
            rows={3}
            placeholder="Write a brief description of the product..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading || !name.trim()}
            className="w-full sm:w-auto sm:min-w-45 flex justify-center items-center px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-sm transition cursor-pointer"
          >
            {isLoading
              ? "Uploading & Saving..."
              : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  </div>
);
}

