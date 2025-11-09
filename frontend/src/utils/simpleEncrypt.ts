const SECRET = 'chatSecretKey2025';

function xorString(data: string, key: string): string {
  let result = '';
  for (let i = 0; i < data.length; i++) {
    result += String.fromCharCode(
      data.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  return result;
}

export function encrypt(data: string): string {
  return btoa(xorString(data, SECRET));
}
export function decrypt(enc: string): string {
  const str = atob(enc);
  return xorString(str, SECRET);
}
