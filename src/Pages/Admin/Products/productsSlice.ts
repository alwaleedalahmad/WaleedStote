import { apiSlice } from "../../apiSlice";
import {supabase} from "../../../supabaseClient"

export interface Product {
  id: number;
  name: string;
  category: string | null;
  desc: string | null;
  quantity: number | null;
  price: number | null;
  image_url: string | null;
}
export interface CreateProductInput {
  name: string;
  category: string | null;
  desc: string | null;
  quantity: number | null;
  price: number | null;
  imageFile?: File | null;
}
export interface UpdateProductInput {
  id: number;
  name: string;
  category: string | null;
  desc: string | null;
  quantity: number | null;
  price: number | null;
  currentImageUrl: string | null;
  newImageFile?: File | null;
}
export type NewProduct = Omit<Product , 'id'>;

export const apiSliceWithProducts = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      queryFn: async () => {
        const { data, error } = await supabase
          .from("Products")
          .select("*")
          .order("id", { ascending: false });
        if (error) {
          return { error: error.message };
        }
        return { data: (data as Product[]) ?? [] };
      },
      providesTags: ["products"],
    }),
    addProduct: builder.mutation<
      Product,
      CreateProductInput
    >({
      queryFn: async ({ imageFile, ...productData }) => {
        let imageUrl: string | null = null;
        if (imageFile) {
          const fileExt = imageFile.name.split(".").pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

          const { error: uploadError } =
            await supabase.storage
              .from("product-images")
              .upload(fileName, imageFile);

          if (uploadError) {
            return {
              error: `فشل رفع الصورة: ${uploadError.message}`,
            };
          }
          const { data: urlData } = supabase.storage
            .from("product-images")
            .getPublicUrl(fileName);

          imageUrl = urlData.publicUrl;
        }
        const { data, error } = await supabase
          .from("Products")
          .insert([{ ...productData, image_url: imageUrl }])
          .select()
          .single();
        if (error) {
          return { error: error.message };
        }
        return { data: data as Product };
      },
      invalidatesTags: ["products"],
    }),
    getProductById: builder.query<Product, number>({
      queryFn: async (id) => {
        const { data, error } = await supabase
          .from("Products")
          .select("*")
          .eq("id", id)
          .single();

        if (error) return { error: error.message };
        return { data: data as Product };
      },
      providesTags: (result, error, id) => [
        { type: "products", id },
      ],
    }),
    deleteProduct: builder.mutation<
      number,
      { id: number; image_url: string | null }
    >({
      queryFn: async ({ id, image_url }) => {
        // 1. Delete image from Supabase Storage if it exists
        if (image_url) {
          const fileName = image_url.split("/").pop();
          if (fileName) {
            await supabase.storage
              .from("product-images")
              .remove([fileName]);
          }
        }

        // 2. Delete product row from database
        const { error } = await supabase
          .from("Products")
          .delete()
          .eq("id", id);

        if (error) return { error: error.message };
        return { data: id };
      },
      invalidatesTags: ["products"],
    }),
    updateProduct: builder.mutation<
      Product,
      UpdateProductInput
    >({
      queryFn: async ({
        id,
        currentImageUrl,
        newImageFile,
        ...updatedFields
      }) => {
        let finalImageUrl = currentImageUrl;

        // إذا اختار المستخدم صورة جديدة
        if (newImageFile) {
          const fileExt = newImageFile.name
            .split(".")
            .pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

          // 1. رفع الصورة الجديدة
          const { error: uploadError } =
            await supabase.storage
              .from("product-images")
              .upload(fileName, newImageFile);

          if (uploadError) {
            return {
              error: `Failed to upload new image: ${uploadError.message}`,
            };
          }

          // 2. جلب رابط الصورة الجديدة
          const { data: urlData } = supabase.storage
            .from("product-images")
            .getPublicUrl(fileName);

          finalImageUrl = urlData.publicUrl;

          // 3. حذف الصورة القديمة من Storage لتوفير المساحة
          if (currentImageUrl) {
            const oldFileName = currentImageUrl
              .split("/")
              .pop();
            if (oldFileName) {
              await supabase.storage
                .from("product-images")
                .remove([oldFileName]);
            }
          }
        }

        // 4. تحديث بيانات المنتج في الجدول
        const { data, error } = await supabase
          .from("Products")
          .update({
            ...updatedFields,
            image_url: finalImageUrl,
          })
          .eq("id", id)
          .select()
          .single();

        if (error) return { error: error.message };
        return { data: data as Product };
      },
      invalidatesTags: (result, error, { id }) => [
        "products",
        { type: "products", id },
      ],
    }),
  }),
});

export const {useAddProductMutation, useGetProductsQuery , useGetProductByIdQuery, useDeleteProductMutation, useUpdateProductMutation} = apiSliceWithProducts;