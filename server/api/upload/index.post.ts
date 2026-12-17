import type { UploadResponse } from "#shared/types";

export default defineEventHandler(async (event): Promise<ApiResponse<UploadResponse>> => {
  await requireSession(event);
  const form = await readMultipartFormData(event);
  const file = form?.find((part) => part.name === "file");
  if (!file?.data.length || file.data.length > 2 * 1024 * 1024) {
    return createResponse({
      code: ApiResponseCode.InvalidRequest,
      message: "Select an image up to 2 MB.",
    });
  }

  const extension = imageExtension(file.data);
  if (!extension) {
    return createResponse({
      code: ApiResponseCode.InvalidRequest,
      message: "Choose a PNG, JPEG, GIF or WebP image.",
    });
  }

  const filename = `${crypto.randomUUID()}.${extension}`;
  try {
    const { pathname } = await blob.put(filename, file.data, {
      contentType: uploadContentTypes[extension],
    });

    return createResponse(
      { code: ApiResponseCode.Success },
      { public_id: pathname, url: `/api/upload/${pathname}` },
    );
  } catch {
    return createResponse({
      code: ApiResponseCode.InternalError,
      message: "Image upload failed. Try again.",
    });
  }
});
