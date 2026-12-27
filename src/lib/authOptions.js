import { loginUser } from "@/actions/server/auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { collections, dbConnect } from "./dbConnect";

export const authOptions = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        // username: { label: "Username", type: "text", placeholder: "jsmith" },
        // password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const user = await loginUser({
          email: credentials.email,
          password: credentials.password,
        });
        return user;
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    // ...add more providers here
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user?.email) {
        return false;
      }

      const normalizedEmail = user.email.toLowerCase();
      const usersCollection = dbConnect(collections.USERS);
      const isExist = await usersCollection.findOne({
        email: normalizedEmail,
      });

      if (isExist) {
        if (isExist.provider !== account?.provider) {
          // Allow linking Google sign-in to an existing email/password account
          // only when Google confirms the email address is verified.
          if (
            account?.provider === "google" &&
            profile?.email_verified === true
          ) {
            const updates = {
              $addToSet: {
                providers: { $each: [isExist.provider, "google"].filter(Boolean) },
              },
            };
            if (!isExist.image && user.image) {
              updates.$set = { image: user.image };
            }
            await usersCollection.updateOne({ _id: isExist._id }, updates);
            return true;
          }
          return "/provider-mismatch";
        }
        return true;
      }

      const newUser = {
        provider: account?.provider,
        providers: [account?.provider].filter(Boolean),
        email: normalizedEmail,
        name: user.name,
        image: user.image,
        role: "user",
      };

      const result = await usersCollection.insertOne(newUser);
      return result.acknowledged;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }
      return url.startsWith(baseUrl) ? url : baseUrl;
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token?.role;
        session.user.email = token?.email;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google" && user.email) {
          const normalizedEmail = user.email.toLowerCase();
          const dbUser = await dbConnect(collections.USERS).findOne({
            email: normalizedEmail,
          });
          token.role = dbUser?.role || "user";
          token.email = dbUser?.email || normalizedEmail;
        } else {
          token.role = user?.role || "user";
          token.email = user?.email?.toLowerCase();
        }
      }
      return token;
    },
  },
};