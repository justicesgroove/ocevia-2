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

/** What the /workspaces dashboard shows until real workspaces and plans exist. */
export const workspacesConfig = {
  plan: "Shore", // the free plan
  maxPerPerson: 5,
  minRank: 200, // Roblox group rank needed to set up a workspace (255 = owner)
  allowSkip: true, // shows "Skip For Now" on the setup steps, handy while testing
}
export const workspacesCopy = {
  plan: workspacesConfig.plan,
  createLabel: "Create Ocevia Workspace",
  emptyTitle: "No workspaces yet",
  emptyText: "When you create or join a workspace, it will show up here.",
}

/** Plans an admin can move a workspace to. */
export const plans = [
  { id: "Shore", label: "Shore", note: "Free" },
  { id: "Harbor", label: "Harbor", note: "Paid plan" },
  { id: "Open Sea", label: "Open Sea", note: "Top plan" },
] as const
