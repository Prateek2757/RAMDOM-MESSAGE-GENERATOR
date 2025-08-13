import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import connect from "@/lib/dbConnect";
import mongoose from "mongoose";
import UserModel from "@/model/User";

export async function DELETE(
  request: Request,
  { params }: { params: { messageid: string } }
) {
  await connect();
  const messageid = params.messageid;
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return Response.json(
      { success: false, message: "User is not authenticated" },
      { status: 401 }
    );
  }

  // Fetch user from DB
  const userDoc = await UserModel.findOne({ email: session.user.email });
  if (!userDoc) {
    return Response.json(
      { success: false, message: "User not found" },
      { status: 404 }
    );
  }

  const userId = userDoc._id;

  // Validate messageId
  if (!mongoose.Types.ObjectId.isValid(messageid)) {
    return Response.json(
      { success: false, message: "Invalid message ID" },
      { status: 400 }
    );
  }

  try {
    // Delete message
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: userId, "messages._id": messageid },
      { $pull: { messages: { _id: messageid } } },
      { new: true }
    );

    if (!updatedUser) {
      return Response.json(
        { success: false, message: "Message not found or already deleted" },
        { status: 404 }
      );
    }

    return Response.json(
      { success: true, message: "Message deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in DELETE message route:", error);
    return Response.json(
      { success: false, message: "Error deleting message" },
      { status: 500 }
    );
  }
}
