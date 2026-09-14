/**
 * @fileOverview Resilient Clipboard Node for Jefis.
 * Provides a cross-browser fallback for the Clipboard API when blocked by permissions.
 */

export async function safeCopyToClipboard(text: string): Promise<boolean> {
  try {
    // Attempt modern Clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    console.warn('Modern Clipboard API blocked by iframe policy. Triggering execCommand fallback:', err);
  }

  // Fallback for iframe web containers or non-secure contexts
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // Ensure the element is not visible and doesn't affect layout
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    textArea.style.opacity = '0';
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (fallbackErr) {
    console.error('Clipboard fallback failed:', fallbackErr);
    return false;
  }
}
