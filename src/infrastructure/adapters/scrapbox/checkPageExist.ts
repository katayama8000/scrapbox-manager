export const checkPageExist = async (
  projectName: string,
  title: string,
): Promise<boolean> => {
  const encodedProjectName = encodeURIComponent(projectName);
  const encodedTitle = encodeURIComponent(title);
  // Without `/text`, this endpoint returns 404 even for pages that exist.
  const url =
    `https://scrapbox.io/api/pages/${encodedProjectName}/${encodedTitle}/text`;
  const response = await fetch(url);
  await response.body?.cancel();

  if (response.ok) {
    return true;
  }
  if (response.status === 404) {
    return false;
  }
  // Anything else says nothing about the page, so don't report it as missing.
  throw new Error(
    `Failed to check whether page exists: ${title} (HTTP ${response.status})`,
  );
};
