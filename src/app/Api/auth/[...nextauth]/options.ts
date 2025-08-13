import connect from "@/lib/dbConnect";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import UserModel from "@/model/User";

// Define the User type if not defined elsewhere

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials: Record<string, string> | undefined) {
        // Ensure credentials are provided
        if (!credentials || !credentials.email || !credentials.password) {
          console.log("Missing email or password");
          return null;
        }

        const { email, password } = credentials;
        console.log(email);
        console.log(password);
        
        
        await connect();

        try {
          // Search for user by email or username
          const user = await UserModel.findOne({
            $or: [
              { email },
              //yo baneko username khojeko if email ma name lekheko xa vaney
              { username: email }, // Handle both email and username
            ],
          });

          

          if (!user) {
            throw new Error("Invalid Email or Username Provided");
            
            
          }console.log("user in user finding");

          if (!user.isVerfied) {
            throw new Error("Please verify your account first.");
          }

          // Compare password
          const passwordChecking = await bcrypt.compare(
            password,
            user.password
          );
          if (passwordChecking) {
            console.log("password is right");
            
            return user; // Success
          } else {
            
            console.log("Password is incorrect");
            
          }
        } catch (err: unknown) {
          // Handle errors properly using unknown
          if (err instanceof Error) {
            throw new Error(err.message || "An error occurred");
          } else {
            throw new Error("An unexpected error occurred");
          }
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token._id = user._id?.toString();
        token.isVerified = user.isVerfied;
        token.isAcceptingMessage = user.isAcceptingMessage;
        token.username = user.username;
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user._id = token._id;
        session.user.isVerified = token.isVerified;
        session.user.isAcceptingMessage = token.isAcceptingMessage;
        session.user.username = token.username;
      }
      return session;
    },
  },
  pages: {
    signIn: "/signin",
    error: "/error",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
