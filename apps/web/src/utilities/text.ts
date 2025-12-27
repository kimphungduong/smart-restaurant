/* eslint-disable @typescript-eslint/no-unused-vars */
export function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function firstLetters(text: string) {
  return text
    .split(' ')
    .map((word) => word[0])
    .join('');
}

export function prettyJson(value: any) {
  if (value === undefined) {
    return '-';
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch (e) {
    return String(value ?? '');
  }
}
