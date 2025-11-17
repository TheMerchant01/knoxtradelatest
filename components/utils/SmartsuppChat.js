"use client";

import { useEffect } from "react";

export default function JivoChatWidget() {
  useEffect(() => {
    // Create the JivoChat script element
    const script = document.createElement("script");
    script.src = "//code.jivosite.com/widget/b3C1DDOhDB";
    script.async = true;

    // Append the script to the document body
    document.body.appendChild(script);

    // Cleanup: Remove the script when the component unmounts
    return () => {
      document.body.removeChild(script);
    };
  }, []); // Empty dependency array ensures this runs only once on mount

  return null; // This component doesn't render anything visible
}
