function toBase36(num: number): string {
  return num.toString(36);
}

function fromBase36(str: string): number {
  return parseInt(str, 36)
}

export { toBase36, fromBase36 };