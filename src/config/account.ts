export const accountCopy = {
  signup: {
    title: ["Make Ocevia your ", "community's home"] as const,
    subtitle: "Continue with Roblox and we'll find your account. You can set up a workspace as soon as they open.",
    button: "Continue with Roblox",
    switchText: "Already have an account?", switchLabel: "Log in", switchHref: "/login",
  },
  login: {
    title: ["Welcome ", "back home"] as const,
    subtitle: "Continue with Roblox to pick up where you left off.",
    button: "Continue with Roblox",
    switchText: "New to Ocevia?", switchLabel: "Create an account", switchHref: "/signup",
  },
  note: "We only read your public Roblox profile. We never see your password.",
  errors: {
    config: "Roblox sign-in isn't set up yet. Please try again later.",
    state: "That sign-in link expired. Please try again.",
    cancelled: "Sign-in was cancelled.",
    roblox: "Roblox didn't answer. Please try again in a moment.",
  } as Record<string, string>,
}
