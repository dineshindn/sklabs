let supported: boolean | undefined;

/** Whether WebGL 2 is available. Checked once; browser only. */
export function supportsWebGL(): boolean {
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2');
    supported = context !== null;
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return supported;
}
