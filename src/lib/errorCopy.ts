export function errorCopy(code: string, username?: string): { title: string; sub: string } {
  switch (code) {
    case "rate_limited":
    case "github_rate_limited":
      return { title: "GitHub needs a breather", sub: "Too many wraps at once. Try again in a minute." };
    case "unknown_user":
      return {
        title: "Couldn't find that user",
        sub: username ? `@${username} isn't on GitHub. Check the spelling and try again.` : "One of those usernames isn't on GitHub.",
      };
    case "invalid_username":
      return { title: "Couldn't find that user", sub: "One of those usernames isn't valid. Edit the list and try again." };
    case "github_not_configured":
      return { title: "Wrapping is taking a nap", sub: "The wrap service isn't configured yet. Try again later." };
    case "too_many_users":
      return { title: "Squad's too big", sub: "Up to 8 usernames fit in one wrap." };
    case "too_few_users":
      return { title: "Squad's too small", sub: "Add at least 2 GitHub usernames." };
    default:
      return { title: "GitHub needs a breather", sub: "Something went wrong while wrapping. Try again in a minute." };
  }
}
