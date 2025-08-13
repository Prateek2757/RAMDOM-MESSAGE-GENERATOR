import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import connect from "@/lib/dbConnect";
import mongoose from "mongoose";
import { User } from "next-auth";
import UserModel from "@/model/User";

export async function GET() {
  await connect();
  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;

  if (!session || !session.user) {
    return Response.json(
      { success: false, message: "User is not authenticated" },
      { status: 401 }
    );
  }

  // Fetch user from DB to get the correct _id
  const userDoc = await UserModel.findOne({ email: user.email });
  if (!userDoc) {
    return Response.json(
      { success: false, message: "User not found" },
      { status: 404 }
    );
  }

  const userId = userDoc._id;

  // Validate userId
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return Response.json(
      { success: false, message: "Invalid user ID" },
      { status: 400 }
    );
  }

  try {
    // Fetch and sort messages
    const userMessages = await UserModel.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(userId) } },
      { $unwind: "$messages" },
      { $sort: { "messages.createdAt": -1 } },
      { $group: { _id: "$_id", messages: { $push: "$messages" } } },
    ]);

    // Check if messages exist
    if (!userMessages.length || !userMessages[0]?.messages?.length) {
      return Response.json(
        { success: false, message: "No messages found" },
        { status: 404 }
      );
    }

    return Response.json(
      { success: true, messages: userMessages[0].messages },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error retrieving messages:", error);

    return Response.json(
      { success: false, message: "Error retrieving messages" },
      { status: 500 }
    );
  }
}
