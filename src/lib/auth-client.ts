import { createAuthClient } from "better-auth/react";
import { anonymousClient, jwtClient, magicLinkClient, usernameClient } from "better-auth/client/plugins"

export const { signIn, signUp, signOut, useSession, token, updateUser } = createAuthClient({
  plugins: [
    magicLinkClient(),
    anonymousClient(),
    usernameClient({
      displayUsername: false
    }),
    jwtClient(),
  ]
});

export const googleSignIn = (callbackURL: string) => signIn.social({
  provider: "google",
  callbackURL,
  newUserCallbackURL: "/welcome",
});
