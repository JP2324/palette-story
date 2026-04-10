export async function deleteImageKitFile(fileId: string) {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY

  if (!privateKey) {
    console.error("Failed to delete ImageKit file: missing private key", {
      fileId,
    })
    return
  }

  try {
    const response = await fetch(
      `https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`,
        },
      }
    )

    if (response.status === 200 || response.status === 204) {
      return
    }

    const responseBody = await response.text().catch(() => "")
    console.error("Failed to delete ImageKit file", {
      fileId,
      status: response.status,
      responseBody,
    })
  } catch (error) {
    console.error("Failed to delete ImageKit file", {
      fileId,
      error,
    })
  }
}
