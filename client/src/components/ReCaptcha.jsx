import { useEffect } from "react";

export default function ReCaptcha({ onVerify }) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${
      import.meta.env.VITE_RECAPTCHA_SITE_KEY
    }`;
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      window.grecaptcha.ready(() => {
        window.grecaptcha
          .execute(import.meta.env.VITE_RECAPTCHA_SITE_KEY, { action: "login" })
          .then((token) => {
            onVerify(token);
          });
      });
    };

    return () => {
      document.body.removeChild(script);
    };
  }, [onVerify]);

  return null;
}
