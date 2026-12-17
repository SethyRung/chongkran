export default defineEventHandler(async (event) => {
  const filename = getRouterParam(event, "file") ?? "";
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\.(png|jpg|gif|webp)$/.test(filename)) {
    throw createError({ statusCode: 404, statusMessage: "Image not found" });
  }

  setHeader(event, "X-Content-Type-Options", "nosniff");
  return blob.serve(event, filename);
});
