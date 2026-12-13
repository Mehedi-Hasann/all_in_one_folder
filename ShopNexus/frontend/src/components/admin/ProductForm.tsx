"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { getCategories } from "@/lib/api/categories";
import { createProduct, updateProduct } from "@/lib/api/products";
import { uploadImage } from "@/lib/api/upload";
import { getErrorMessage } from "@/lib/api/client";
import { Category, Product } from "@/types";

interface ProductFormProps {
  product?: Product;
  onSuccess: () => void;
}

export function ProductForm({ product, onSuccess }: ProductFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product ? (product.price / 100).toFixed(2) : "",
    stock: product?.stock?.toString() ?? "0",
    categoryId: product?.categoryId ?? "",
    imageUrl: product?.imageUrl ?? "",
    imageId: "",
  });

  useEffect(() => {
    getCategories().then(setCategories).catch(() => toast.error("Failed to load categories"));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadImage(file);
      setForm((prev) => ({
        ...prev,
        imageUrl: result.url,
        imageId: result.publicId,
      }));
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Math.round(parseFloat(form.price) * 100),
        stock: parseInt(form.stock, 10),
        categoryId: form.categoryId,
        imageUrl: form.imageUrl,
        ...(form.imageId && { imageId: form.imageId }),
      };

      if (product) {
        await updateProduct(product.id, payload);
        toast.success("Product updated");
      } else {
        await createProduct(payload);
        toast.success("Product created");
      }
      onSuccess();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="name">Product name</Label>
          <Input id="name" name="name" required value={form.name} onChange={handleChange} className="mt-1" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" required value={form.description} onChange={handleChange} className="mt-1" rows={4} />
        </div>
        <div>
          <Label htmlFor="price">Price (USD)</Label>
          <Input id="price" name="price" type="number" step="0.01" min="0.01" required value={form.price} onChange={handleChange} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="stock">Stock</Label>
          <Input id="stock" name="stock" type="number" min="0" required value={form.stock} onChange={handleChange} className="mt-1" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="categoryId">Category</Label>
          <Select id="categoryId" name="categoryId" required value={form.categoryId} onChange={handleChange} className="mt-1">
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label>Product image</Label>
          <Input type="file" accept="image/*" onChange={handleImageUpload} className="mt-1" disabled={uploading} />
          {form.imageUrl && (
            <div className="relative mt-3 h-32 w-32 overflow-hidden rounded-md border border-zinc-200">
              <Image src={form.imageUrl} alt="Preview" fill className="object-cover" />
            </div>
          )}
        </div>
      </div>
      <Button type="submit" loading={loading || uploading}>
        {product ? "Update Product" : "Create Product"}
      </Button>
    </form>
  );
}
