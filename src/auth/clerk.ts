// Clerk sign-in. The publishable key (pk_...) is public by design; the secret
// key (sk_...) lives only on the server (Railway's CLERK_SECRET_KEY).
// Without VITE_CLERK_PUBLISHABLE_KEY the site runs signed-out, with no
// sign-in button.
export const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "";
export const authEnabled = CLERK_PUBLISHABLE_KEY !== "";

// Clerk's sign-in modal and account menu, in the site's colors.
export const clerkAppearance = {
  variables: {
    colorPrimary: "#f8991d",
    colorPrimaryForeground: "#111214",
    colorBackground: "#26272c",
    colorForeground: "#ffffff",
    colorMutedForeground: "#b3b3b3",
    colorInput: "#1b1c20",
    colorInputForeground: "#ffffff",
    colorNeutral: "#ffffff",
    colorBorder: "#3a3b42",
    colorDanger: "#fc8181",
    colorModalBackdrop: "rgba(0, 0, 0, 0.6)",
    fontFamily: '"Poppins", sans-serif',
    borderRadius: "8px",
  },
};
