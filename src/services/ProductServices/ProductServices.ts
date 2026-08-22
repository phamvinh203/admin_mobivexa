import axiosInstance from "../../config/axiosInstance";
import { buildFormData } from "../../utils/formData";
import type {
  CreateProductPayload,
  UpdateProductPayload,
  ProductListParams,
  ProductListResponse,
  ProductDetailResponse,
  ProductMutationResponse,
  ToggleProductResponse,
  MessageResponse,
  UploadImagesResponse,
  SetCoverResponse,
  ReplaceSpecsResponse,
  VariantInput,
  UpdateVariantInput,
  VariantMutationResponse,
  SpecInput,
} from "./ProductTypes";

function buildProductFormData({
  tagIds,
  variants,
  specs,
  images,
  ...scalars
}: Partial<CreateProductPayload>): FormData {
  const formData = buildFormData(scalars);
  if (tagIds !== undefined) formData.append("tagIds", JSON.stringify(tagIds));
  if (variants !== undefined)
    formData.append("variants", JSON.stringify(variants));
  if (specs !== undefined) formData.append("specs", JSON.stringify(specs));
  images?.forEach((file) => formData.append("images", file));
  return formData;
}

export async function getProducts(
  params: ProductListParams,
): Promise<ProductListResponse> {
  const { data } = await axiosInstance.get<ProductListResponse>(
    "/admin/products",
    { params },
  );
  return data;
}

export async function getProductById(
  id: string,
): Promise<ProductDetailResponse> {
  const { data } = await axiosInstance.get<ProductDetailResponse>(
    `/admin/products/${id}`,
  );
  return data;
}

export async function createProduct(
  values: CreateProductPayload,
): Promise<ProductMutationResponse> {
  const { data } = await axiosInstance.post<ProductMutationResponse>(
    "/admin/products",
    buildProductFormData(values),
  );
  return data;
}

export async function updateProduct(
  id: string,
  values: UpdateProductPayload,
): Promise<ProductMutationResponse> {
  const { data } = await axiosInstance.put<ProductMutationResponse>(
    `/admin/products/${id}`,
    buildProductFormData(values),
  );
  return data;
}

export async function deleteProduct(id: string): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(
    `/admin/products/${id}`,
  );
  return data;
}

export async function toggleProductStatus(
  id: string,
): Promise<ToggleProductResponse> {
  const { data } = await axiosInstance.patch<ToggleProductResponse>(
    `/admin/products/${id}/status`,
  );
  return data;
}

export async function toggleProductFeatured(
  id: string,
): Promise<ToggleProductResponse> {
  const { data } = await axiosInstance.patch<ToggleProductResponse>(
    `/admin/products/${id}/featured`,
  );
  return data;
}

export async function addProductImages(
  productId: string,
  files: File[],
): Promise<UploadImagesResponse> {
  const formData = new FormData();
  files.forEach((file) => formData.append("images", file));
  const { data } = await axiosInstance.post<UploadImagesResponse>(
    `/admin/products/${productId}/images`,
    formData,
  );
  return data;
}

export async function deleteProductImage(
  productId: string,
  imageId: string,
): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(
    `/admin/products/${productId}/images/${imageId}`,
  );
  return data;
}

export async function setProductImageCover(
  productId: string,
  imageId: string,
): Promise<SetCoverResponse> {
  const { data } = await axiosInstance.patch<SetCoverResponse>(
    `/admin/products/${productId}/images/${imageId}/cover`,
  );
  return data;
}

export async function replaceProductSpecs(
  productId: string,
  specs: SpecInput[],
): Promise<ReplaceSpecsResponse> {
  const { data } = await axiosInstance.put<ReplaceSpecsResponse>(
    `/admin/products/${productId}/specs`,
    { specs },
  );
  return data;
}

export async function addVariant(
  productId: string,
  values: VariantInput,
): Promise<VariantMutationResponse> {
  const { data } = await axiosInstance.post<VariantMutationResponse>(
    `/admin/products/${productId}/variants`,
    values,
  );
  return data;
}

export async function updateVariant(
  productId: string,
  variantId: string,
  values: UpdateVariantInput,
): Promise<VariantMutationResponse> {
  const { data } = await axiosInstance.put<VariantMutationResponse>(
    `/admin/products/${productId}/variants/${variantId}`,
    values,
  );
  return data;
}

/** Endpoint riêng cho màn tồn kho: chỉ đặt lại `stock` (số nguyên >= 0), không
 *  đụng tới giá hay thuộc tính khác của phiên bản như updateVariant.
 *
 *  `expectedStock` là con số admin nhìn thấy lúc mở form. Backend so lại với tồn
 *  kho hiện tại và trả 409 nếu đã lệch — nếu không, ghi số tuyệt đối lên một bản
 *  đọc cũ sẽ nuốt mất số hàng khách vừa đặt trong lúc form đang mở. */
export async function updateVariantStock(
  productId: string,
  variantId: string,
  stock: number,
  expectedStock: number,
): Promise<VariantMutationResponse> {
  const { data } = await axiosInstance.patch<VariantMutationResponse>(
    `/admin/products/${productId}/variants/${variantId}/stock`,
    { stock, expectedStock },
  );
  return data;
}

export async function deleteVariant(
  productId: string,
  variantId: string,
): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(
    `/admin/products/${productId}/variants/${variantId}`,
  );
  return data;
}
