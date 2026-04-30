export function getOptimizedUrl(url: string, width: number, height: number): string {
  // Replace '/upload/' with '/upload/w_width,h_height,c_fill,f_auto,q_auto/'
  const parts = url.split("/upload/");
  if (parts.length !== 2) return url;
  return `${parts[0]}/upload/w_${width},h_${height},c_fill,f_auto,q_auto/${parts[1]}`;
}