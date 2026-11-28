import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  useGetProductByIdQuery,
  useUpdateProductMutation,
} from '../Products/productsSlice'

export function EditProduct() {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const navigate = useNavigate();

  const { data: product, isLoading: isFetching, isError: fetchError } = useGetProductByIdQuery(
    productId,
    { skip: isNaN(productId) }
  );

  const [updateProduct, { isLoading: isUpdating, isError: updateError, error }] =
    useUpdateProductMutation();

  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [desc, setDesc] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // تعبئة الحقول ببيانات المنتج فور وصولها من قاعدة البيانات
  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategory(product.category ?? '');
      setDesc(product.desc ?? '');
      setQuantity(product.quantity !== null ? String(product.quantity) : '');
      setPrice(product.price !== null ? String(product.price) : '');
      setPreviewUrl(product.image_url);
    }
  }, [product]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!product || !name.trim()) return;

    try {
      await updateProduct({
        id: product.id,
        name: name.trim(),
        category: category.trim() || null,
        desc: desc.trim() || null,
        quantity: quantity !== '' ? Number(quantity) : null,
        price: price !== '' ? Number(price) : null,
        currentImageUrl: product.image_url,
        newImageFile,
      }).unwrap();

      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to update product:', err);
    }
  };

  if (isFetching) {
    return (
      <div dir="ltr" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl p-8 shadow-sm animate-pulse space-y-5">
          <div className="h-7 bg-gray-200 rounded w-1/3" />
          <div className="h-28 bg-gray-200 rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-11 bg-gray-200 rounded-lg" />
            <div className="h-11 bg-gray-200 rounded-lg" />
          </div>
          <div className="h-24 bg-gray-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (fetchError || !product) {
    return (
      <div dir="ltr" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-md w-full">
          <h2 className="text-xl font-bold text-gray-900">Product Not Found</h2>
          <p className="text-sm text-gray-500 mt-2">Could not load product details.</p>
          <Link
            to="/dashboard"
            className="mt-5 inline-block px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div dir="ltr" className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              Edit Product #{product.id}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Update product information or replace its image
            </p>
          </div>
          <Link
            to="/dashboard"
            className="text-sm font-medium text-gray-500 hover:text-gray-800 transition"
          >
            Cancel
          </Link>
        </div>

        {/* Error Alert */}
        {updateError && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            Error updating product: {String(error)}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Image Preview & Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Product Image
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-24 h-24 object-cover rounded-lg border border-gray-200 shadow-sm"
                />
              ) : (
                <div className="w-24 h-24 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-xs">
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
                  Leave empty to keep the current image
                </p>
              </div>
            </div>
          </div>

          {/* Name & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1.5">
                Category
              </label>
              <input
                id="category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Price & Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1.5">
                Price
              </label>
              <input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1.5">
                Available Quantity
              </label>
              <input
                id="quantity"
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="desc" className="block text-sm font-medium text-gray-700 mb-1.5">
              Product Description
            </label>
            <textarea
              id="desc"
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              disabled={isUpdating || !name.trim()}
              className="flex-1 sm:flex-none sm:min-w-[180px] flex justify-center items-center px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm shadow-sm transition cursor-pointer"
            >
              {isUpdating ? 'Saving Changes...' : 'Save Changes'}
            </button>

            <Link
              to="/dashboard"
              className="px-5 py-3 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-sm transition"
            >
              Cancel
            </Link>
          </div>

        </form>

</div>
</div>)}