import { useEffect } from "react";

/**
 * Dynamically loads a single page stylesheet from /css/* and sets the document title,
 * removing the previous page stylesheet after the new one finishes loading so styles
 * from different pages never conflict.
 */
export function usePageCss(href, title) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const oldLinks = Array.from(
      document.querySelectorAll('link[data-page-css="true"]')
    );

    const newLink = document.createElement("link");
    newLink.rel = "stylesheet";
    newLink.href = href;
    newLink.setAttribute("data-page-css", "true");

    const removeOldLinks = () => {
      oldLinks.forEach((link) => {
        if (link !== newLink && link.parentNode) {
          link.parentNode.removeChild(link);
        }
      });
    };

    newLink.onload = removeOldLinks;
    newLink.onerror = removeOldLinks;
    document.head.appendChild(newLink);

    return () => {
      if (newLink.parentNode) {
        newLink.parentNode.removeChild(newLink);
      }
    };
  }, [href, title]);
}
