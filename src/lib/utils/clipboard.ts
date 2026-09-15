/**
 * @fileOverview Resilient Clipboard Utility for Jefis.
 * Provides a robust cross-browser fallback for the Clipboard API when blocked by permissions.
 * Optimized for Cloud Workstations and Embedded Iframes.
 */

export async function safeCopyToClipboard(text: string): Promise<boolean> {
  // 1. Try modern API first (requires secure context and permissions)
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    console.warn('Modern Clipboard API restricted by environment. Falling back to execCommand node:', err);
  }

  // 2. Robust Fallback for Cloud Workstations / Embedded Iframes
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // Prevent layout scrolling or shifting
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    textArea.style.width = '2em';
    textArea.style.height = '2em';
    textArea.style.padding = '0';
    textArea.style.border = 'none';
    textArea.style.outline = 'none';
    textArea.style.boxShadow = 'none';
    textArea.style.background = 'transparent';
    
    // Identity Protocol: Ensure field is read-only and non-interactive
    textArea.setAttribute('readonly', '');
    
    document.body.appendChild(textArea);

    // Explicitly retain focus and capture selection
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, 99999); // Mobile compatibility node

    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    
    return successful;
  } catch (fallbackErr) {
    console.error('Copy execution failed entirely across all ecosystem nodes:', fallbackErr);
    return false;
  }
}
